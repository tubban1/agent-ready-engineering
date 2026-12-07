// Classify an observed native error, not provider identity or ultimate cause.
// Callers must validate and bind the original wire capture before using this.
const record=x=>x!==null&&typeof x==="object"&&!Array.isArray(x);
const authCode=x=>typeof x==="string"&&/^(?:UNAUTHENTICATED|UNAUTHORIZED|FORBIDDEN|PERMISSION_DENIED|ACCESS_DENIED|INVALID_TOKEN|MISSING_TOKEN|INSUFFICIENT_SCOPE|AUTHENTICATION_REQUIRED|API_KEY_REQUIRED)$/.test(x.toUpperCase());
const authMessage=x=>typeof x==="string"&&x.length<=4000&&/^(?:error\s*:\s*)?(?:access denied due to (?:[a-z -]{1,70} )?policy|permission denied|unauthori[sz]ed|forbidden|authentication required|authorization required|missing (?:bearer |access )?token|invalid (?:bearer |access )?token|insufficient (?:scope|permissions?)|api key required)(?:$|[\s:.,;!])/i.test(x.trim());
const status=x=>x===401||x===403;
function parseBody(s){
 if(typeof s!=="string"||s.length>16000)return null;
 try{return JSON.parse(s.replace(/^\s*error\s*:\s*/i,""))}catch{return null}
}
function explicitError(x,alreadyError=false,depth=0){
 if(!record(x)||depth>3)return false;
 const code=x.code??x.error_code??x.errorCode;
 const message=x.message??x.msg??x.error_description;
 const failed=alreadyError||x.success===false||x.ok===false||
   (typeof code==="number"&&Number.isFinite(code)&&code!==0)||authCode(code)||authCode(x.error);
 if(failed&&(authCode(code)||authCode(x.error)||authMessage(message)||authMessage(x.error)||
    status(x.http_status)||status(x.status)))return true;
 // Only explicit error envelopes, not arbitrary nested business records.
 if(record(x.error)&&explicitError(x.error,true,depth+1))return true;
 return failed&&["data","response","result"].some(k=>explicitError(x[k],true,depth+1));
}
export function classifyAuthorizationDenial(raw){
 if(raw?.request?.method!=="tools/call"||!record(raw.response))return null;
 const r=raw.response,remote=raw.transport==="http"||raw.transport==="sse";
 if(remote&&status(raw.http_status))return {layer:"HTTP",scope:"ENDPOINT"};
 if(record(r.error)&&(status(r.error.code)||status(r.error.data?.http_status)))
  return {layer:"JSON_RPC",scope:remote?"ENDPOINT":"TOOL"};
 if(explicitError(r.error,true))return {layer:"JSON_RPC",scope:"TOOL"};
 const result=r.result;
 if(!record(result))return null;
 if(explicitError(result.structuredContent,result.isError===true))
  return {layer:"PROVIDER",scope:"TOOL"};
 for(const c of Array.isArray(result.content)?result.content:[]){
  if(c?.type!=="text")continue;
  if(explicitError(parseBody(c.text),result.isError===true)||
     (result.isError===true&&authMessage(c.text)))
    return {layer:"TOOL",scope:"TOOL"};
 }
 return null;
}
export function nativeResponseError(raw){
 return !!(raw?.response?.error||raw?.response?.result?.isError===true||
   ((raw?.transport==="http"||raw?.transport==="sse")&&
    Number.isInteger(raw.http_status)&&raw.http_status>=400)||
   classifyAuthorizationDenial(raw));
}

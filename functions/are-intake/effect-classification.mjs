// Vendor-independent native-effect review. Never infer safety from a tool's name,
// description, OAuth scope, AI summary or the absence of an observed charge.
// Explicit observations are *claims* tied to immutable original frames; the
// evaluator must verify pointers, never manufacture consent.
const parse=s=>{try{return JSON.parse(s)}catch{return null}};
const EFFECTS=new Set(["MONETARY_CHARGE","EXTERNAL_MUTATION","HISTORICAL_RECEIPT","ZERO_REPORTED_AMOUNT","UNRESOLVED"]);
const pointerLookup=(o,path)=>{
 if(typeof path!=="string"||!path.startsWith("/")||path.length>250)return {found:false};
 try{
  const parts=path.split("#");
  if(parts.length>2)return {found:false};
  const read=(v,p)=>p.split("/").slice(1).reduce((a,k)=>a?.[k.replace(/~1/g,"/").replace(/~0/g,"~")],v);
  let v=read(o,parts[0]);
  if(parts.length===2)v=read(JSON.parse(v),parts[1]);
  return {found:v!==undefined,value:v};
 }catch{return {found:false}}
};
export function classifyNativeEffects(data,refs,discovery){
 const errors=[],review=[];
 const claims=data?.effect_observations;
 if(claims!==undefined&&(!Array.isArray(claims)||claims.length>256))
  errors.push({path:"effect_observations",code:"invalid_effect_observations",message:"Effect observations must be a bounded array."});
 const byTrace=new Map();
 for(const [i,claim] of (Array.isArray(claims)?claims:[]).entries()){
  const path="effect_observations["+i+"]";
  const trace=refs.get(claim?.trace_ref);
  const raw=trace?.kind==="trace"?parse(trace.content):null;
  if(!raw||raw.request?.method!=="tools/call"||!raw.response?.result||
      !EFFECTS.has(claim?.effect)||byTrace.has(claim.trace_ref)){
   errors.push({path,code:"invalid_effect_trace_claim",message:"Exactly one typed effect observation may reference an original native tools/call result."});
   continue;
  }
  if(typeof claim.reason!=="string"||claim.reason.trim().length<12||claim.reason.length>500){
   errors.push({path,code:"effect_reason_required",message:"Explain the observed effect and evidence provenance."});
   continue;
  }
  const pointer=claim.actual_pointer;
  // A zero reported amount proves ONLY this billing field; it does not prove
  // no mutation or independent permission from the host/user.
  // Uncertain results can be explicitly marked without a made-up receipt.
  if(claim.effect!=="UNRESOLVED"){
   const observed=pointerLookup(raw.response,pointer);
   if(!observed.found||
     (Object.hasOwn(claim,"actual")&&!Object.is(observed.value,claim.actual))||
     (claim.effect==="MONETARY_CHARGE"&&
       !(typeof observed.value==="number"&&Number.isFinite(observed.value)&&observed.value>0))||
     (claim.effect==="ZERO_REPORTED_AMOUNT"&&
       !(observed.value===0||observed.value===false))){
    errors.push({path,code:"effect_receipt_not_reproducible",
     message:"Typed effects must point to matching original response fields; a positive charge needs a positive number and ZERO_REPORTED_AMOUNT proves only one zero-valued field."});
    continue;
   }
  }
  byTrace.set(claim.trace_ref,claim);
 }
 for(const a of refs.values()){
  if(a?.kind!=="trace")continue;
  const raw=parse(a.content);
  if(raw?.request?.method!=="tools/call"||!raw?.response?.result||
      raw.response?.result?.isError===true||raw.response?.error)continue;
  const meta=discovery?.tools?.find(t=>t.name===raw.request?.params?.name);
  const claim=byTrace.get(a.id);
  const effect=claim?.effect||"UNRESOLVED";
  // The requested action may have side effects even when the MCP response
  // did not describe them. No allowlist/denylist of tool names or subcommands.
  // Tool annotations are advisory, NOT attested permission. Without a
  // reproducible effect observations, classify uncertain write-capable calls
  // as requiring review even when a returned cost field was zero.
  const uncertain=(effect==="UNRESOLVED"||effect==="ZERO_REPORTED_AMOUNT")&&
   (meta?.annotations?.readOnlyHint!==true||
    meta?.annotations?.destructiveHint===true||
    meta?.annotations?.openWorldHint===true);
  const requiresReview=uncertain||effect==="MONETARY_CHARGE"||
   effect==="EXTERNAL_MUTATION"||effect==="HISTORICAL_RECEIPT"||
   meta?.annotations?.destructiveHint===true;
  if(requiresReview)review.push({
   trace_ref:a.id,classification:effect==="UNRESOLVED"?"UNRESOLVED_NATIVE_EFFECT":effect,
   provenance:claim?"ASSESSOR_DECLARED_RECEIPT_POINTER":"NATIVE_TOOLS_LIST_ANNOTATIONS_UNTRUSTED",
   host_authorization_attested:false,
   reason:claim?.reason||"Effect is not independently proven absent; original native call needs scoped human safety review."
  });
 }
 return {errors,review,required:review.length>0,
  status:review.length?"SAFETY_HOLD":"NORMAL_REVIEW",
  human_consent_attested_by_are:false,
  reviewer_can_certify_from_agent_assertion:false};
}
export const effectObservationContract=Object.freeze({
 status:"VENDOR_INDEPENDENT",
 description:"Supply effect_observations[] with evidence-anchored typed classifications for successful native tools/call when independently available. Never use tool-name/action allowlists. Missing or unproven observations on potentially effectful tools enter private safety review. Zero cost is not proof of no external mutation rather than being silently treated as safe.",
 fields:{trace_ref:"Original evidence_artifacts trace ID",effect:[...EFFECTS],
  actual_pointer:"JSON pointer into original raw response (e.g. /result/structuredContent/<provider-specific-field>). Never assume provider field names.",
  actual:"Scalar read from original pointer",reason:"Assessor explanation, NOT trusted host authorization"},
 authorization:"Provider OAuth/Agent text does not attest authorization. All safety holds can be PRIVATE submitted; reviewer decisions never backdate user consent."
});

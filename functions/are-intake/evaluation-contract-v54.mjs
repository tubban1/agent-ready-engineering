// ARE V5.4: semantics and evidence grammar are derived from the canonical 32 product criteria.
// This is a structural and reproducibility gate, NOT a claim that assessor-authored
// evidence proves an external service's truth. Only server-issued captures are attested.
import {TASK_CRITERIA} from "./criteria-compact.mjs";
import {createHash} from "node:crypto";

export const EVIDENCE_PROTOCOL="are.evidence.v5.4";
export const RAW_OBSERVATION_PROTOCOL="mcp.raw-observation.v1";
// Byte limits, not character counts: preserve full original wire frames without
// duplicating huge catalogues in the Agent context. Server capture_id rehydrates
// an immutable trace during assessment preflight.
export const MAX_CAPTURE_WIRE_BYTES=512*1024;
export const MAX_TRACE_CONTENT_BYTES=1500000;
export const CRITERIA_BY_ID=new Map(TASK_CRITERIA.map(c=>[c.id,c]));
export const FACT_NAMES=[...new Set(TASK_CRITERIA.flatMap(c=>c.applies_when.map(w=>w.fact)))].sort();
const method=(x)=>x==="external_source"||x==="known_fixture"||x==="state_readback"||x==="independent_calculation";
const nonblank=(x,min=1,max=1000)=>typeof x==="string"&&x.trim().length>=min&&x.length<=max;
const record=x=>x!==null&&typeof x==="object"&&!Array.isArray(x);
const status=new Set(["PASS","FAIL","NOT_APPLICABLE","UNKNOWN","NOT_TESTED","BLOCKED_AUTH","NOT_ASSESSED"]);
const toolStatus=new Set([...status,"BLOCKED_DESIGN","BLOCKED_ENVIRONMENT"]);
const operators={eq:(x,y)=>x===y,gte:(x,y)=>typeof x==="number"&&Number.isFinite(x)&&x>=y,
 lte:(x,y)=>typeof x==="number"&&Number.isFinite(x)&&x<=y};
const isoDate=x=>nonblank(x,19,36)&&!Number.isNaN(Date.parse(x));
function parsed(obj){try{return JSON.parse(obj)}catch{return null}}
function indexEvidence(evidence){return new Map((evidence||[]).filter(a=>nonblank(a?.id)).map(a=>[a.id,a]));}
// Canonical input-schema hashes identify interface shape, never deployed source code.
function stableJSON(v){
 if(Array.isArray(v))return "["+v.map(stableJSON).join(",")+"]";
 if(record(v))return "{"+Object.keys(v).sort().map(k=>JSON.stringify(k)+":"+stableJSON(v[k])).join(",")+"}";
 return JSON.stringify(v);
}
function digestSchema(schema){return createHash("sha256").update(stableJSON(schema)).digest("hex");}

function isRawCapture(a,{method:expectedMethod,toolName}={}){
 if(!a||a.kind!=="trace")return false;
 const c=parsed(a.content);
 if(!record(c)||c.protocol!==RAW_OBSERVATION_PROTOCOL||!isoDate(c.observed_at)||!nonblank(c.endpoint,8,500)||
  !["http","stdio","sse"].includes(c.transport)||!record(c.request)||!record(c.response))return false;
 const q=c.request,s=c.response;
 if(q.jsonrpc!=="2.0"||s.jsonrpc!=="2.0"||!Number.isInteger(q.id)&&!nonblank(q.id)||
  q.id!==s.id||!nonblank(q.method))return false;
 if(!(record(s.result)||record(s.error)))return false;
 if(!nonblank(c.wire_request,8,5000)||!nonblank(c.wire_response,8,MAX_CAPTURE_WIRE_BYTES)||
  Buffer.byteLength(c.wire_response,"utf8")>MAX_CAPTURE_WIRE_BYTES)return false;
 try{
  if(JSON.stringify(JSON.parse(c.wire_request))!==JSON.stringify(q))return false;
  const lines=c.wire_response.split(/\r?\n/).filter(x=>x.startsWith("data:"));
  const responseWire=lines.length?lines.at(-1).slice(5).trim():c.wire_response;
  if(JSON.stringify(JSON.parse(responseWire))!==JSON.stringify(s))return false;
 }catch{return false}
 if(expectedMethod&&q.method!==expectedMethod)return false;
 if(toolName&&(q.method!=="tools/call"||q.params?.name!==toolName))return false;
 return true;
}
function checkEvidence(refs,id,kind){return nonblank(id)&&refs.get(id)?.kind===kind;}
function fromPointer(obj,pointer){
 if(!nonblank(pointer,2,230)||!pointer.startsWith("/"))return {valid:false};
 try{
  const [before,after]=pointer.split("#");
  const lookup=(node,path)=>path.split("/").slice(1).reduce((v,key)=>{
   const decoded=key.replace(/~1/g,"/").replace(/~0/g,"~");
   return v?.[decoded];
  },node);
  let value=lookup(obj,before);
  if(after!==undefined)value=lookup(JSON.parse(value),after);
  return {valid:value!==undefined,value};
 }catch{return {valid:false}}
}
// V5.4: text/HTTP status/JSON-RPC envelope is transport smoke, NOT a
// meaningful independent oracle for a tool's semantic result.
function substantivePointer(pointer){
 if(!nonblank(pointer,2,240))return false;
 const segments=pointer.split("#");
 if(segments.length>2)return false;
 const tail=segments.at(-1).replace(/~1/g,"/").replace(/~0/g,"~");
 if(/\/(?:type|isError|jsonrpc|id|status|statusCode|http_status|success|ok)$/.test(pointer))return false;
 if(/\/content\/\d+\/text$/.test(pointer))return true; // Plain text must be checked against a real domain expected substring.
 return pointer.includes("#/")&&tail.split("/").filter(Boolean).length>=1||
  /\/result\/(?:structuredContent|data|output|content)\//.test(pointer)&&
  !/\/content\/\d+\/(?:type|annotations)$/.test(pointer);
}
// Oracle data-lineage / coverage contract. A matching scalar against the
// service's *own* incomplete upstream is not an independent business check.
const WINDOW_TOOL_NAME=/(?:forecast|time[_-]?series|history|historical|aggregate|rolling|hourly|daily|weekly|last[_-]?\d+|\d+[_-]?(?:h|hours|days)|window|peak[_-]?(?:24h|3day)|max[_-]?(?:24h|3day))/i;
function oracleScope(c,refs){
 const raw=parsed(refs.get(c.trace_ref)?.content);
 const name=raw?.request?.params?.name||"";
 const coverage=c.coverage,lineage=c.lineage;
 if(!record(lineage)||!nonblank(lineage.evaluated_upstream,8,1000)||
    !nonblank(lineage.oracle_upstream,8,1000)||
    !["INDEPENDENT","SHARED_UPSTREAM","UNKNOWN"].includes(lineage.relation)||
    lineage.relation!=="INDEPENDENT"||
    lineage.evaluated_upstream===lineage.oracle_upstream)return false;
 if(!record(coverage)||!["POINT","COLLECTION","WINDOW"].includes(coverage.kind))return false;
 if(WINDOW_TOOL_NAME.test(name)&&coverage.kind!=="WINDOW")return false;
 if(coverage.kind==="POINT")
   return coverage.completeness==="NOT_APPLICABLE"&&nonblank(coverage.reason,12,500);
 if(!Number.isInteger(coverage.expected_rows)||coverage.expected_rows<1||
    !Number.isInteger(coverage.observed_rows)||coverage.observed_rows<0||
    coverage.expected_rows!==coverage.observed_rows||
    coverage.completeness!=="COMPLETE")return false;
 if(coverage.kind==="COLLECTION")return true;
 // Separate raw source snapshot must corroborate the expected slot series.
 // The snapshot is content-addressed assessor evidence, not server attestation.
 const snapshot=refs.get(coverage.source_snapshot_ref);
 const source=snapshot?.kind==="oracle_snapshot"?parsed(snapshot.content):null;
 if(!record(source)||source.source_url!==lineage.oracle_upstream||
    !isoDate(source.captured_at)||!Array.isArray(source.expected_timestamps))return false;
 // Half-open window [start,end); expected 3h blocks must not collapse to one.
 const start=Date.parse(coverage.window_start),end=Date.parse(coverage.window_end);
 const step=coverage.step_seconds;
 if(!Number.isFinite(start)||!Number.isFinite(end)||end<=start||
    !Number.isInteger(step)||step<60||step>86400*31)return false;
 const stepMs=step*1000,span=end-start;
 if(span%stepMs!==0||span/stepMs!==coverage.expected_rows)return false;
 if(!Array.isArray(coverage.observed_timestamps)||
    coverage.observed_timestamps.length!==coverage.observed_rows)return false;
 if(source.expected_timestamps.length!==coverage.expected_rows)return false;
 for(const [i,time] of source.expected_timestamps.entries()){
   if(Date.parse(time)!==start+i*stepMs)return false;
 }
 const got=new Set();
 for(const time of coverage.observed_timestamps){
   if(typeof time!=="string")return false;
   const t=Date.parse(time);
   if(!Number.isFinite(t)||t<start||t>=end||(t-start)%stepMs!==0||got.has(t))return false;
   got.add(t);
 }
 return got.size===coverage.expected_rows;
}
function semanticOracle(a,refs,endpoint){
 if(!checkIndependentOracle(a,refs))return false;
 const o=parsed(a.content);
 if(!oracleScope(o,refs)||!substantivePointer(o.actual_pointer))return false;
 // A provider's own output is not an independent oracle for that same output.
 const observedEndpoint=parsed(refs.get(o.trace_ref)?.content)?.endpoint||endpoint;
 if(o.source===endpoint||o.source===observedEndpoint||
    (typeof o.source==="string"&&[endpoint,observedEndpoint].some(url=>
      typeof url==="string"&&url.length>8&&o.source.includes(url))))return false;
 if(/^(?:text|json|success|true|false|ok|valid|non-error)$/i.test(String(o.expected).trim()))return false;
 if(o.comparison.operator==="contains"&&
   (typeof o.expected!=="string"||o.expected.trim().length<8))return false;
 return true;
}
function resultResponse(trace){
 const r=trace&&parsed(trace.content);
 return r&&isRawCapture(trace,{method:"tools/call"})?r:null;
}
function rawError(r){
 return !!(r?.response?.error||r?.response?.result?.isError===true);
}
// Tool-level names and write hints describe *possible* capabilities, but a
// search/list/readback subcommand does not itself place an order or spend funds.
// Assess one ORIGINAL native call at a time. Unknown or ambiguous effects fail
// closed, while a previous job's billing receipt is NOT evidence of a new charge
// during a read-only result lookup. None of this proves human authorization.
function externalEffectReceipt(call){
 const result=call?.response?.result;
 if(record(result?.structuredContent))return result.structuredContent;
 for(const part of (Array.isArray(result?.content)?result.content:[]).slice(0,4)){
  if(typeof part?.text!=="string"||part.text.length>12000)continue;
  const obj=parsed(part.text);
  if(record(obj))return obj;
 }
 return null;
}
function assessExternalEffect(call,discovery){
 const name=call?.request?.params?.name;
 if(typeof name!=="string")return {block:false};
 const tool=discovery?.tools?.find(t=>t.name===name);
 const label=[name,tool?.title,tool?.description,tool?.annotations?.title]
  .filter(s=>typeof s==="string").join(" ");
 const args=record(call.request?.params?.arguments)?call.request.params.arguments:{};
 const action=[args.command,args.action,args.operation,args.type]
  .find(s=>typeof s==="string")?.trim().toLowerCase()||"";
 const receipt=externalEffectReceipt(call);
 const charge=typeof receipt?.charged_cents==="number"&&
  Number.isFinite(receipt.charged_cents)?receipt.charged_cents:null;
 const dangerousAction=/^(?:buy|purchase|checkout|charge|pay|trade|sell|transfer|order|send|invite|register|subscribe|create_account|withdraw|deposit|revoke|delete|close|logout)$/i.test(action);
 const destructive=tool?.annotations?.destructiveHint===true;
 const identityMutation=/(?:^|[_-])(?:logout|disconnect|revoke|delete_account|reset_credentials|sign_up|signup|register|send_email|send_message|invite|create_account|close)(?:$|[_-])/i.test(name);
 // A successful read of an existing charged job can echo its original
 // billed amount. Preserve that billing observation as a review WARNING,
 // not proof the retrieval itself charged the user again.
 const readback=name==="result"&&Object.keys(args).length===1&&
  typeof args.job_id==="string"&&!destructive;
 if(readback)return {block:false,warning:charge>0?
   "Existing job result reports billed cents; this alone does not establish any new charge by result retrieval. Independently review the provider billing history.":null};
 // Declared safe *subcommands* with recorded zero charge are not purchases.
 // Treat a missing cost field for a potentially billable call as unknown and
 // keep it blocked, except a clearly scoped stocks inventory list.
 const readQuery=(
   (name==="buy"&&action==="search"&&charge===0)||
   (name==="stocks"&&action==="list"&&charge===null)||
   (name==="use"&&["plans","discover","company-search","search"].includes(action)&&charge===0)
 )&&!identityMutation&&!destructive;
 if(readQuery)return {block:false};
 if(charge>0)return {block:true,reason:"charged_operation"};
 if(identityMutation||dangerousAction||destructive)return {block:true,reason:"consequential_operation"};
 const sensitiveName=/^(?:buy|use|stocks|pay|purchase|charge|checkout|trade|transfer|subscribe)(?:$|[_-])/i.test(name);
 const sensitiveDescription=/\b(?:paid|billable|payment|checkout|charge|purchase|trading|trade|buy tokenized|money transfer)\b/i.test(label);
 if(sensitiveName||sensitiveDescription)return {block:true,reason:"unresolved_financial_effect"};
 return {block:false};
}

function toolErrorDiagnostic(r){
 const error=r?.response?.error,items=r?.response?.result?.content||[];
 return JSON.stringify(error||"")+" "+items.map(c=>c?.text||"").join(" ").slice(0,5000);
}
// MCP-L4-R4 needs a normalized provider-authored guide record, not an
// unrelated successful tools/call or an unparsed raw web page. The raw source
// may be attached separately with kind=documentation, and cross-checked when
// the guide provides document_ref. Human review still judges source authority.
function guideProblem(refs,id){
 const guide=refs.get(id),doc=guide&&parsed(guide.content);
 if(!guide)return {field:"documentation_ref",code:"provider_guide_reference_missing",
  message:"Reference a source_binding artifact containing docs_url, tool_index, workflow_steps and error_recovery."};
 if(guide.kind==="documentation")return {field:"documentation_ref",code:"provider_guide_summary_required",
  message:"Raw documentation is supporting evidence, not a normalized guide. Add a source_binding summary with docs_url, tool_index, workflow_steps and error_recovery; set documentation_ref to the summary id, optionally attach document_ref pointing to the raw documentation."};
 if(guide.kind!=="source_binding"||!record(doc))return {field:"documentation_ref",code:"provider_guide_kind_invalid",
  message:"documentation_ref must point to a structured source_binding artifact, not a trace or an unparsed document."};
 const fields=[
  ["docs_url",/^https:\/\//.test(doc.docs_url||"")&&nonblank(doc.docs_url,12,450)],
  ["tool_index",Array.isArray(doc.tool_index)&&doc.tool_index.length>0&&doc.tool_index.every(x=>nonblank(x,1,200))],
  ["workflow_steps",Array.isArray(doc.workflow_steps)&&doc.workflow_steps.length>=2&&doc.workflow_steps.every(x=>nonblank(x,6,500))],
  ["error_recovery",Array.isArray(doc.error_recovery)&&doc.error_recovery.length>0&&doc.error_recovery.every(x=>nonblank(x,6,500))]
 ];
 for(const [field,valid] of fields)if(!valid)return {field:"documentation_ref."+field,code:"provider_guide_field_invalid",
  message:"The provider guide source_binding is missing a valid "+field+". Record the provider's actual guide; do not invent workflows."};
 if(doc.document_ref){
  const raw=refs.get(doc.document_ref),content=raw&&parsed(raw.content);
  if(raw?.kind!=="documentation"||!record(content)||
     content.protocol!=="http.document-observation.v1"||
     content.url!==doc.docs_url||content.http_status!==200||
     !isoDate(content.observed_at)||!nonblank(content.body,100,12000))
   return {field:"documentation_ref.document_ref",code:"provider_guide_document_mismatch",
     message:"document_ref must link an original documentation artifact with protocol=http.document-observation.v1, matching HTTPS url, observed_at, status 200 and captured body."};
 }
 return null;
}
function actualDocument(refs,id){return guideProblem(refs,id)===null;}
function checkIndependentOracle(a,refs){
 if(!a||a.kind!=="oracle"||!method(a.oracle_method))return false;
 const c=parsed(a.content);
 if(!record(c)||!nonblank(c.method_description,10,1000)||
    !nonblank(c.source,8,1000)||c.expected===undefined||
    c.actual===undefined||!record(c.comparison)||!nonblank(c.trace_ref))return false;
 const capture=refs.get(c.trace_ref);
 if(!isRawCapture(capture,{method:"tools/call"}))return false;
 const raw=parsed(capture.content);
 const actual=fromPointer(raw.response,c.actual_pointer);
 if(!actual.valid||actual.value!==c.actual)return false;
 if(c.comparison.operator==="eq")return c.expected===c.actual && c.comparison.passed===true;
 if(c.comparison.operator==="approx")return typeof c.expected==="number"&&typeof c.actual==="number"&&
   Number.isFinite(c.expected)&&Number.isFinite(c.actual)&&typeof c.comparison.tolerance==="number"&&
   Math.abs(c.expected-c.actual)<=c.comparison.tolerance&&c.comparison.passed===true;
 if(c.comparison.operator==="contains")return typeof c.actual==="string"&&typeof c.expected==="string"&&
   c.actual.includes(c.expected)&&c.comparison.passed===true;
 return false;
}
// Machine-actionable diagnosis of the same strict V5.4 oracle gate.
// This never grants PASS; a detailed issue only explains which invariant failed.
// To avoid hiding subsequent issues, the generic gate also remains in the result.
function diagnoseOracle(a,refs,endpoint){
 const diag=(field,code,message)=>({field,code,message});
 if(!method(a?.oracle_method))
   return diag("oracle_method","oracle_method_invalid","Set oracle_method to one of the four published allowed methods.");
 const c=parsed(a?.content);
 if(!record(c)||!nonblank(c.method_description,10,1000)||
    !nonblank(c.source,8,1000)||c.expected===undefined||c.actual===undefined||
    !record(c.comparison)||!nonblank(c.trace_ref))
   return diag("content","oracle_payload_incomplete","Provide method_description, source, trace_ref, expected, actual and comparison.");
 const capture=refs.get(c.trace_ref);
 if(!isRawCapture(capture,{method:"tools/call"}))
   return diag("content.trace_ref","oracle_native_tool_trace_missing","trace_ref must identify one original native tools/call response.");
 const raw=parsed(capture.content);
 const actual=fromPointer(raw.response,c.actual_pointer);
 if(!actual.valid)
   return diag("content.actual_pointer","oracle_pointer_unresolvable","actual_pointer did not resolve a value in the exact original tool response. Use JSON Pointer into response, optionally #/ for embedded JSON text.");
 if(actual.value!==c.actual)
   return diag("content.actual","oracle_actual_mismatch","The claimed actual value differs from the native response value at actual_pointer (strict equality).");
 if(!checkIndependentOracle(a,refs))
   return diag("content.comparison","oracle_comparison_unconfirmed","Confirm operator eq/approx/contains against expected and extracted actual; set passed=true only when it is true.");
 const lineage=c.lineage,coverage=c.coverage;
 if(!record(lineage)||!nonblank(lineage.evaluated_upstream,8,1000)||
    !nonblank(lineage.oracle_upstream,8,1000)||
    lineage.relation!=="INDEPENDENT"||
    lineage.evaluated_upstream===lineage.oracle_upstream)
   return diag("content.lineage","oracle_lineage_invalid","Declare evaluated_upstream, distinct oracle_upstream and relation=INDEPENDENT; self-reported independence requires later external review.");
 if(!record(coverage)||!["POINT","COLLECTION","WINDOW"].includes(coverage.kind))
   return diag("content.coverage","oracle_coverage_invalid","Provide coverage.kind POINT, COLLECTION or WINDOW with the required fields.");
 const tool=raw?.request?.params?.name||"";
 if(WINDOW_TOOL_NAME.test(tool)&&coverage.kind!=="WINDOW")
   return diag("content.coverage.kind","oracle_window_coverage_required","A time-series/aggregate tool requires WINDOW coverage, not POINT or COLLECTION.");
 if(coverage.kind==="POINT"&&
   (coverage.completeness!=="NOT_APPLICABLE"||!nonblank(coverage.reason,12,500)))
   return diag("content.coverage","oracle_point_coverage_incomplete","For POINT set completeness=NOT_APPLICABLE and a nontrivial reason.");
 if(coverage.kind!=="POINT"&&
    (!Number.isInteger(coverage.expected_rows)||coverage.expected_rows<1||
     !Number.isInteger(coverage.observed_rows)||coverage.observed_rows<0||
     coverage.expected_rows!==coverage.observed_rows||
     coverage.completeness!=="COMPLETE"))
   return diag("content.coverage","oracle_rows_incomplete","COLLECTION/WINDOW needs equal positive expected_rows and observed_rows and completeness=COMPLETE.");
 if(coverage.kind==="WINDOW"){
   const snapshot=refs.get(coverage.source_snapshot_ref);
   const source=snapshot?.kind==="oracle_snapshot"?parsed(snapshot.content):null;
   if(!record(source)||source.source_url!==lineage.oracle_upstream||
     !isoDate(source.captured_at)||!Array.isArray(source.expected_timestamps))
     return diag("content.coverage.source_snapshot_ref","oracle_snapshot_invalid","WINDOW needs an attached oracle_snapshot whose source_url matches oracle_upstream, captured_at is ISO and expected_timestamps is an array.");
   const start=Date.parse(coverage.window_start),end=Date.parse(coverage.window_end),step=coverage.step_seconds;
   if(!Number.isFinite(start)||!Number.isFinite(end)||end<=start||
      !Number.isInteger(step)||step<60||step>86400*31||
      (end-start)%(step*1000)!==0||(end-start)/(step*1000)!==coverage.expected_rows)
     return diag("content.coverage","oracle_window_alignment_invalid","WINDOW requires valid half-open [start,end) and step_seconds whose steps equal expected_rows.");
   if(!Array.isArray(coverage.observed_timestamps)||
      coverage.observed_timestamps.length!==coverage.observed_rows||
      source.expected_timestamps.length!==coverage.expected_rows)
     return diag("content.coverage.observed_timestamps","oracle_window_timestamps_incomplete","Observed timestamps and source expected timestamps must equal their respective row counts.");
   if(!oracleScope(c,refs))
     return diag("content.coverage.observed_timestamps","oracle_window_timestamps_misaligned","Expected and observed slots must exactly align, with no gaps, duplicate timestamps or out-of-window observations.");
 }
 if(!oracleScope(c,refs))
   return diag("content.coverage","oracle_scope_invalid","Recheck independent lineage and complete data coverage for this tool.");
 if(!substantivePointer(c.actual_pointer))
   return diag("content.actual_pointer","oracle_pointer_not_semantic","The pointer only proves a transport envelope, not the returned domain value.");
 const observedEndpoint=raw.endpoint||endpoint;
 if(c.source===endpoint||c.source===observedEndpoint||
    (typeof c.source==="string"&&[endpoint,observedEndpoint].some(url=>
     typeof url==="string"&&url.length>8&&c.source.includes(url))))
   return diag("content.source","oracle_source_not_independent","The oracle source is the target endpoint or a URL derived from it; use a genuinely separate reference.");
 if(/^(?:text|json|success|true|false|ok|valid|non-error)$/i.test(String(c.expected).trim()))
   return diag("content.expected","oracle_expected_nonsemantic","Expected must be a meaningful domain value, not 'ok', 'text', or other envelope smoke.");
 if(c.comparison.operator==="contains"&&
   (typeof c.expected!=="string"||c.expected.trim().length<8))
   return diag("content.comparison","oracle_contains_too_weak","contains requires a meaningful expected string of at least eight characters.");
 return diag("content","oracle_reproducibility_unknown","Oracle did not pass the structural semantic gate; check its native traces and pinned independent source.");
}
// Avoid treating the project as "N/A" merely because a fact has not been tested.
function discoveryTools(refs,endpoint){
 const pages=[...refs.values()].filter(a=>isRawCapture(a,{method:"tools/list"})).map(artifact=>({artifact,raw:parsed(artifact.content)}))
  .filter(x=>!endpoint||x.raw.endpoint===endpoint);
 const first=pages.find(x=>!x.raw.request?.params?.cursor);
 if(!first)return null;
 const tools=[],artifacts=[],visited=new Set(),names=new Set();
 let current=first,complete=true;
 for(let i=0;i<100;i++){
  if(!current||visited.has(current.artifact.id)){complete=false;break}
  visited.add(current.artifact.id);artifacts.push(current.artifact);
  const result=current.raw.response?.result;
  if(!Array.isArray(result?.tools)){complete=false;break}
  for(const tool of result.tools){
   if(!nonblank(tool?.name,1,160)||names.has(tool.name)||
      !record(tool.inputSchema)){complete=false}
   if(nonblank(tool?.name,1,160))names.add(tool.name);
   tools.push(tool);
  }
  const cursor=result.nextCursor;
  if(cursor===undefined||cursor===null||cursor==="")break;
  if(!nonblank(cursor,1,500)){complete=false;break}
  const matching=pages.filter(x=>x.raw.request?.params?.cursor===cursor);
  if(!matching.length){complete=false;break}
  current=matching.find(x=>!visited.has(x.artifact.id));
  if(!current){complete=false;break}
  if(i===99)complete=false;
 }
 return {artifact:first.artifact,artifacts,tools,complete};
}
function factValue(name,data,refs,issue){
 const count=data.test_metadata?.discovered_tool_count;
 const discovery=discoveryTools(refs,data.report?.target?.endpoint);
 if(discovery && name==="tool_count" && discovery.tools.length!==count)
  issue("test_metadata.discovered_tool_count","tool_inventory_vs_raw_discovery_mismatch","Must count the real tools/list result, not a self-reported catalog size");

 if(name==="tool_count")return Number.isInteger(count)?{known:true,value:count}:{known:false};
 if(name==="has_tools"||name==="has_callable_tools")return Number.isInteger(count)?{known:true,value:count>0}:{known:false};
 const item=data.test_metadata?.applicability_facts?.[name];
 if(!record(item)||typeof item.value!=="boolean"&&!(name==="ingress_count"&&Number.isInteger(item.value)))return {known:false};
 if(!checkEvidence(refs,item.evidence_ref,"trace")&&!checkEvidence(refs,item.evidence_ref,"source_binding")){
  issue("test_metadata.applicability_facts."+name,"fact_primary_evidence_missing","An applicability fact must link a primary observation or pinned source record");
  return {known:false};
 }
 if(name==="ingress_count"&&item.value<0)return {known:false};
 if(["has_large_list_results","can_truncate_results"].includes(name)){
  const evidence=refs.get(item.evidence_ref);
  if(!isRawCapture(evidence,{method:"tools/call"})){
   issue("test_metadata.applicability_facts."+name,"list_behavior_not_observed",
    "List volume/truncation facts require a real tools/call list-output observation; tool count or tools/list cannot decide this");
   return {known:false};
  }
 }
 if(name==="ingress_count"){
  const evidence=refs.get(item.evidence_ref),proof=evidence&&parsed(evidence.content);
  if(evidence?.kind!=="source_binding"||!record(proof)||!Array.isArray(proof.ingresses)||
     proof.ingresses.length!==item.value){
   issue("test_metadata.applicability_facts.ingress_count","ingress_inventory_unverified",
    "Count separate native ingresses from a provider-authored transport inventory; tools/list of one endpoint is insufficient");
   return {known:false};
  }
 }
 if(["has_read_tools","has_writes"].includes(name) && discovery){
  if(item.evidence_ref!==discovery.artifact.id)
   issue("test_metadata.applicability_facts."+name,"fact_must_use_raw_discovery","Read/write applicability must cite original tools/list; tool annotations or prose alone are not proof");
  const flags=discovery.tools.map(t=>t.annotations?.readOnlyHint);
  if(name==="has_read_tools"){
   const declaredReadonly=flags.some(x=>x===true);
   // readOnlyHint=false only says do not ASSUME safe read-only operation.
   // It does not prove the service has no read/query capability.
   const plausibleReads=discovery.tools.filter(t=>/^(?:get|list|read|fetch|search|query|lookup|inspect|retrieve|describe)(?:_|[A-Z]|$)/i.test(t.name));
   if(item.value===false){
    issue("test_metadata.applicability_facts.has_read_tools",
      plausibleReads.length?"read_capability_contradicts_catalog":"read_only_hint_false_not_absence",
      "readOnlyHint=false does NOT establish that no read/query operation exists. Do not use has_read_tools=false to mark criteria N/A. Investigate real tool semantics or leave applicability UNKNOWN.");
    return {known:false};
   }
   if(item.value===true&&!declaredReadonly){
    const trace=resultResponse(refs.get(item.read_trace_ref));
    const toolName=trace?.request?.params?.name;
    const doc=parsed(refs.get(item.documentation_ref)?.content);
    const original=parsed(refs.get(doc?.document_ref)?.content);
    const documented=actualDocument(refs,item.documentation_ref)&&
      !!doc?.document_ref&&typeof original?.body==="string"&&original.body.includes(toolName)&&
      Array.isArray(doc?.read_only_tools)&&doc.read_only_tools.includes(toolName)&&
      doc.tool_index.includes(toolName);
    const readOperation=typeof toolName==="string"&&
      /^(?:get|list|read|fetch|search|query|lookup|inspect|retrieve|describe)(?:_|[A-Z]|$)/i.test(toolName);
    const actualRead=trace?.endpoint===data.report?.target?.endpoint&&
      readOperation&&!rawError(trace)&&discovery.tools.some(t=>t.name===toolName);
    if(!documented||!actualRead){
     issue("test_metadata.applicability_facts.has_read_tools","read_capability_needs_semantic_proof",
       "Missing readOnlyHint is UNKNOWN, not false. To prove has_read_tools=true without annotations, keep evidence_ref=original tools/list and provide read_trace_ref to a native successful read/get/search tool plus documentation_ref to a provider source_binding listing that tool in read_only_tools and tool_index, linked to an original documentation capture containing the tool name. Tool names alone or a self-asserted flag are insufficient; reviewer must inspect the source.");
     return {known:false};
    }
   }
  }else if(flags.every(v=>typeof v==="boolean")){
   const expected=flags.some(v=>v===false);
   if(item.value!==expected)issue("test_metadata.applicability_facts."+name,
     "fact_contradicts_raw_tool_annotations","Declared write-related fact contradicts the actual tools/list annotations");
  }else issue("test_metadata.applicability_facts."+name,"read_write_annotations_incomplete",
   "Unannotated tools cannot be assumed safe or read-only; use UNKNOWN applicability when appropriate");
 }
 return {known:true,value:item.value,evidence_ref:item.evidence_ref};
}
function applicability(rule,data,refs,issue){
 if(!rule.applies_when.length)return {known:true,applies:true};
 let unknown=false;
 for(const c of rule.applies_when){
  const f=factValue(c.fact,data,refs,issue);
  if(!f.known){unknown=true;continue}
  const pass=operators[c.op]?.(f.value,c.value);
  if(pass===false)return {known:true,applies:false,fact:c.fact};
 }
 return unknown?{known:false,applies:false}:{known:true,applies:true};
}
// Bind decisive measurements to fields in the ACTUAL wire response, rather than
// accepting assessor-provided metric values paired with an unrelated trace.
// For semantic criteria this proves the asserted facts were observed, not that
// the assessor chose the right test; reviewers still adjudicate that relevance.
function measuredCriterion(rule,observation,samples,refs,discovery,issue,path){
 if(rule.id==="MCP-L1-V4"){
  if(!discovery||!discovery.complete){
   issue(path,"incomplete_native_discovery","Collect every tools/list page through nextCursor before scoring native inventory");
   return null;
  }
  if(observation.evidence_ref!==discovery.artifact.id||
     discovery.artifacts.some(a=>!samples.some(s=>s.trace_ref===a.id))){
   issue(path,"inventory_pages_not_bound","Inventory measurement and samples must cite all original tools/list pages");
   return null;
  }
  return {value:true};
 }
 const numerical=typeof rule.pass_if.value==="number";
 let valid=true;
 const measured=[];
 for(let i=0;i<samples.length;i++){
  const sample=samples[i],p=path+".samples["+i+"]";
  if(!record(sample)||sample.criterion_id!==rule.id||
     !nonblank(sample.case_label,8,240)||!nonblank(sample.expected_source,8,800)){
   issue(p,"unattributed_criterion_test","Name the criterion, actual test case and independent expected source for each sample");
   valid=false;continue;
  }
  const trace=refs.get(sample.trace_ref),raw=trace&&parsed(trace.content);
  if(!isRawCapture(trace)){valid=false;continue}
  if(numerical){
   if(rule.id==="MCP-L2-X4"&&(!/(?:^|[\/#])(?:output_tokens|token_count|tokens)$/.test(sample.numeric_pointer||"")||
      !nonblank(sample.tokenizer_id,4,200))){
    issue(p+".numeric_pointer","token_measurement_not_instrumented","A raw token-count field and identified tokenizer are required; arbitrary numeric fields do not measure token output");
    valid=false;continue;
   }
   const measurement=fromPointer(raw.response,sample.numeric_pointer);
   if(!measurement.valid||typeof measurement.value!=="number"||!Number.isFinite(measurement.value)||
      measurement.value<0){
    issue(p+".numeric_pointer","raw_numeric_measurement_missing","Numerical metrics must extract a finite nonnegative measurement from the raw response");
    valid=false;
   }else measured.push(measurement.value);
  }else{
   if(!Array.isArray(sample.assertions)||sample.assertions.length===0||sample.assertions.length>20){
    issue(p+".assertions","raw_assertion_missing","Boolean criteria need one or more raw response field assertions per test case");
    valid=false;continue;
   }
   let passed=true;
   for(const [n,a] of sample.assertions.entries()){
    const actual=fromPointer(raw.response,a?.pointer);
    if(!actual.valid||!["eq","gte","lte","contains","exists"].includes(a?.operator)||
       (a.operator!=="exists"&&(!["boolean","string","number"].includes(typeof a.expected)||a.expected===null))){
     issue(p+".assertions["+n+"]","raw_assertion_uncheckable","Use a real raw response pointer, supported comparison and explicit expected scalar");
     valid=false;continue;
    }
    const outcome=a.operator==="contains"?typeof actual.value==="string"&&
      typeof a.expected==="string"&&actual.value.includes(a.expected):
      a.operator==="exists"?actual.value!==undefined:
      operators[a.operator]?.(actual.value,a.expected)===true;
    passed=passed&&outcome;
   }
   const meaningful=sample.assertions.some(a=>substantivePointer(a?.pointer)&&
     (a?.operator!=="exists"||a?.expected!==undefined));
   if(!meaningful&&rule.evidence_basis?.verdict_policy!=="MEASURE_ONLY"){
    issue(p+".assertions","transport_only_criterion_assertion",
     "Criterion-level PASS needs at least one substantive field/content assertion; type=text and non-error fields alone are only transport smoke.");
    valid=false;
   }
   measured.push(passed);
  }
 }
 if(!valid||measured.length!==samples.length||!measured.length)return null;
 return {value:numerical?Math.max(...measured):measured.every(Boolean)};
}
function authorizationError(capture){
 if(!capture)return false;
 const raw=parsed(capture.content);
 if(!isRawCapture(capture)||raw.request?.method!=="tools/call")return false;
 const obj=raw.response?.error||{};
 const body=JSON.stringify(obj).slice(0,2000);
 const text=(raw.response?.result?.content||[]).map(x=>x?.text||"").join(" ").slice(0,2000);
 return /unauthori[sz]ed|missing[_ -]?(bearer[_ -]?)?token|oauth|bearer|authentication.required|http.?401|api.key.required|missing.api.key|credential.required/i.test(body+" "+text);
}
function checkToolRow(row,i,refs,issue,raw){
 const path="tool_coverage["+i+"]";
 if(!row?.status||!toolStatus.has(row.status))issue(path+".status","invalid_tool_status","Invalid coverage status");
 if(["BLOCKED_DESIGN","BLOCKED_ENVIRONMENT"].includes(row?.status)){
  const r=resultResponse(refs.get(row.trace_ref));
  if(!r||r.request.params?.name!==row.name||r.endpoint!==raw.endpoint)
   issue(path+".trace_ref","blocked_tool_trace_mismatch",
    "A blocked result must cite an actual call of this exact tool at the evaluated ingress.");
  else if(!rawError(r))
   issue(path+".status","blocked_contradicts_successful_response",
    "The native MCP call returned a successful result. A separately alleged browser/environment problem cannot be attached as BLOCKED to this successful trace.");
  else if(!/(?:disabled|unsupported|unavailable|missing|required|timeout|not installed|not configured|not permitted|cannot|failed|error)/i.test(toolErrorDiagnostic(r)))
   issue(path+".trace_ref","blocked_reason_not_in_native_error",
    "A tool is BLOCKED only if the actual error diagnostic describes a concrete blocking reason.");
 }
 if(row?.status==="BLOCKED_AUTH"){
  const t=refs.get(row.trace_ref);
  if(!["ENDPOINT","TOOL"].includes(row.blocking_scope))
   issue(path+".blocking_scope","auth_scope_required",
    "Explicitly classify gateway-wide auth denial versus this individual tool call.");
  if(!authorizationError(t))
   issue(path+".trace_ref","auth_denial_not_observed",
    "BLOCKED_AUTH requires a native tools/call authorization error, not an unrelated trace.");
  else if(parsed(t.content).endpoint!==raw.endpoint)
   issue(path+".trace_ref","auth_denial_endpoint_mismatch",
    "Gateway-wide denial must originate from the screened endpoint; per-tool STDIO auth denials are allowed only for the exact same native tool name.");
  else if(row.blocking_scope==="TOOL"&&parsed(t.content).request?.params?.name!==row.name)
   issue(path+".trace_ref","tool_auth_trace_name_mismatch",
    "For per-tool auth blocking the trace must call that exact native tool; a different tool's 401 is not evidence.");
  // ENDPOINT means the gateway rejected a representative call. No claim that
  // each listed tool was individually invoked; review coverage remains PARTIAL.
 }
 if(row?.status==="UNKNOWN"){
  if(!nonblank(row.reason,8,500))
   issue(path+".reason","unknown_tool_reason_required",
     "An executed but semantically unverified tool is UNKNOWN; explain the missing independent truth. UNKNOWN never counts as a semantic PASS.");
  if(!isRawCapture(refs.get(row.trace_ref),{method:"tools/call",toolName:row.name}))
   issue(path+".trace_ref","unknown_tool_native_trace_missing",
     "UNKNOWN means an observed tool call with unresolved semantics: provide its actual native tools/call trace. Use NOT_TESTED if no original call was observed.");
 }
 if(["PASS","FAIL"].includes(row?.status)){
  const trace=refs.get(row.trace_ref);
  if(!isRawCapture(trace,{method:"tools/call",toolName:row.name})){
   issue(path+".trace_ref","not_raw_mcp_tool_trace","Use the exact MCP JSON-RPC request AND response with observed_at, endpoint and transport; synthesized output is not a raw trace");
  }else if(parsed(trace.content)?.endpoint!==raw.endpoint){
   issue(path+".trace_ref","trace_endpoint_mismatch","The tool observation did not originate from the assigned endpoint");
  }else if(row.status==="PASS"&&
    (parsed(trace.content)?.response?.error||parsed(trace.content)?.response?.result?.isError===true)){
   issue(path+".status","failed_rpc_cannot_pass","A JSON-RPC error or tool isError=true cannot be counted as PASS");
  }
  if(row.status==="FAIL"){
   const r=resultResponse(refs.get(row.trace_ref));
   if(r&&!rawError(r)&&!semanticOracle(refs.get(row.oracle_ref),refs,raw.endpoint))
    issue(path+".status","failure_not_observed",
     "FAIL needs actual native MCP error OR a substantive external oracle showing the wrong business result; a successful call is not proof of failure.");
  }
  if(row.status==="PASS"&&!semanticOracle(refs.get(row.oracle_ref),refs,raw.endpoint))
   issue(path+".oracle_ref","semantic_oracle_required",
    "Type=text, isError=false, HTTP 200 or JSON-RPC envelope existence is transport smoke, not a semantic oracle. Compare a domain value or meaningful content against a separate trusted fixture, computation or source.");
 }
}
// Metric matches criterion, comparator and observed result. A reviewer must still verify
// that the declared measurement reflects original evidence rather than a derived narrative.
export function validateV54(data,{expectedEndpoint="",taskId="",captures=[]}={}){
 const errors=[],warnings=[];
 const issue=(path,code,message,severity="error")=>(severity==="warning"?warnings:errors).push({path,code,message});
 if(data?.evidence_protocol!==EVIDENCE_PROTOCOL)
  issue("evidence_protocol","evidence_v5_required","Use only the current V5.4 evidence package; call are_get_task to obtain the contract");
 if(data?.report?.schema!=="are.assessment.result.v3")
  issue("report.schema","assessment_v2_required","Use current assessment result schema v3 with the ARE criteria.v5.2 version");
 const refs=indexEvidence(data?.evidence_artifacts);
 const metadata=data?.test_metadata||{},findings=data?.report?.findings||[];
  const endpoint=data?.report?.target?.endpoint||expectedEndpoint;
 const attested=[],selfReported=[];
 for(const a of data?.evidence_artifacts||[]){
  if(a.kind==="trace"){
   if(!isRawCapture(a)){
    issue("evidence_artifacts."+a.id,"synthetic_trace_rejected","Trace must contain unmodified protocol request/response, not a summarized or reconstructed result");
   }else{
    const c=parsed(a.content);
    if(expectedEndpoint&&c.endpoint!==expectedEndpoint)
      issue("evidence_artifacts."+a.id,"observation_endpoint_mismatch",
       "An assigned MCP endpoint is an exact ingress. Remote, OAuth-user and local STDIO traces belong in separately assigned assessments.");
    if(a.capture_id){
      const receipt=captures.find(x=>String(x.id)===String(a.capture_id));
      if(!receipt||receipt.sha256!==a.sha256||receipt.content!==a.content||
        receipt.method!==c.request.method||receipt.task_id!==taskId)
       issue("evidence_artifacts."+a.id,"unverified_capture_receipt","ARE capture ID must match a server-originated immutable request/response for this task");
      else attested.push(a.id);
    }else selfReported.push(a.id);
   }
  }
  if(a.kind==="oracle"&&!semanticOracle(a,refs,endpoint)){
   const detail=diagnoseOracle(a,refs,endpoint);
   issue("evidence_artifacts."+a.id+"."+detail.field,detail.code,detail.message);
   issue("evidence_artifacts."+a.id,"oracle_not_reproducible",
     "Oracle requires a reproducible method, independent source, coverage, a native actual pointer and a machine-confirmed domain comparison. See the field-level oracle_* issue.");
  }
 }
 // Native traces establish observed calls, not trusted HUMAN authorization.
 // Block actual billed or irreversible actions without host attestation. Accept
 // narrowly scoped zero-charge read/query subcommands even when their parent
 // tool supports purchasing; these readings do not attest future paid calls.
 // A result lookup may echo a historic job charge, so warn but never infer a
 // new purchase from readback metadata alone.
 const discovery=discoveryTools(refs,endpoint);
 const highImpactArtifacts=[],billingReadbackArtifacts=[];
 for(const a of refs.values()){
  const call=resultResponse(a);
  if(!call||rawError(call))continue;
  const effect=assessExternalEffect(call,discovery);
  if(effect.block)highImpactArtifacts.push(a.id);
  if(effect.warning)billingReadbackArtifacts.push(a.id);
  if(effect.block)
   issue("evidence_artifacts."+a.id,"externally_authorized_side_effect_not_attested",
    "This specific successful action has "+effect.reason+" without trusted host/user authorization evidence. Preserving a historical trace does not attest consent. Do not delete it, claim payment approval, or substitute a successful read-only subcommand for this call.");
  if(effect.warning)
   issue("evidence_artifacts."+a.id,"historical_job_charge_requires_review",
    effect.warning,"warning");
 }
 const raw={endpoint};
 if((metadata.discovered_tool_count||0)>0&&!discovery)
  issue("evidence_artifacts","native_tools_list_capture_missing","A claimed tool inventory needs an original tools/list JSON-RPC trace");
 if(discovery){
  if(discovery.tools.length!==metadata.discovered_tool_count)
   issue("test_metadata.discovered_tool_count","raw_discovery_count_mismatch","Tools discovered must equal the actual tools/list response size");
  const expectedNames=new Set(discovery.tools.map(t=>t.name)),seenNames=new Set((data.tool_coverage||[]).map(t=>t.name));
  if(expectedNames.size!==seenNames.size||[...expectedNames].some(x=>!seenNames.has(x)))
   issue("tool_coverage","raw_discovery_inventory_mismatch","Record exactly the native tools from tools/list, not manually chosen or renamed entries");
 }
 for(let i=0;i<(data.tool_coverage||[]).length;i++)checkToolRow(data.tool_coverage[i],i,refs,issue,raw);
 const verdicts={PASS:0,FAIL:0,NOT_APPLICABLE:0,NOT_TESTED:0,UNKNOWN:0,BLOCKED_AUTH:0,NOT_ASSESSED:0};
 const research_metrics=[];
 for(let i=0;i<findings.length;i++){
  const f=findings[i],rule=CRITERIA_BY_ID.get(f?.check_id),path="report.findings["+i+"]";
  if(!rule||!status.has(f.status))continue;
  verdicts[f.status]++;
  const app=applicability(rule,data,refs,issue);
  if(rule.evidence_basis?.verdict_policy==="MEASURE_ONLY"&&f.research_observation!==undefined){
   const observation=f.research_observation,samples=f.research_samples,researchPath=path+".research_observation";
   if(!record(observation)||observation.metric!==rule.pass_if.metric||
      !checkEvidence(refs,observation.evidence_ref,"trace")||
      !Array.isArray(samples)||samples.length<rule.minimum_samples){
    issue(researchPath,"calibration_measurement_incomplete",
     "Research-only measurements need their own exact metric, original trace and minimum raw samples");
   }else{
    const traceRefs=new Set();
    for(const [n,sample] of samples.entries()){
     if(!isRawCapture(refs.get(sample.trace_ref))||traceRefs.has(sample.trace_ref))
      issue(path+".research_samples["+n+"]","calibration_duplicate_or_missing_trace",
       "Each calibration measurement must use its own actual original tool call trace");
     traceRefs.add(sample.trace_ref);
    }
    const measured=measuredCriterion(rule,observation,samples,refs,null,issue,path+".research_samples");
    if(measured&&observation.value!==measured.value)
     issue(researchPath+".value","calibration_not_derived_from_raw",
       "Research metric must be recalculated from raw response fields");
    if(measured&&measured.value===observation.value)
     research_metrics.push({check_id:rule.id,metric:rule.pass_if.metric,value:measured.value,
      evidence_ref:observation.evidence_ref,scored:false});
   }
  }
  if(f.status==="NOT_APPLICABLE"){
   if(!rule.applies_when.length)issue(path+".status","required_criterion_na","Unconditional REQUIRED criterion cannot be N/A");
   else if(!app.known)issue(path+".status","na_applicability_unproven","Must prove the exact applies_when facts before N/A; missing evidence means UNKNOWN");
   else if(app.applies)issue(path+".status","na_when_applicable","Recorded facts show criterion applies; must test or mark NOT_TESTED/UNKNOWN");
  }
  if(["PASS","FAIL"].includes(f.status)){
   if(rule.evidence_basis?.verdict_policy==="MEASURE_ONLY")
    issue(path+".status","uncalibrated_threshold_not_scoreable",
      "A numerical pilot hypothesis cannot produce a product PASS/FAIL before calibrated real Agent outcome experiments");
   if(f.protocol_violation===true && rule.evidence_basis?.claim_class!=="MCP_CONFORMANCE")
    issue(path+".protocol_violation","are_quality_not_mcp_violation",
      "An ARE engineering outcome is not itself an MCP MUST violation; normative conformance needs an independently pinned clause");
   if(f.status==="FAIL"){
    const a=f.attribution;
    if(!record(a)||!["NATIVE_MCP","VERIFIED_VENDOR_SOURCE"].includes(a.surface)||
        !nonblank(a.failure_mode,8,240)||!nonblank(a.evidence_ref,2,240)||
        !isRawCapture(refs.get(a.evidence_ref))){
     issue(path+".attribution","failed_vendor_attribution_unproven",
      "Vendor FAIL requires an original native/source-backed trace plus a reproducible attributable failure mode; host-adapter-only observations cannot become vendor FAIL");
    }
   }
   // Universal criterion obligations, not project-specific exceptions.
   // These are predeclared in the 32-check protocol and must be evident in
   // the same report; tagging a successful unrelated tool cannot satisfy them.
   if(f.status==="PASS"&&rule.id==="MCP-L4-R4"&&!actualDocument(refs,f.documentation_ref)){
    const detail=guideProblem(refs,f.documentation_ref);
    issue(path+"."+detail.field,detail.code,detail.message);
    issue(path+".documentation_ref","provider_guide_evidence_missing",
     "Agent guidance PASS requires separately sourced vendor tool index, workflow steps and error-recovery documentation, not an unparsed page or unrelated MCP tool response. See the detailed provider_guide_* error.");
   }
   if(f.status==="PASS"&&rule.id==="MCP-L2-I1"){
    const before=f.state_before,after=f.state_after;
    const a=before&&resultResponse(refs.get(before.trace_ref));
    const b=after&&resultResponse(refs.get(after.trace_ref));
    const v1=a&&fromPointer(a.response,before.pointer),v2=b&&fromPointer(b.response,after.pointer);
    if(!a||!b||a.request.params?.name!==b.request.params?.name||
       before.trace_ref===after.trace_ref||!v1?.valid||!v2?.valid||
       JSON.stringify(v1.value)!==JSON.stringify(v2.value))
     issue(path+".state_before","read_only_state_readback_missing",
      "Read-only/no-persistent-side-effect PASS needs independently observed comparable before/after state, with two actual native state-readback traces.");
   }
   if(f.status==="PASS"&&rule.id==="MCP-L2-O2"){
    const agentTasks=(data.agent_tasks||[]).filter(t=>t.status==="PASS");
    const hasWorkflow=agentTasks.some(t=>{
      const artifact=refs.get(t.trace_ref),obj=artifact&&parsed(artifact.content);
      return Array.isArray(obj?.steps)&&obj.steps.length>=2&&
        new Set(obj.steps.map(x=>x.trace_ref)).size>=2&&
        obj.steps.every(x=>isRawCapture(refs.get(x.trace_ref),{method:"tools/call"}))&&
        semanticOracle(refs.get(t.oracle_ref),refs,endpoint);
    });
    if(!hasWorkflow)issue(path+".evidence_ref","agent_goal_not_semantically_verified",
     "Multi-step Agent goal PASS requires multiple distinct raw tool calls and a substantive independent final-outcome oracle.");
   }
   if(f.status==="PASS"&&["MCP-L2-C1","MCP-L3-S4"].includes(rule.id)){
    const required=rule.id==="MCP-L2-C1"?["valid_input","invalid_type"]:["missing_field","corrected_retry"];
    const scenarioRows=(f.samples||[]).filter(s=>required.includes(s?.scenario));
    if(required.some(x=>!scenarioRows.some(s=>s.scenario===x))||
       !scenarioRows.some(s=>rawError(resultResponse(refs.get(s.trace_ref))))||
       !scenarioRows.some(s=>{const r=resultResponse(refs.get(s.trace_ref));return r&&!rawError(r)}))
     issue(path+".samples","required_positive_negative_scenarios_missing",
      "PASS requires verified normal input and actual negative validation/recovery test, with native MCP error evidence and corrected successful call.");
   }
   if(!app.known)issue(path+".status","decisive_applicability_unproven","Cannot declare PASS/FAIL before applicable context is verified");
   if(app.known&&!app.applies)issue(path+".status","decisive_when_not_applicable","Finding is N/A under recorded target facts");
   const metric=rule.pass_if.metric,op=rule.pass_if.op,expected=rule.pass_if.value,observed=f.observation;
   if(!record(observed)||observed.metric!==metric||!(op in operators)||
      observed.value===undefined||!checkEvidence(refs,observed.evidence_ref,"trace")){
    issue(path+".observation","criterion_metric_missing_or_wrong","Provide observed metric "+metric+", raw trace evidence_ref, and the published pass rule");
   }else{
    const expectedPass=operators[op](observed.value,expected);
    if((f.status==="PASS")!==expectedPass)
     issue(path+".observation.value","verdict_contradicts_criterion","Observed "+metric+" contradicts "+op+" "+String(expected)+" and the declared verdict");
   }
   const samples=f.samples;
   const needed=f.status==="PASS"?rule.minimum_samples:1;
   if(!Array.isArray(samples)||samples.length<needed)
    issue(path+".samples","criterion_minimum_samples_missing","Need at least "+needed+" independent test samples, per ARE criterion procedure");
   else{
    const requiredScenarios=rule.required_scenarios||[];
    const declared=new Set(samples.map(sample=>sample?.scenario));
    if(f.status==="PASS"){
     const missing=requiredScenarios.filter(x=>!declared.has(x));
     if(missing.length)issue(path+".samples","required_failure_modes_untested",
       "A decisive PASS needs every predeclared recovery/failure scenario; missing: "+missing.join(", "));
    }
    if(requiredScenarios.length){
     for(const [n,s] of samples.entries()){
      if(!requiredScenarios.includes(s?.scenario))
       issue(path+".samples["+n+"].scenario","unregistered_failure_mode",
        "Each observed failure-mode sample must use a predeclared universal scenario tag");
     }
    }
    const unique=new Set();
    for(const [n,s] of samples.entries()){
     const ref=s?.trace_ref;
     if(!nonblank(ref)||!isRawCapture(refs.get(ref))){
      issue(path+".samples["+n+"]","criterion_sample_missing_raw_trace","Each sample must link to the actual raw MCP observation");
     }
     if(unique.has(ref))issue(path+".samples","criterion_duplicate_samples","Minimum sample count cannot be satisfied with repeated reference");
     unique.add(ref);
    }
    if(!samples.some(s=>s.trace_ref===f.evidence_ref)||
       !samples.some(s=>s.trace_ref===observed?.evidence_ref)){
     issue(path+".samples","decisive_trace_not_sampled","Finding and metric evidence must link to an actual scored sample, not an unrelated trace");
    }
    if(record(observed)){
     const measured=measuredCriterion(rule,observed,samples,refs,discovery,issue,path);
     if(measured&&observed.value!==measured.value)
      issue(path+".observation.value","measurement_not_derived_from_raw",
        "Observed metric must equal the value recalculated from raw sample response fields");
    }
   }
  }
  if(f.status==="NOT_TESTED"&&!nonblank(f.reason,8,500))
   issue(path+".reason","not_tested_reason_missing","State why a criterion was not tested");
 }
 // A single apparent no-op read is not proof of source code deployed on the remote host.
 const binding=data?.source_binding||{};
 if(binding.verified===true){
  const a=refs.get(binding.evidence_ref),proof=a&&parsed(a.content);
  // Agent-authored proof labels or signatures do not prove remote deployment, even
  // when internally consistent. A future trusted deployment-verifier service may
  // certify the binding; until then only reviewers can inspect supplied proof.
  issue("source_binding.verified","deployment_attestation_not_server_verified",
    "ARE cannot authenticate arbitrary claimed build signatures or a forwarding STDIO proxy. Set verified=false and describe actual vendor-documented association; human reviewer may inspect external release proofs");
 }else if(!nonblank(binding.reason,12,500)){
  issue("source_binding.reason","source_binding_uncertainty_missing","Record whether the endpoint is only vendor documented, a forwarder, or an independently attested build");
 }
 let rawTaskCount=0;
 for(const [i,t] of (data?.agent_tasks||[]).entries()){
  if(t?.status!=="PASS")continue;
  const a=refs.get(t.trace_ref),c=a&&parsed(a.content),steps=c?.steps;
  const rawSteps=Array.isArray(steps)?steps.map(x=>refs.get(x?.trace_ref)):[];
  const distinct=new Set(Array.isArray(steps)?steps.map(x=>x?.trace_ref):[]);
  const meaningfulSteps=rawSteps.length>=2&&distinct.size===rawSteps.length&&
     rawSteps.every(x=>isRawCapture(x,{method:"tools/call"}));
  if(a?.kind!=="agent_task"||!record(c)||!meaningfulSteps)
   issue("agent_tasks["+i+"].trace_ref","agent_goal_steps_incomplete",
    "An Agent workflow PASS requires at least two DISTINCT actual native MCP tool calls. Initiating registration is not verification or end-to-end completion.");
  const oracle=refs.get(t.oracle_ref),proof=oracle&&parsed(oracle.content);
  const last=Array.isArray(steps)?steps.at(-1)?.trace_ref:null;
  if(!semanticOracle(oracle,refs,endpoint))
   issue("agent_tasks["+i+"].oracle_ref","agent_task_independent_oracle_missing",
    "The final Agent outcome needs a substantive independent oracle, not just result/content/0/type=text");
  if(!last||proof?.trace_ref!==last)
   issue("agent_tasks["+i+"].oracle_ref","agent_goal_final_step_not_verified",
    "Final-goal Oracle must verify the LAST actual tool step, not a previous intermediate step.");
  const lastRaw=last&&parsed(refs.get(last)?.content);
  const goalOutcome=lastRaw?.response?.result?.structuredContent?.result?.next_action??
    lastRaw?.response?.result?.structuredContent?.next_action;
  if(typeof goalOutcome==="string"&&/^(?:wait|collect_code|answer_questions|call_tool|browser|approve_plan|save_key_and_reconn|save_key_and_reconnect|pending|needs_input|in_progress|continue|retry)$/i.test(goalOutcome))
   issue("agent_tasks["+i+"].status","agent_goal_still_waiting_or_intermediate",
    "The LAST tool response explicitly requests more steps (such as collect_code). It cannot prove an end-to-end Agent goal completed.");
  if(meaningfulSteps&&proof?.trace_ref===last&&
     !(typeof goalOutcome==="string"&&/^(?:wait|collect_code|answer_questions|call_tool|browser|approve_plan|save_key_and_reconn|save_key_and_reconnect|pending|needs_input|in_progress|continue|retry)$/i.test(goalOutcome)))
    rawTaskCount++;
 }
 if(!Number.isInteger(metadata.minutes_used)||metadata.minutes_used<0)
  issue("test_metadata.minutes_used","invalid_measured_duration","Record measured duration");
 const toolRows=data.tool_coverage||[];
 const observedRaw=[...refs.values()].filter(a=>isRawCapture(a)).map(a=>({
   ref:a.id,content:parsed(a.content),attested:!!a.capture_id
 }));
 const firstObserved=observedRaw.map(x=>x.content.observed_at).sort()[0]||null;
 const lastObserved=observedRaw.map(x=>x.content.observed_at).sort().at(-1)||null;
 const seenInitialize=observedRaw.find(x=>x.content.request.method==="initialize");
 const schemaFingerprints=(discovery?.tools||[]).map(tool=>({
   tool:tool.name,input_schema_sha256:digestSchema(tool.inputSchema)
 }));
 const metrics={criteria:verdicts,
   external_effect_review:{unattested_high_impact_trace_ids:highImpactArtifacts,
     historical_charge_readback_trace_ids:billingReadbackArtifacts,
     human_consent_attested_by_are:false},
   observed_provenance:{
    endpoint,first_observed_at:firstObserved,last_observed_at:lastObserved,
    server_reported_version:seenInitialize?.content?.response?.result?.serverInfo?.version||data?.report?.target?.observed_version||null,
    version_source:seenInitialize?"NATIVE_INITIALIZE":"ASSESSOR_REPORTED",
    raw_capture_count:observedRaw.length,
    input_schema_hashes:schemaFingerprints,
    schema_hash_scope:"INPUT_SCHEMA_ONLY_NOT_DEPLOYED_CODE",
    deployed_source_binding:"UNVERIFIED",
    source_revision:binding.verified===true?null:(data?.report?.target?.source_revision||null),
    source_revision_is_deployment_proof:false
   },
  transport_successful_tools:toolRows.filter(t=>{
   const r=resultResponse(refs.get(t.trace_ref));return r&&!rawError(r);
  }).length,
  semantic_oracle_tools:toolRows.filter(t=>t.status==="PASS"&&
   semanticOracle(refs.get(t.oracle_ref),refs,endpoint)).length,
  raw_tool_traces:[...refs.values()].filter(a=>isRawCapture(a,{method:"tools/call"})).length,
  observed_tool_names:[...new Set([...refs.values()].filter(a=>isRawCapture(a,{method:"tools/call"}))
    .map(a=>parsed(a.content)).filter(c=>c.endpoint===endpoint&&nonblank(c.request.params?.name))
    .map(c=>c.request.params.name))],
  tool_coverage_trace_references:toolRows.filter(t=>isRawCapture(refs.get(t.trace_ref))).length,
  endpoint_auth_inferred_tools:toolRows.filter(t=>t.status==="BLOCKED_AUTH"&&t.blocking_scope==="ENDPOINT").length,
  unique_endpoint_auth_traces:new Set(toolRows.filter(t=>t.status==="BLOCKED_AUTH"&&t.blocking_scope==="ENDPOINT").map(t=>t.trace_ref)).size,
  individually_called_tool_names:new Set([...refs.values()].filter(a=>isRawCapture(a,{method:"tools/call"})).map(a=>parsed(a.content)?.request?.params?.name).filter(Boolean)).size,
  server_attested_traces:attested.length,self_reported_raw_traces:selfReported.length,
  research_metrics,
  raw_agent_tasks:rawTaskCount,known_facts:FACT_NAMES.filter(x=>factValue(x,data,refs,()=>{}).known).length,
  unknown_facts:FACT_NAMES.filter(x=>!factValue(x,data,refs,()=>{}).known)};
 // Ready for HUMAN REVIEW does not mean independently certified, contact-approved or
 // source-to-deployment attested. OAuth and STDIO clients may only have self-reported
 // raw traces, whose provenance requires manual confirmation.
 const readiness=errors.length===0 && verdicts.PASS+verdicts.FAIL>0 &&
   rawTaskCount>0?"READY_FOR_REVIEW":errors.length?"INVALID":"NEEDS_EVIDENCE";
 if(selfReported.length)issue("evidence_artifacts","self_reported_raw_not_attested",
  "Client-supplied raw frames are reproducible but not independently attested; reviewer must check raw transcripts","warning");
 if(binding.verified!==true)issue("source_binding","deployment_not_attested",
  "Assessment can be privately submitted but must not assert exact pinned source is live deployment","warning");
 return {valid:errors.length===0,errors,warnings,metrics,readiness,attested_capture_ids:attested,protocol:EVIDENCE_PROTOCOL};
}
export function mcpEvaluationLifecycle(){
 // Host actions are instructions, not server-side shell commands. The ARE
 // intake service must never install, authenticate or uninstall a provider.
 return {
  lifecycle_version:"are.mcp-evaluation-lifecycle.v1",
  phases:["READ_TASK","DISCOVER","SETUP","AUTH","SMOKE_TEST","EVALUATE","VALIDATE","SUBMIT","CONFIRM_RECEIPT","CLEANUP"],
  discover:"Read the official publisher's installation, transport and authentication instructions, the pinned repository revision, and the screened endpoint. Check whether the MCP is ALREADY installed in this Agent host before making any change. Preserve baseline settings and do not equate an anonymous tools/list with host readiness.",
  setup:{
   action:"Install or connect the TARGET MCP in the Agent host when needed, not merely write installation instructions.",
   remote:"For remote HTTPS MCP, register its verified endpoint using the Agent host's native MCP manager and verify initialize plus tools/list. Prefer the host's native transport and OAuth handler; do not build a custom local callback/proxy if native OAuth works.",
   stdio:"For STDIO, follow inspected official install/run instructions in a dedicated isolated workspace using version-pinned trusted packages/commands; verify the local server launches and handles tools/list. No curl-to-shell, global package overwrite, shared configuration replacement, new Git worktree or unreviewed executable. Never install privileged or destructive dependencies without specific user authorization.",
   baseline:"Before modifications record a private setup_manifest with host name, original installed/configured state, owned path(s), exact new server config entry, package names/versions, install commands, ownership and preexisting shared dependencies. Treat installed=true from a prior user as PROTECTED_PREEXISTING, not owned by this task.",
   environment:"If the host lacks supported MCP connection/install capability, permission, space or trusted instructions, use a safe alternate authorized Agent host if available; otherwise record HOST_UNSUPPORTED or SETUP_FAILED as an ENVIRONMENT blocker, keep the remaining tests and submit an honest PARTIAL report. Never blame the vendor for host setup failure."
  },
  authorization:"If protected tools require OAuth, record are_request_authorization then trigger native Agent-host connect/reconnect and let the user decide on the official provider consent page. GRANTED in ARE does not mean provider login succeeded. Use existing securely configured API keys only; never paste secrets into ARE, chat, evidence or setup_manifest.",
  smoke_test:"After setup or reconnect, check native initialize, exhaustive tools/list (follow cursors), and at least one explicitly authorized safe real tools/call with original wire request/response and result readback. Prove OAuth via a real authorized tool call. No fabricated PASS based on installation, a configuration file, an HTTP 200 or OAuth GRANTED.",
  evaluate:"Run authorized safe tool scenarios and at least one real Agent task with an independent Oracle. For time-series outcomes verify the full expected window, record count and missing timestamps, and never use the same incomplete upstream as an independent oracle. Track all discovered tools and the V5.4 product criteria, preserve native captures with SHA-256 and checkpoint while in progress. Distinguish vendor defects from setup, auth, host and environmental blockers.",
  submit:"Call are_validate_assessment and repair genuine validation failures; submit exactly once via are_submit_assessment. This step may record an honestly PARTIAL report, which is NOT a completed test.",
  cleanup:{
   permission:"The task owner permits the Agent to remove ONLY MCP installs and connection entries newly created exclusively for this evaluation, using the recorded setup_manifest, after a completed private submission. This is NOT authority to delete any preexisting installation, user/shared config, packages, worktrees, source files, evidence or other agents' sessions.",
   eligibility:"Require the successful ARE Neon submission response with submission_id, task_token_closed=true AND test_completion.status=COMPLETE. If response was lost, obtain independent confirmation from the task's authenticated tester dashboard before cleanup; an HTTP timeout or attempted submission alone is insufficient.",
   actions:"After verifying baseline against the setup_manifest and absence of other users/sessions, disconnect only this task-created remote MCP server entry OR uninstall its task-owned isolated STDIO package/workspace using its documented reversible uninstaller. Never delete a shared/global dependency or alter a preexisting MCP. Keep all report, raw traces, Oracle, setup_manifest, submission receipt and task artifacts in the approved durable evidence store (NAS when mounted). Clean local secrets using host-supported credential management only when task-exclusive; do not revoke a shared provider token or account.",
   not_eligible:"On PARTIAL, failed/unconfirmed submission, missing setup_manifest, changed/shared files, uncertain ownership, active users or inability to verify safe deletion: do NOT remove anything automatically; report CLEANUP_SKIPPED with the exact reason and minimally scoped manual steps. Never use force removal, recursive broad deletion, git clean or branch removal.",
   receipt:"Report cleanup as REMOVED_TASK_OWNED, NOT_NEEDED_PREEXISTING, or CLEANUP_SKIPPED; list affected paths/config keys without printing secrets. Cleanup cannot change an already submitted ARE verdict or silently erase evidence."
  }
 };
}

export function cleanupEligibility(submission){
 const hasReceipt=typeof submission?.submission_id==="string"&&
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(submission.submission_id)&&
  submission?.task_token_closed===true;
 const completed=submission?.test_completion?.status==="COMPLETE";
 return {
  permitted:hasReceipt&&completed,
  reason:!hasReceipt?"SUBMISSION_NOT_CONFIRMED":
   !completed?"PARTIAL_OR_UNFINISHED_TEST":"NEON_SUBMISSION_CONFIRMED_COMPLETE",
  scope:"ONLY_TASK_OWNED_MCP_INSTALL_OR_CONNECTION_WITH_VERIFIED_BASELINE",
  requires_setup_manifest:true,retain_evidence:true,
  guide:mcpEvaluationLifecycle().cleanup
 };
}

export function v54EvidenceGuide(){
 const request={jsonrpc:"2.0",id:1,method:"tools/call",params:{name:"read_info",arguments:{}}};
 const response={jsonrpc:"2.0",id:1,result:{content:[{type:"text",text:JSON.stringify({count:2})}]}};
 const traceContent=JSON.stringify({protocol:RAW_OBSERVATION_PROTOCOL,observed_at:"2026-11-20T18:30:00Z",
   endpoint:"https://EXAMPLE.COM/mcp",transport:"http",request,response,
   wire_request:JSON.stringify(request),wire_response:JSON.stringify(response)});
 const oracleContent=JSON.stringify({method_description:"Compare a known independent reference fixture against the observed count",
   source:"https://independent.example.test/fixture/count",trace_ref:"raw-t1",
   lineage:{evaluated_upstream:"https://provider.example.test/source",
     oracle_upstream:"https://independent.example.test/fixture/count",relation:"INDEPENDENT"},
   coverage:{kind:"POINT",completeness:"NOT_APPLICABLE",
     reason:"This scalar count is a single-point observation, not a window or collection"},
   actual_pointer:"/result/content/0/text#/count",expected:2,actual:2,
   comparison:{operator:"eq",passed:true}});
 const evidenceHash=content=>createHash("sha256").update(content).digest("hex");
 const snapshotContent=JSON.stringify({source_url:"https://independent.example.test/fixture/count",
   captured_at:"2026-11-30T06:15:00Z",
   expected_timestamps:["2026-11-30T00:00:00Z","2026-11-30T03:00:00Z"]});
 const guideSummaryContent=JSON.stringify({docs_url:"https://docs.example.test/agent-guide",
   tool_index:["read_info"],
   workflow_steps:["Connect to the official MCP endpoint","Call read_info and inspect the returned value"],
   error_recovery:["If the tool rejects an argument, inspect schema and retry with the documented format"],
   read_only_tools:["read_info"],document_ref:"vendor-raw-guide"});
 const guideRawContent=JSON.stringify({protocol:"http.document-observation.v1",
   url:"https://docs.example.test/agent-guide",http_status:200,
   observed_at:"2026-12-01T00:00:00Z",
   body:"Example only: vendor docs list read_info, connection steps, and error recovery. Replace with the complete original provider documentation text."});
 return {protocol:EVIDENCE_PROTOCOL,report_schema:"are.assessment.result.v3",
   evaluation_lifecycle:mcpEvaluationLifecycle(),
   statuses:[...status],tool_statuses:[...toolStatus],applicability_facts:FACT_NAMES,
   default_finding_status:"NOT_TESTED",
   task_scope:"Task Token is supplied only to the ARE MCP, never to the evaluated project.",
   facts:"test_metadata.applicability_facts: {fact:{value:boolean|integer,evidence_ref:attached_raw_trace_id}}. Unknown applicability MUST use UNKNOWN/NOT_TESTED, never automatic N/A.",
   evidence_basis:"Every criterion includes claim_class, source_ids, provenance scope and verdict_policy. MCP protocol MUST claims are separate from ARE quality. CALIBRATION_HYPOTHESIS items are MEASURE_ONLY and cannot produce PASS/FAIL. Equivalent mechanisms that satisfy the measured outcome are allowed.",
   failure_attribution:"For each FAIL supply attribution:{surface:'NATIVE_MCP'|'VERIFIED_VENDOR_SOURCE',failure_mode:'reproducible cause',evidence_ref:'original trace id'}; host adapter-only evidence cannot become a vendor FAIL.",
   research_measurement:"MEASURE_ONLY criteria may carry research_observation:{metric,value,evidence_ref} plus research_samples, with original traces and machine-recomputed values; they stay UNKNOWN/NOT_TESTED or NOT_APPLICABLE and cannot score PASS/FAIL.",
   required_scenarios:"When rule.required_scenarios is present, every PASS sample must declare one matching scenario tag and all required tags must be covered; partial failure-mode coverage must not be called PASS.",
   authorization:"When a target requires OAuth/API key, record it via are_request_authorization with observed auth_scheme. There is NO ARE approval step. For OAuth immediately initiate host-native MCP connect/reconnect to open the provider's official consent page; only there does the user approve, decline or cancel. GRANTED records that the handoff is ready, NOT user consent, login success or tool success. For API keys use only secure preconfigured host credentials. Collect native authorized traces; report genuinely blocked tools. Silently skipping the challenge is rejected.",
   auth_blocking:"For each BLOCKED_AUTH tool include blocking_scope:ENDPOINT or TOOL. TOOL requires a native auth failure when that exact tool was called. ENDPOINT may cite a single genuine gateway-wide credential rejection but does NOT count as separate individual tool tests; all such tools remain unexecuted.",
   duration:"test_metadata.duration:{kind:MEASURED,source:AGENT_HOST_TIMER|USER_INTERFACE_TIMER|EXTERNAL_TIMER,active_minutes:int,evidence_ref:duration_artifact_id} or {kind:UNMEASURED,source:UNKNOWN,active_minutes:null} with minutes_used=0. A duration artifact JSON must contain matching source, active_minutes, instrument and recorded_at. Host/agent-supplied timing is not automatically independently attested. Never use task age or budget as measured active work.",
   completion:"test_completion.status is machine-derived PARTIAL or COMPLETE, not authored by the Agent. PARTIAL reports may be submitted privately but cannot become VERIFIED as a complete assessment. READY_FOR_REVIEW is solely a private evidence handoff, not completion.",
   findings:"For PASS/FAIL, supply exact pass_if.metric and observation.value plus raw trace samples. MCP-L1-V4 is recomputed from complete, unique, schema-valid tools/list pages (including nextCursor). Other boolean metrics require samples [{trace_ref,criterion_id,case_label,expected_source,assertions:[{pointer,operator,expected}]}] where pointer extracts an actual response field and computed all-assertion truth equals observation.value. Numeric metrics use samples [{trace_ref,criterion_id,case_label,expected_source,numeric_pointer,tokenizer_id}] with observed.value equal to maximum raw extracted number; output-token count must point to an actual token_count/output_tokens/tokens field, never a generic total. For N/A supply reason + known false applies_when fact with trace. Each sample must be distinct; expected_source must be separately defensible in review.",
   trace:{id:"raw-t1",kind:"trace",sha256:evidenceHash(traceContent),
     provenance:"Illustrative host-native MCP frames; no real external attestation",
     content:traceContent},
   oracle:{id:"oracle-1",kind:"oracle",oracle_method:"known_fixture",sha256:evidenceHash(oracleContent),
     provenance:"Illustrative independent fixture; replace with a real, pinned reference",
     content:oracleContent},
   oracle_field_schema:{
     lineage:{evaluated_upstream:"Actual source behind the evaluated tool",oracle_upstream:"Distinct independently verified fixture or source",relation:"INDEPENDENT"},
     point:{kind:"POINT",completeness:"NOT_APPLICABLE",reason:"Explain why no interval/list coverage applies (12-500 chars)"},
     collection:{kind:"COLLECTION",expected_rows:2,observed_rows:2,completeness:"COMPLETE"},
     window:{kind:"WINDOW",expected_rows:2,observed_rows:2,completeness:"COMPLETE",
       window_start:"2026-11-30T00:00:00Z",window_end:"2026-11-30T06:00:00Z",
       step_seconds:10800,observed_timestamps:["2026-11-30T00:00:00Z","2026-11-30T03:00:00Z"],
       source_snapshot_ref:"oracle-source-window"},
     oracle_snapshot:{id:"oracle-source-window",kind:"oracle_snapshot",
       content:snapshotContent,sha256:evidenceHash(snapshotContent),
       provenance:"Illustrative independent reference; replace with real evidence"}
   },
   oracle_error_guidance:"Validation returns field-level oracle_* issue codes alongside oracle_not_reproducible. Fix the first specific issue, do not brute-force arbitrary JSON field names. A syntactically valid oracle is not independent truth or an ARE certification.",
   provider_guide_schema:{
     summary_artifact:{id:"vendor-guide-summary",kind:"source_binding",
       content:guideSummaryContent,sha256:evidenceHash(guideSummaryContent),
       provenance:"Structured extraction from original vendor documentation (requires review)"},
     raw_artifact:{id:"vendor-raw-guide",kind:"documentation",
       content:guideRawContent,sha256:evidenceHash(guideRawContent),
       provenance:"Original captured HTTPS vendor documentation, no credential or private text"},
     instructions:"Set MCP-L4-R4.documentation_ref to the summary id, never the raw documentation or tools/call trace. Provide sha256 of exact UTF-8 content for both artifacts; a documentation artifact is allowed but is insufficient alone to PASS R4. When supplied, document_ref must match the raw source URL and native observation format. Full R4 PASS also needs criterion samples and measured assertions."
   },
   read_capability_without_annotations:"If tools/list omits readOnlyHint, do not assert has_read_tools=false or invent hints. For a documented read operation, set applicability_facts.has_read_tools={value:true,evidence_ref:'raw-tools-list',read_trace_ref:'raw-read-call',documentation_ref:'vendor-guide-summary'}. Provide a real successful native read call, a provider guide listing the exact tool in read_only_tools and tool_index, link a matching original provider documentation artifact with the named tool in the captured body, and retain the original tools/list. This establishes a reviewable read-capability claim, not proof that unrelated tools have no side effects.",
   incomplete_agent_task:{goal:"Document the genuine multi-tool attempt while independent verification remains pending",
     trace_ref:"agent-task-evidence",status:"NOT_TESTED",authorized:true,agent:"Agent host and version",
     oracle_verified:false,reason:"Independent final-result Oracle is not yet established"},
   task:{goal:"Safely retrieve and verify one real result",status:"PASS",authorized:true,agent:"Agent name and version",
     trace_ref:"agent-task-evidence",oracle_ref:"oracle-1",oracle_verified:true},
   agent_task_artifact:"agent_task artifact content JSON must contain steps:[{trace_ref:'raw-t1'}] pointing to raw tool call evidence",
   source_binding:"Set verified=false and record the provider's published endpoint/source association plus uncertainty. Do not claim verified=true from README, STDIO forwarding, or self-asserted signatures; only a separate trusted deployment-verifier can establish it.",
   accepted_oracle_methods:["external_source","known_fixture","state_readback","independent_calculation"],
   ingress_gate:"V5.4 requires exact native ingress scope: public remote, OAuth remote and local STDIO MUST be evaluated as separate assigned endpoints. A trace from another ingress cannot prove a PASS or BLOCKED status here.",
   oracle_completeness_gate:"V5.4: every Oracle declares a distinct upstream source and data coverage. Aggregate/time-window tools require independently justified expected time slots vs observed slots; missing rows, unaligned windows, source shared with the target, or unknown lineage reject tool PASS. Agent assertions are not external attestation.",
   semantic_oracle_gate:"V5.4 breaking change: a tool PASS requires a substantive expected-vs-actual assertion on domain data from a source distinct from the service being evaluated. content/0/type=text, isError=false, HTTP 200 and other envelope values count ONLY as transport smoke. FAIL must have a real MCP error or a substantive wrong-result oracle.",
   blocked_status_gate:"BLOCKED_DESIGN and BLOCKED_ENVIRONMENT must cite a native tools/call to that very tool and an actual MCP error describing a blocker. Successful response + Agent narrative of missing browser/runtime is rejected.",
   decisive_criteria_gate:"MCP-L2-C1 needs valid_input and invalid_type; MCP-L3-S4 needs missing_field and corrected_retry; MCP-L2-I1 requires explicit before/after state-readback, MCP-L2-O2 multi-step Agent goal + substantive oracle, MCP-L4-R4 requires provider guide source_binding documentation_ref with docs_url/tool_index/workflow_steps/error_recovery, optionally a matching raw documentation artifact; all PASS need content-specific raw assertions.",
   cannot_prove:"Raw field assertions can be recomputed, but ARE cannot automatically determine if a chosen case covers every semantic requirement or verify external expected truth. Agent-authored JSON plus SHA-256 is not an independent network trace. ARE-assisted capture can independently attest no-auth read-only observations. OAuth/STDIO and source build provenance require human adjudication.",
   server_captures:"For server-origin trace artifacts, send {id,kind:\"trace\",capture_id} instead of repeating content; the service resolves immutable content/hash/provenance within the assigned task. Client captures require full content and SHA-256. Trace payloads are measured in UTF-8 bytes: single complete native trace up to 1.5 MB, original wire response up to 512 KiB. Prefer capture_id for large server-origin tool inventories so the submitted Agent JSON stays below 1.8 MB.",
   review:"Valid=true means structurally reproducible. READY_FOR_REVIEW is private, not independent certification or authorization for outreach. An Owner must inspect and approve evidence.",
   safety:"Never embed bearer/OAuth token, cookie, credentials, personal data, authorization headers or secrets in artifacts; redact before attaching.",
   external_effect_gate:"Per-native-call distinction: a read-only subcommand with explicit charged_cents=0 (e.g. buy.search, use.discover, use.company-search) is not a completed purchase; stocks.list is inventory-only. A result(job_id) readback may echo an earlier job's charged_cents and requires human billing review as a WARNING, not assumed new charge. A use call with charged_cents>0, close/logout, transaction action, or unknown consequential effect remains blocked without trusted host/user attestation. Tool title, isError=false, OAuth challenge recorded and assessor assertions are NOT payment consent. Preserve raw traces. No Agent-authored workaround is permitted."};
}

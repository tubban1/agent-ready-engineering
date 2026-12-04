// Native evidence pilot. Never synthesizes MCP frames or promotes provisional
// evidence to independently attested truth. All submitted runtime observations
// require human safety/provenance review; no native product certification.
import {createHash} from "node:crypto";
import {NATIVE_PROFILE,TARGET_SCOPE,ADOPTER_CRITERIA} from "./native-catalog.mjs";
export const NATIVE_PROTOCOL="are.native.evidence.pilot.v1";
export const nativeCriteria=NATIVE_PROFILE.criteria;
export const nativeIds=new Set(nativeCriteria.map(c=>c.id));
const record=v=>v&&typeof v==="object"&&!Array.isArray(v);
const str=(v,min=1,max=500)=>typeof v==="string"&&v.trim().length>=min&&v.length<=max;
const parse=s=>{try{return JSON.parse(s)}catch{return undefined}};
const sha=s=>createHash("sha256").update(s).digest("hex");
const validDate=v=>str(v,19,40)&&!Number.isNaN(Date.parse(v));
const stable=v=>Array.isArray(v)?"["+v.map(stable).join(",")+"]":record(v)?"{"+Object.keys(v).sort().map(k=>JSON.stringify(k)+":"+stable(v[k])).join(",")+"}":JSON.stringify(v);
function lookup(root,pointer){
 if(typeof pointer!=="string"||!pointer.startsWith("/")||pointer.length>350)return {found:false};
 let value=root;
 for(const k of pointer.slice(1).split("/")){
  const key=k.replace(/~1/g,"/").replace(/~0/g,"~");
  if(!value||typeof value!=="object"||!Object.hasOwn(value,key))return {found:false};
  value=value[key];
 }
 return {found:value!==undefined,value};
}
const meaningful=p=>typeof p==="string"&&p.startsWith("/")&&!/\/(?:status|statusCode|exitCode|success|ok|type|id|jsonrpc|http_status)$/i.test(p);
export function nativeContract(){
 return {protocol:NATIVE_PROTOCOL,status:"EXPERIMENTAL_NOT_CERTIFIABLE",criteria_version:NATIVE_PROFILE.version,targets:TARGET_SCOPE,
  evidence:{
    native_trace:{protocol:"are.native-observation.v1",fields:["surface","version","transport","operation","scenario","observed_at","request","response"],request:"Original native input bytes, command/arguments or request record as captured; no credentials.",response:{format:"JSON or TEXT",body:"Original native stdout, response body, or serialized native result (not an Agent summary)",exit_code:"Actual process status if applicable",http_status:"Actual HTTP status if applicable"}},
    native_snapshot:{protocol:"are.native-reference.v1",fields:["source","version","captured_at","body"],body:"Original independent reference JSON, including fixture or expected-state records."},
    native_oracle:{protocol:"are.native-oracle.v1",fields:["trace_ref","snapshot_ref","actual_pointer","expected_pointer","comparison","lineage"],comparison:"eq or contains; recomputed from actual and separate expected snapshot, not a supplied verdict.",lineage:"Independent source distinct from evaluated surface; source authenticates only by later review."},
    native_inventory:{protocol:"are.native-inventory.v1",fields:["surface","version","observed_at","source_ref","operations"],operations:"Names and effect declarations from actual provider contract or observed inventory. source_ref points to preserved documentation/source evidence."},
    applicability:"Conditional N/A or decisive finding requires a scope fact tied to a native_snapshot fact pointer, with matching surface and version. Unknown facts are not false.",
    limitations:"GUI screenshots and non-JSON traces may be archived but cannot be mechanically interpreted as a decisive semantic comparison. Research-only resource metrics cannot receive PASS/FAIL. Source-only review cannot assert runtime results."
  },adopter:{count:ADOPTER_CRITERIA.length,workflow:"Separate adopter pilot; offline evaluator and public catalog, not native product scoring."}};
}
export function validateNativeAssessment(data,plan,{assigneeId,organization,repositoryKey,baseValidate}={}){
 const errors=[],warnings=[],issue=(path,code,message)=>errors.push({path,code,message});
 const target=data?.report?.target||{},report=data?.report||{},scope=plan.observation_surface;
 const findings=Array.isArray(report.findings)?report.findings:[],artifacts=Array.isArray(data.evidence_artifacts)?data.evidence_artifacts:[],ops=Array.isArray(data.operation_coverage)?data.operation_coverage:[];
 if(!record(data))return {valid:false,errors:[{code:"invalid_native_package"}],warnings:[],metrics:null};
 if(data.evidence_protocol!==NATIVE_PROTOCOL||report.criteria_version!==NATIVE_PROFILE.version||report.track!=="product")issue("report","native_profile_required","Use the assigned native product pilot, not the MCP evidence package.");
 if(data.repository_key!==repositoryKey||data.cohort_id!=="ARE-MANUAL-20261203"||report.mode!==plan.evaluator_mode||report.assessor?.id!==assigneeId||report.assessor?.organization!==organization)issue("report","manual_task_scope_mismatch","Task identity and evaluator mode must match assignment.");
 for(const k of ["source_revision","observed_version","owner_organization","target_type","transport","observation_surface","task_scope"])
  if(target[k]!==plan[k])issue("report.target."+k,"manual_target_scope_mismatch","Immutable target field.");
 if(stable(target.dimensions)!==stable(plan.dimensions)||target.source_kind!=="MANUAL_TARGET"||target.endpoint!==(plan.runtime_endpoint||""))issue("report.target","manual_target_scope_mismatch","Target dimensions and native scope are immutable.");
 if(!Array.isArray(data.evidence_artifacts)||artifacts.length<1||artifacts.length>256)issue("evidence_artifacts","native_evidence_required","Provide bounded original content-addressed evidence.");
 const refs=new Map(),traces=new Map(),snapshots=new Map(),oracles=new Map();
 for(const [i,a] of artifacts.entries()){
  const p="evidence_artifacts["+i+"]";
  if(!str(a?.id,3,240)||refs.has(a.id)||!str(a.content,20,1000000)||sha(a.content)!==a.sha256||!str(a.provenance,12,500)||a.capture_id!==undefined){issue(p,"invalid_native_artifact","Use unique content-addressed assessor-observed evidence; no server capture claim.");continue}
  refs.set(a.id,a);
  const c=parse(a.content);
  if(a.kind==="native_trace"){
   if(!record(c)||c.protocol!=="are.native-observation.v1"||c.surface!==scope||c.version!==plan.observed_version||c.transport!==plan.transport||!validDate(c.observed_at)||!str(c.operation,1,160)||!str(c.scenario,1,100)||!str(c.request,1,100000)||!record(c.response)||!["JSON","TEXT"].includes(c.response.format)||!str(c.response.body,1,512000)||(c.response.format==="JSON"&&parse(c.response.body)===undefined)||plan.transport==="SOURCE_ONLY"){issue(p,"invalid_native_trace","Preserve original native input/output for the exact authorized version and surface.");continue}
   traces.set(a.id,c);
  }else if(a.kind==="native_snapshot"){
   if(!record(c)||c.protocol!=="are.native-reference.v1"||!str(c.source,8,500)||!str(c.version,1,150)||!validDate(c.captured_at)||typeof c.body!=="string"||parse(c.body)===undefined){issue(p,"invalid_native_snapshot","A reference needs original JSON bytes, source, version and time.");continue}
   snapshots.set(a.id,c);
  }else if(!["native_oracle","native_inventory","documentation","source_binding","duration","agent_task"].includes(a.kind))issue(p,"invalid_native_kind","MCP traces and unsupported evidence kinds are not accepted in native assessment.");
 }
 for(const [id,a] of refs){
  if(a.kind!=="native_oracle")continue;
  const c=parse(a.content),t=traces.get(c?.trace_ref),s=snapshots.get(c?.snapshot_ref);
  const lineage=c?.lineage;
  const actual=t?.response.format==="JSON"?lookup(parse(t.response.body),c?.actual_pointer):{found:false};
  const expected=s?lookup(parse(s.body),c?.expected_pointer):{found:false};
  const p="evidence_artifacts."+id;
  if(c?.protocol!=="are.native-oracle.v1"||!t||!s||!actual.found||!expected.found||!meaningful(c.actual_pointer)||!record(lineage)||lineage.relation!=="INDEPENDENT"||!str(lineage.evaluated_upstream,8,500)||lineage.oracle_upstream!==s.source||lineage.evaluated_upstream===s.source||s.source===scope||s.source.includes(scope)||!["eq","contains"].includes(c.comparison)){
   issue(p,"native_oracle_unproven","Use substantive original values from separate reference bytes and independent lineage; transport status alone is not an oracle.");continue
  }
  const matched=c.comparison==="eq"?stable(actual.value)===stable(expected.value):typeof actual.value==="string"&&typeof expected.value==="string"&&expected.value.length>=8&&actual.value.includes(expected.value);
  oracles.set(id,{trace_ref:c.trace_ref,matched,actual:actual.value,expected:expected.value});
 }
 const facts=data.test_metadata?.applicability_facts||{};
 function applicability(rule){
  if(!rule.applies_when.length)return true;
  const fact=rule.applies_when[0].fact,f=facts[fact],s=snapshots.get(f?.snapshot_ref);
  if(!s||s.version!==plan.observed_version)return null;
  const raw=parse(s.body);
  if(raw?.surface!==scope||raw?.version!==plan.observed_version)return null;
  const v=lookup(raw,"/facts/"+fact);
  return typeof v.value==="boolean"?v.value:null;
 }
 const seen=new Set(),counts={PASS:0,FAIL:0,UNKNOWN:0,NOT_TESTED:0,NOT_APPLICABLE:0,BLOCKED_AUTH:0,NOT_ASSESSED:0};
 const rules=new Map(nativeCriteria.map(c=>[c.id,c]));
 for(const [i,f] of findings.entries()){
  const p="report.findings["+i+"]",rule=rules.get(f?.check_id);
  if(!rule||seen.has(f.check_id)||!Object.hasOwn(counts,f.status)||f.evaluator_mode!==plan.evaluator_mode||f.evidence_class!=="ASSESSOR_DECLARED_PROVENANCE_NOT_EXTERNALLY_ATTESTED"){issue(p,"invalid_native_finding","Each assigned native criterion exactly once, with scoped evaluator provenance.");continue}
  seen.add(f.check_id);counts[f.status]++;
  const app=applicability(rule);
  if(f.status==="NOT_APPLICABLE"&&app!==false)issue(p,"native_na_unproven","N/A needs a versioned scope fact that disproves the registered applicability condition.");
  if(!["PASS","FAIL"].includes(f.status)){if(!str(f.reason,8,500))issue(p,"native_reason_required","Explain unknown, untested, blocked or out-of-scope evidence.");continue}
  if(plan.transport==="SOURCE_ONLY"||rule.verdict_policy==="MEASURE_ONLY"||app!==true){issue(p,"native_verdict_not_scoreable","Source-only, research-only and unknown applicability cannot produce decisive results.");continue}
  const samples=Array.isArray(f.samples)?f.samples:[];
  const distinct=new Set(),scenarios=new Set();let mismatch=false;
  for(const sample of samples){
   const t=traces.get(sample?.trace_ref),o=oracles.get(sample?.oracle_ref);
   if(!t||!o||o.trace_ref!==sample.trace_ref||t.scenario!==sample.scenario||!rule.required_scenarios.includes(sample.scenario)||distinct.has(sample.trace_ref)){issue(p,"native_sample_invalid","Each sample must bind a distinct original observation, registered case and independent oracle.");continue}
   distinct.add(sample.trace_ref);scenarios.add(sample.scenario);if(!o.matched)mismatch=true;
  }
  if(!samples.some(s=>s.trace_ref===f.evidence_ref)||distinct.size<(f.status==="PASS"?rule.minimum_samples:1)||f.status==="PASS"&&rule.required_scenarios.some(s=>!scenarios.has(s))||(f.status==="FAIL")!==mismatch)issue(p,"native_verdict_not_reproduced","Verdict must match recomputed oracle comparisons, required scenarios and minimum distinct samples.");
 }
 if(seen.size!==nativeCriteria.length)issue("report.findings","native_criteria_incomplete","Include all 32 native pilot criteria.");
 if(plan.transport==="SOURCE_ONLY"&&!artifacts.some(a=>["documentation","source_binding"].includes(a.kind)))issue("evidence_artifacts","source_evidence_required","Source-only evaluation needs original source material.");
 if(!Array.isArray(data.operation_coverage)||ops.length>3000)issue("operation_coverage","native_inventory_required","Record native operations separately from MCP tools.");
 const opNames=new Set();
 for(const [i,o] of ops.entries()){
  const p="operation_coverage["+i+"]";
  if(!str(o?.name,1,160)||opNames.has(o.name)||!["PASS","FAIL","UNKNOWN","NOT_TESTED","BLOCKED_AUTH","BLOCKED_DESIGN","BLOCKED_ENVIRONMENT"].includes(o.status)){issue(p,"invalid_native_operation","Each native operation once.");continue}
  opNames.add(o.name);
  if(["PASS","FAIL"].includes(o.status)){
   const t=traces.get(o.trace_ref),v=oracles.get(o.oracle_ref);
   if(!t||t.operation!==o.name||!v||v.trace_ref!==o.trace_ref||v.matched!==(o.status==="PASS"))issue(p,"native_operation_unverified","Operation verdict needs native output and independent comparison.");
  }else if(!str(o.reason,8,500))issue(p,"native_operation_reason_required","Explain untested or blocked operation.");
 }
 if(ops.length){
  const a=refs.get(data.test_metadata?.inventory_ref),inv=a?.kind==="native_inventory"?parse(a.content):null;
  const source=refs.get(inv?.source_ref);
  if(inv?.protocol!=="are.native-inventory.v1"||inv.surface!==scope||inv.version!==plan.observed_version||!validDate(inv.observed_at)||!["documentation","source_binding"].includes(source?.kind)||!Array.isArray(inv.operations)||inv.operations.length!==ops.length||new Set(inv.operations.map(o=>o.name)).size!==ops.length||inv.operations.some(o=>!opNames.has(o.name)))issue("operation_coverage","native_inventory_mismatch","Operation coverage must match a version-pinned inventory linked to the original contract.");
 }
 if(!data.source_binding||data.source_binding.verified!==false||!str(data.source_binding.reason,12,500))issue("source_binding","native_binding_unattested","No automatic source/deployment attestation.");
 if(!Array.isArray(data.agent_tasks)||data.agent_tasks.length>20||data.agent_tasks.some(t=>["PASS","FAIL"].includes(t.status)))issue("agent_tasks","native_agent_goals_pending","Until end-to-end native workflow contracts are validated, archive only non-decisive Agent goals.");
 if(!Array.isArray(data.tool_coverage)||data.tool_coverage.length||!Array.isArray(data.effect_observations)||data.effect_observations.length)issue("tool_coverage","mcp_fields_not_allowed","Native evidence cannot use MCP tool coverage or MCP effect receipts.");
 if(!Array.isArray(data.test_blockers)||!Array.isArray(data.recommendations)||!record(data.test_metadata)||data.test_metadata.discovered_tool_count!==0||!Number.isInteger(data.test_metadata.minutes_used)||data.test_metadata.minutes_used<0||data.test_metadata.minutes_used>1440)issue("test_metadata","invalid_native_metadata","Native operation count is separate; record actual duration or unknown.");
 const d=data.test_metadata?.duration;
 if(d?.kind!=="UNMEASURED"||d.source!=="UNKNOWN"||d.active_minutes!==null||data.test_metadata.minutes_used!==0)issue("test_metadata.duration","native_timer_pending","Native pilot does not yet attest active duration; mark unmeasured, not guessed.");
 try{baseValidate?.(data,assigneeId)}catch(e){issue("$","base_schema_"+(e.code||"invalid"),"Invalid base assessment schema.")}
 // Even read-only native traces require review until the declared operation
 // effects and actual host authorization can be independently authenticated.
 const incidents=[...traces.keys()].map(trace_ref=>({trace_ref,classification:"NATIVE_EFFECT_UNATTESTED",host_authorization_attested:false}));
 const safety={status:incidents.length?"SAFETY_HOLD":"NORMAL_REVIEW",required:incidents.length>0,incidents,authorization_verified:false,public_release_authorized:false};
 const completion={status:"PARTIAL",reasons:["NATIVE_PILOT_REQUIRES_INDEPENDENT_REVIEW"],tools_executed:0,total_tools:0,operations_observed:traces.size,operations_declared:ops.length,active_minutes:null};
 const workflow={execution:"PARTIAL",evidence:errors.length?"INVALID":"VALID",review:safety.status,publication:"NOT_AUTHORIZED"};
 const metrics={criteria:counts,tools:{PASS:0,FAIL:0,UNKNOWN:0,NOT_TESTED:0,NOT_APPLICABLE:0},discovered_tools:0,blocked:0,agent_tasks:data.agent_tasks?.length||0,verified_agent_tasks:0,operations:ops.length,native_traces:traces.size,completion,workflow,semantic:{profile:NATIVE_PROFILE.version,external_effect_review:safety}};
 warnings.push({code:"native_pilot_not_certified",message:"Native scenario findings are provisional and assessor-reported. Independent relevance, source truth and authorization require human review. No general readiness grade."});
 const summary="ARE native product pilot: "+counts.PASS+" provisional PASS, "+counts.FAIL+" provisional FAIL, "+counts.UNKNOWN+" UNKNOWN, "+counts.NOT_TESTED+" NOT_TESTED; private and not independently attested.";
 const report_preview=["# "+summary,"Target: "+plan.display_name+" ("+plan.target_type+")","Scope: "+plan.task_scope,"Dimensions: "+plan.dimensions.join(", "),"| Criterion | Verdict |","|---|---|",...findings.map(f=>"| "+f.check_id+" | "+f.status+" |"),"Execution PARTIAL; no certification."].join("\n");
 return {valid:!errors.length,errors,warnings,metrics,completion,readiness:"NEEDS_EVIDENCE",safety_review:safety,evidence_protocol:NATIVE_PROTOCOL,normalized_summary:summary,report_preview,package_sha256:sha(stable(data)),private:true,public_release_authorized:false,provenance:"ASSESSOR_DECLARED_REQUIRES_HUMAN_INSPECTION"};
}

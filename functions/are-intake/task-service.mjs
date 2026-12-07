import {randomBytes,createHash} from "node:crypto";
import {nativeCriteria,nativeContract,NATIVE_PROTOCOL} from "./native-assessment.mjs";
import {preflightAssessment,renderStructuredReport,tally} from "./evidence-validation.mjs";
import {EVIDENCE_PROTOCOL,v55EvidenceGuide,mcpEvaluationLifecycle,cleanupEligibility} from "./evaluation-contract-v55.mjs";
import {CAPTURE_READ_SQL,captureReadOnly,validCaptureId} from "./capture-v5.mjs";
import {AUTH_REQUEST_SQL,AUTH_STATUS_SQL,authRequired,authorizationRequestData} from "./authorization-service.mjs";
import {HANDOFF_START_SQL,HANDOFF_FINISH_SQL,HANDOFF_STATUS_SQL,
 handoffStartData,handoffFinishData,handoffBlockingError} from "./provider-handoff-service.mjs";

const cohort="ARE100-VALUE-20261115";
const repository=/^[a-zA-Z0-9_.-]+\/[a-zA-Z0-9_.-]+$/;
const tokenPattern=/^aret_[a-zA-Z0-9_-]{43}$/;
const taskIdPattern=/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const sha=x=>createHash("sha256").update(x).digest("hex");
function error(code){const e=new Error(code);e.code=code;throw e;}
async function jsonBody(req){
 const raw=await req.text();
 if(Buffer.byteLength(raw)>1800000)error("payload_too_large");
 try{return JSON.parse(raw)}catch{error("malformed_json")}
}
const txt=(x,max=160)=>typeof x==="string"&&x.trim().length>0&&x.length<=max;

export const TASK_READ_SQL=`SELECT COALESCE((SELECT row_to_json(a) FROM (
 SELECT t.id,t.cohort_id,t.repository_key,t.title,t.instructions,t.assignee_id,t.assessor_organization,
 t.created_at,t.expires_at,t.plan_snapshot,p.runtime_endpoint AS screened_endpoint,p.auth_mode AS screened_auth_mode,
 p.decision AS screening_decision,p.updated_at AS screened_at
 FROM are_eval.private_assessment_tasks t
 LEFT JOIN are_eval.private_project_pool p ON p.cohort_id=t.cohort_id AND p.repository_key=t.repository_key
 WHERE t.token_sha256=$1 AND t.expires_at>now() AND t.revoked_at IS NULL AND t.plan_snapshot->>'version'='are.test-plan.v3') a),'null'::json)::text`;

export const TASK_SUBMIT_SQL=`WITH permitted AS (
 SELECT t.id FROM are_eval.private_assessment_tasks t
 WHERE t.token_sha256=$1 AND t.revoked_at IS NULL AND t.expires_at>now()
 AND t.cohort_id=$3 AND t.repository_key=$4 AND t.assignee_id=$5
 AND t.assessor_organization=$6 AND t.plan_snapshot->>'version'='are.test-plan.v3'
 AND NOT EXISTS (SELECT 1 FROM are_eval.private_task_submissions previous WHERE previous.task_id=t.id)
 FOR UPDATE OF t
),
reserved AS (
 INSERT INTO are_eval.private_task_finalizations (task_id,submission_sha256)
 SELECT p.id,$2 FROM permitted p
 ON CONFLICT (task_id) DO NOTHING RETURNING task_id
),
created AS (
 INSERT INTO are_eval.private_evaluation_runs
 (submission_sha256,cohort_id,repository_key,assessor_id,assessor_organization,
 source_revision,observed_version,endpoint,state,report,agent_tasks,recommendations,
 contact_route,source_binding,summary,decisive_count,verified_task_count)
 SELECT $2,$3,$4,$5,$6,$7,$8,$9,$10,$11::jsonb,$12::jsonb,$13::jsonb,
 $14::jsonb,$15::jsonb,$16,$17::integer,$18::integer
 FROM reserved p JOIN are_eval.private_evaluation_target_catalog c
 ON c.cohort_id=$3 AND c.target_key=$4
 ON CONFLICT(submission_sha256) DO NOTHING
 RETURNING id,submission_sha256,repository_key,state,created_at
),
linked AS (
 INSERT INTO are_eval.private_task_submissions(task_id,run_id)
 SELECT p.task_id,c.id FROM reserved p CROSS JOIN created c
 ON CONFLICT DO NOTHING RETURNING task_id,run_id
),
closed AS (
 UPDATE are_eval.private_assessment_tasks t SET revoked_at=now(),
 plan_snapshot=jsonb_set(t.plan_snapshot,'{final_submission}',to_jsonb('CLOSED'::text),true)
 FROM linked l WHERE t.id=l.task_id RETURNING t.id
)
SELECT COALESCE((SELECT row_to_json(c) FROM created c
 JOIN linked l ON l.run_id=c.id JOIN closed done ON done.id=l.task_id),'null'::json)::text`;

export const TASK_RECEIPT_SQL=`SELECT COALESCE((SELECT row_to_json(r) FROM (
 SELECT s.run_id AS id,p.repository_key,r.state,r.submission_sha256,r.source_revision,r.created_at,
   r.decisive_count,r.verified_task_count,r.report,r.agent_tasks,r.source_binding
 FROM are_eval.private_assessment_tasks p
 JOIN are_eval.private_task_submissions s ON s.task_id=p.id
 JOIN are_eval.private_evaluation_runs r ON r.id=s.run_id
 WHERE p.token_sha256=$1 AND p.revoked_at IS NULL AND p.expires_at>now()
   AND p.plan_snapshot->>'version'='are.test-plan.v3' AND ($2::uuid IS NULL OR s.run_id=$2::uuid)
 ORDER BY s.created_at DESC LIMIT 1) r),'null'::json)::text`;

export function tokenHash(token){
 if(!tokenPattern.test(token||""))error("invalid_task_token");
 return sha(token);
}
export async function taskAgentAction(path,req,sql,{validateSubmission,githubVerify,criteria}){
 const auth=req.headers.get("authorization")||"";
 const raw=auth.startsWith("Bearer ") ? auth.slice(7) : "";
 let digest;
 try{digest=tokenHash(raw)}catch{return {status:401,data:{error:"task_token_required"}};}
 const assignment=await sql(TASK_READ_SQL,[digest]);
 if(!assignment)return {status:403,data:{error:"task_revoked_expired_or_unknown"}};
 const task={id:assignment.id,cohort_id:assignment.cohort_id,repository_key:assignment.repository_key,
   title:assignment.title,instructions:assignment.instructions,assignee_id:assignment.assignee_id,
   assessor_organization:assignment.assessor_organization,created_at:assignment.created_at,expires_at:assignment.expires_at,plan:assignment.plan_snapshot,
   endpoint:{url:assignment.plan_snapshot?.runtime_endpoint||assignment.screened_endpoint||"",status:"SCREENED_NOT_INDEPENDENTLY_ATTESTED",screened_at:assignment.screened_at||null},
   source_kind:assignment.plan_snapshot?.source_kind||"GITHUB_REPOSITORY",
   official_source_url:assignment.plan_snapshot?.official_source_url||null,
   auth_mode:assignment.plan_snapshot?.auth_mode||assignment.screened_auth_mode||"UNKNOWN"};
 const manual=task.source_kind==="MANUAL_TARGET"?task.plan:null;
 const mode=manual?.evaluator_mode||"ARE_INDEPENDENT";
 const native=manual?.profile==="NATIVE_PILOT";
 const assignedCriteria=native?nativeCriteria:criteria;
 const criteriaVersion=native?manual.criteria_version:"are.criteria.v5.4";
 const evidenceProtocol=native?NATIVE_PROTOCOL:EVIDENCE_PROTOCOL;
 if(manual){task.target_type=manual.target_type;task.transport=manual.transport;task.observation_surface=manual.observation_surface;task.endpoint.status=manual.runtime_endpoint?"ASSESSOR_DECLARED":"NOT_REQUIRED";}
 if(path==="/v3/task/read"&&req.method==="POST")return {status:200,data:{ok:true,task,criteria_version:criteriaVersion,
   assessment_mode:mode,track:"product",task_token_echoed:false,
   workflow:["are_get_task","are_get_criteria","are_request_authorization_if_needed","are_record_provider_handoff_START_FINISH_if_needed","are_checkpoint","are_validate_assessment","are_submit_assessment"],
   constraints:["Only authorized non-destructive operations","Record UNKNOWN/NOT_TESTED rather than fabricate results",
      "No public release of a third-party independent report without owner approval"],
   evidence_schema:"are.assessment.result.v3",evidence_protocol:evidenceProtocol,
   evaluation_lifecycle:native?{phases:["READ_TASK","INSPECT_SCOPE","COLLECT_NATIVE_EVIDENCE","VALIDATE","SUBMIT"],note:"No MCP setup or fake MCP frames. Host authorization is separate from evaluation registration."}:mcpEvaluationLifecycle(),
   evidence_contract_tool:"are_get_evidence_contract",capture_tool:manual?null:"are_capture_readonly",private:true,
   retest_guidance:task.plan?.retest_of?{previous:task.plan.retest_of,instruction:"Preserve the previous receipt and original evidence as historical context. Reattach original redacted artifacts with their hashes and provenance when relevant; capture_id is task-scoped and cannot be reused. Collect fresh native observations and independent oracles for the current revision, ingress and authorization. Do not inherit verdicts automatically."}:null,
   authorization_request_tool:"are_request_authorization",
   authorization_status_tool:"are_get_authorization_status",
   test_plan:manual?{risk_level:"UNKNOWN",estimated_minutes:null,phases:native?["INSPECT_SCOPE","COLLECT_NATIVE_EVIDENCE","VALIDATE","SUBMIT"]:["DISCOVERY","AUTH","TOOLS","REPRODUCE","REPORT"],stop_rules:["No unapproved external effects or credential exposure","Do not infer readiness outside the authorized task scope"]}:(await import("./pipeline-service.mjs")).estimatePlan(Number(task.plan?.declared_tool_count||0),task.plan?.auth_mode||"UNKNOWN",task.plan?.risk_level||"LOW"),
   required_additional_fields:[...(native?["operation_coverage"]:[]),"tool_coverage","test_blockers","test_metadata","evidence_artifacts","source_binding","agent_tasks"],
   submission_guidance:native?"Use native operation inventory, raw native traces and independent source snapshots. Scope each finding to the assigned version, task and dimensions. No MCP traces, tool count or invented endpoint. Native pilot remains private and provisional.":"Follow evaluation_lifecycle in order: DISCOVER, task-owned SETUP/CONNECT if needed, provider AUTH, native SMOKE_TEST, evidence-backed EVALUATE, VALIDATE, SUBMIT, confirm Neon receipt, then scoped CLEANUP only if COMPLETE. Record baseline/setup_manifest before changing host MCP config, install only isolated trusted dependencies, never modify preexisting MCP connections.  use are_capture_readonly for anonymous public tools/list and approved safe read-only tools even when screening auth_mode is UNKNOWN/OAUTH/API_KEY; never send provider credentials. A provider 401/403 or API_KEY_REQUIRED triggers an official provider login/account/API-key page or OAuth consent in host browser; if unavailable show verified official link. Record are_record_provider_handoff START/FINISH with actual host/user outcome before submitting PARTIAL, not merely BLOCKED_AUTH. Legacy GRANTED is only auth challenge recorded, never provider consent. For large capture receipts use capture_id without pasting the original trace. Each PASS or N/A must match official applies_when + pass_if, and traces must preserve raw MCP request/response. Do not invent the source binding. Validate, then submit privately; only human reviewer may approve contact or publication.",
   evidence_package_template:{
     evidence_protocol:evidenceProtocol,cohort_id:task.cohort_id,repository_key:task.repository_key,summary:"",
     recommendations:[],agent_tasks:[],evidence_artifacts:[],effect_observations:[],
     tool_coverage:[],test_blockers:[],...(native?{operation_coverage:[]}:{}),
     test_metadata:{discovered_tool_count:0,minutes_used:0,auth_mode:task.auth_mode,
       duration:{kind:"UNMEASURED",source:"UNKNOWN",active_minutes:null},applicability_facts:{}},
     source_binding:{verified:false,evidence_ref:"",reason:"Not yet verified by independent source-to-deployment observations"},
     contact_route:manual?{}:{url:"https://github.com/"+task.repository_key},
     report:{schema:"are.assessment.result.v3",mode,track:"product",
       criteria_version:criteriaVersion,maturity_level:null,certification:false,
       public_release_authorized:false,
       target:{id:task.repository_key,source_revision:manual?.source_revision||"REPLACE_WITH_ACTUAL_40_HEX_GIT_SHA",
          observed_version:manual?.observed_version||"REPLACE_WITH_ACTUALLY_OBSERVED_VERSION",
          owner_organization:manual?.owner_organization||"REPLACE_WITH_SOURCE_PROJECT_ORG",endpoint:task.endpoint.url,
          ...(manual?{source_kind:"MANUAL_TARGET",target_type:manual.target_type,transport:manual.transport,observation_surface:manual.observation_surface,task_scope:manual.task_scope,dimensions:manual.dimensions}:{})},
       assessor:{id:task.assignee_id,organization:task.assessor_organization},
       findings:assignedCriteria.map(c=>({check_id:c.id,status:"NOT_TESTED",reason:"Not yet assessed; replace after testing",
         evaluator_mode:mode,
         evidence_class:"ASSESSOR_DECLARED_PROVENANCE_NOT_EXTERNALLY_ATTESTED"}))}
    }
 }};
 if(path==="/v3/task/auth/request"&&req.method==="POST"){
   const input=authorizationRequestData(await jsonBody(req));
   const state=await sql(AUTH_REQUEST_SQL,[digest,task.id,input.reason,JSON.stringify(input.scopes),input.scheme]);
   if(!state)return {status:409,data:{error:"authorization_request_not_saved"}};
   return {status:200,data:{ok:true,authorization:{auth_scheme:state.auth_scheme,
       challenge_state:"CHALLENGE_RECORDED",requested_scopes:state.requested_scopes,
       requested_at:state.requested_at},
     auth_request_recorded:true,provider_consent_obtained:false,
     workflow_status:"CHALLENGE_RECORDED_NOT_AUTHORIZED",
     next_action:input.scheme==="OAUTH"?"OPEN_PROVIDER_OAUTH_IN_AGENT_HOST_BROWSER":
       "OPEN_PROVIDER_OFFICIAL_ACCOUNT_OR_API_KEY_PAGE",
     are_approval_required:false,
     instruction:input.scheme==="OAUTH"?
      "Immediately invoke host-native OAuth connect/reconnect to OPEN the provider's official login/consent page. The user decides on that provider page; no ARE approval. Call are_record_provider_handoff START with actual host browser event and verified official doc/link; then FINISH with actual outcome before any formal submission.":
      "Immediately check the provider's OFFICIAL documentation for how a test account / API key can be obtained. If no secure credential is already configured, use your Agent host browser to OPEN the official account/login/API-key page, present it to the user and give them the opportunity to provision a key securely in the host. No ARE approval, never paste credentials into chat, never create accounts/pay without user consent. Call are_record_provider_handoff START then FINISH with real user/host outcome; do not just label BLOCKED_AUTH and submit.",
     privacy:"ARE records the authentication handoff, never grants provider OAuth consent or certifies login.",
     private:true}};
 }
 if(path==="/v3/task/auth/status"&&req.method==="POST"){
   const state=await sql(AUTH_STATUS_SQL,[digest,task.id]);
   return {status:200,data:{ok:true,authorization:state?{auth_scheme:state.auth_scheme,
       challenge_state:state.decision==="GRANTED"?"CHALLENGE_RECORDED":"LEGACY_"+state.decision,
       requested_at:state.requested_at}:null,
     credential_granted_by_provider:false,
     are_approval_required:false,
     workflow_status:"CHALLENGE_RECORDED_NOT_AUTHORIZED",
     guidance:!state?"Register the authentication challenge using are_request_authorization":
      state.auth_scheme==="OAUTH"?
      "Open official provider OAuth page in host browser, then record are_record_provider_handoff START/FINISH with real outcome. User decides at provider.":
      state.auth_scheme==="API_KEY"?
      "Proactively open the provider's official account/login/API key setup page in host browser and offer user safe host credential configuration. Record START/FINISH; API key stays in host and is never sent to ARE.":
      "Do not claim login or testing success without original authenticated native MCP traces.",private:true}};
 }
 if(path==="/v3/task/auth/handoff"&&req.method==="POST"){
  const input=await jsonBody(req);
  if(input?.phase==="START"){
    const {phase,...body}=input;
    const data=handoffStartData(body);
    const recorded=await sql(HANDOFF_START_SQL,[digest,task.id,data.scheme,
      data.provider_url,data.source_url,data.action,data.ref,data.note]);
    if(!recorded)return {status:409,data:{ok:false,error:"auth_challenge_must_be_registered_first"}};
    return {status:200,data:{ok:true,provider_handoff:recorded,
      consent_obtained:false,evidence_level:"AGENT_HOST_REPORTED_NOT_INDEPENDENTLY_ATTESTED",
      instruction:"Keep the official provider login/key setup visible to the user. Do not collect credentials via ARE. After actual user/host outcome, call FINISH. Mere START cannot finalize a BLOCKED_AUTH assessment.",private:true}};
  }
  if(input?.phase==="FINISH"){
    const {phase,...body}=input;
    const data=handoffFinishData(body);
    const recorded=await sql(HANDOFF_FINISH_SQL,[digest,task.id,data.outcome,data.ref,data.note]);
    if(!recorded)return {status:409,data:{ok:false,error:"provider_handoff_not_started_or_already_finished"}};
    return {status:200,data:{ok:true,provider_handoff:recorded,
      evidence_level:"AGENT_HOST_REPORTED_NOT_INDEPENDENTLY_ATTESTED",
      provider_authenticated_inferred:false,
      next_action:data.outcome==="AUTHENTICATED"?
       "Now execute protected native MCP tools and capture successful authenticated traces":
        "Only independently supportable provider/host failures can be reported as partial, marked assessor-reported. User refusal cannot be asserted via Agent text; keep the task/checkpoint open until a trusted host/provider event is available.",
      private:true}};
  }
  error("invalid_provider_handoff_phase");
 }
 if(path==="/v3/task/contract"&&req.method==="POST")
   return {status:200,data:{ok:true,contract:native?nativeContract():v55EvidenceGuide(),
     criteria_machine_contract:native?assignedCriteria:assignedCriteria.map(c=>({id:c.id,applies_when:c.applies_when,
       pass_if:c.pass_if,minimum_samples:c.minimum_samples,obligation:c.obligation})),
     private:true,public_release_authorized:false}};
 if(path==="/v3/task/capture"&&req.method==="POST"){
   if(manual)return {status:403,data:{error:"manual_target_host_observation_only"}};
   const input=await jsonBody(req);
   const capture=await captureReadOnly(input,{assignment,tokenDigest:digest,sql});
   return {status:200,data:{...capture,private:true,public_release_authorized:false}};
 }
 if(path==="/v3/task/criteria"&&req.method==="POST"){
  const input=await jsonBody(req);const offset=input?.offset??0;
  if(!Number.isInteger(offset)||offset<0||offset>assignedCriteria.length||Object.keys(input||{}).some(k=>k!=="offset"))
    error("invalid_criteria_cursor");
  const page=assignedCriteria.slice(offset,offset+8);
  return {status:200,data:{ok:true,criteria_version:criteriaVersion,total:assignedCriteria.length,offset,
     criteria:page,next:offset+page.length<assignedCriteria.length?offset+page.length:null}};
 }
 const runPreflight=async(payload)=>{
   const ids=[...new Set((Array.isArray(payload?.evidence_artifacts)?payload.evidence_artifacts:[])
    .map(a=>a?.capture_id).filter(validCaptureId))].slice(0,100);
   const captureRows=ids.length?(await sql(CAPTURE_READ_SQL,[digest,task.id,ids]))?.rows||[]:[];
   // Server-issued observations can be referenced by receipt ID rather than
   // repeatedly pasting raw tool frames into the Agent's context and HTTP body.
   // A supplied hash/content is NEVER replaced, so a tampered receipt still fails.
   const receipts=new Map(captureRows.map(row=>[row.id,row]));
   const hydrated={...payload,evidence_artifacts:Array.isArray(payload?.evidence_artifacts)?
     payload.evidence_artifacts.map(a=>{
       const receipt=a?.capture_id&&receipts.get(a.capture_id);
       if(!receipt||a?.kind!=="trace")return a;
       return {...a,content:a.content??receipt.content,sha256:a.sha256??receipt.sha256,
         provenance:a.provenance??"ARE server-origin immutable observation"};
     }):payload?.evidence_artifacts};
   const requiresAuth=!native&&authRequired(hydrated,task.auth_mode);
   const authState=requiresAuth?await sql(AUTH_STATUS_SQL,[digest,task.id]):null;
   const handoff=requiresAuth?await sql(HANDOFF_STATUS_SQL,[digest,task.id]):null;
   // Lineage is assigned by the server, not asserted by the assessor.
   if(hydrated.report)hydrated.report={...hydrated.report,retest_of:task.plan?.retest_of??null};
   const result=preflightAssessment(hydrated,{
     taskId:task.id,captures:captureRows,authorization:authState,
     assigneeId:task.assignee_id,organization:task.assessor_organization,
     repositoryKey:task.repository_key,expectedEndpoint:task.endpoint.url,
     sourceKind:task.plan?.source_kind||"GITHUB_REPOSITORY",
     authMode:payload?.test_metadata?.auth_mode==="OAUTH"?"OAUTH":task.auth_mode,
     baseValidate:validateSubmission,manualPlan:manual
   });
   const hasUnfinishedProtectedTools=(result.metrics?.semantic?.native_authorization_denials||0)>0||
     (hydrated.tool_coverage||[]).some(row=>row.status==="BLOCKED_AUTH")||
     (hydrated.agent_tasks||[]).some(row=>row.status==="BLOCKED_AUTH")||
     (hydrated.test_blockers||[]).some(row=>row.cause==="OAUTH");
   if(requiresAuth&&(hasUnfinishedProtectedTools||!((hydrated.tool_coverage||[]).some(x=>x.status==="PASS")))){
     const issue=handoffBlockingError(handoff,hydrated.test_metadata?.auth_mode||task.auth_mode);
     if(issue){
       result.valid=false;
       result.errors.push({path:"provider_auth_handoff",code:issue,
        message:"Authentication is not complete. A self-authored USER_DECLINED reference is not proof of a human choice. Open the actual provider consent/account page (metadata is not a login page); only host/provider failures supported by native evidence can finalize PARTIAL. Keep the task open when waiting for the user. Never send credentials to ARE."});
     }
   }
   if(requiresAuth){
     const observation=result.metrics?.semantic?.provider_access_observation||"UNOBSERVED";
     if(handoff?.outcome==="AUTHENTICATED"&&observation!=="NON_ERROR_RESPONSE_OBSERVED")
       result.warnings.push({path:"provider_auth_handoff",code:"host_authentication_not_confirmed_by_native_access",
        message:"The host-reported authentication outcome is not proof of usable provider access. Preserve the original handoff and observed denial or uncertainty."});
     result.provider_auth_handoff=handoff?{
       status:handoff.outcome,auth_scheme:handoff.auth_scheme,host_action:handoff.host_action,
       provider_url:handoff.provider_url,source_url:handoff.source_url,
       host_action_ref:handoff.host_action_ref,outcome_ref:handoff.outcome_ref,
       started_at:handoff.started_at,finished_at:handoff.finished_at,
       evidence_level:"AGENT_HOST_REPORTED_NOT_INDEPENDENTLY_ATTESTED",
       provider_access_observation:observation,authorization_verified:false}:{status:"NOT_STARTED",
       provider_access_observation:observation,authorization_verified:false};
     if(result.report_preview)result.report_preview+="\n\n**Host-reported handoff:** "+result.provider_auth_handoff.status+
       "; **native access observation:** "+observation+". Neither proves user consent or granted credential scope.";
   }
   if(!result.valid&&result.metrics?.workflow)result.metrics.workflow.evidence="INVALID";
   const observed=Math.max(0,Math.round((Date.now()-new Date(task.created_at).getTime())/60000));
   result.server_elapsed_minutes=Number.isFinite(observed)?observed:null;
   if(Number.isInteger(payload?.test_metadata?.minutes_used)&&Number.isFinite(observed)&&
      payload.test_metadata.minutes_used>observed+10)
     result.warnings.push({path:"test_metadata.minutes_used",code:"elapsed_time_claim_exceeds_server_window",
      message:"Reported test duration exceeds the task's server-observed lifetime; preserve timeline evidence for reviewer"});
   return {result,hydrated};
 };
 if(path==="/v3/task/validate"&&req.method==="POST"){
   const payload=await jsonBody(req);
   const {result}=await runPreflight(payload);
   // No SQL INSERT/UPDATE, no revision slot consumed. Only the task read above is authorized.
   return {status:200,data:{ok:true,...result,
    server_elapsed_minutes:Math.max(0,Math.round((Date.now()-new Date(task.created_at).getTime())/60000)),
    side_effects:false,revisions_consumed:0}};
 }
 if(path==="/v3/task/receipt"&&req.method==="POST"){
  const input=await jsonBody(req),id=input?.submission_id??null;
  if(id!==null&&!taskIdPattern.test(id))error("invalid_submission_id");
  const receipt=await sql(TASK_RECEIPT_SQL,[digest,id]);
  if(!receipt)return {status:404,data:{ok:false,receipt:null,private:true,public_release_authorized:false}};
  const stored={repository_key:task.repository_key,report:receipt.report||{},agent_tasks:receipt.agent_tasks||[],
   tool_coverage:receipt.report?.tool_coverage||[],source_binding:receipt.source_binding||{}};
  const toolRows=stored.tool_coverage;
  const metrics={criteria:tally(stored.report.findings||[]),tools:tally(toolRows),
   completion:stored.report.test_completion||null,semantic:stored.report.integrity_metrics||null,
   discovered_tools:toolRows.length,blocked:toolRows.filter(x=>x.status?.startsWith("BLOCKED")).length,
   agent_tasks:stored.agent_tasks.length,
   verified_agent_tasks:stored.report.mode==="ARE_INDEPENDENT"?stored.agent_tasks.filter(x=>x.authorized&&x.oracle_verified===true&&["PASS","FAIL"].includes(x.status)).length:0};
  const cleanReceipt={...receipt};
  delete cleanReceipt.report;delete cleanReceipt.agent_tasks;delete cleanReceipt.source_binding;
  return {status:200,data:{ok:true,receipt:cleanReceipt,canonical_metrics:metrics,
    canonical_report:renderStructuredReport(stored,metrics),test_completion:stored.report?.test_completion||null,
    safety_review:stored.report?.safety_review||null,workflow:stored.report?.workflow||null,
    private:true,public_release_authorized:false}};

 }
 if(path==="/v3/task/submit"&&req.method==="POST"){
  const input=await jsonBody(req);
  const {result:preflight,hydrated}=await runPreflight(input);
  if(!preflight.valid)return {status:422,data:{ok:false,error:"assessment_preflight_failed",
    issues:preflight.errors,warnings:preflight.warnings,metrics:preflight.metrics,
    hint:"Call are_validate_assessment and finish all possible testing before the ONE final submission. Submission closes this Task Token."}};
  const {validateCoverage}=await import("./pipeline-service.mjs");
  if(!hydrated||!hydrated.test_metadata||!Number.isInteger(hydrated.test_metadata.discovered_tool_count)||
     !Number.isInteger(hydrated.test_metadata.minutes_used)||
     hydrated.test_metadata.minutes_used<0||hydrated.test_metadata.minutes_used>1440)
    error("missing_full_test_metadata");
  const coverage=validateCoverage(hydrated.tool_coverage,hydrated.test_blockers,hydrated.test_metadata.discovered_tool_count);
  if(!manual&&coverage.total===0&&input.report?.target?.endpoint&&!(
    (task.auth_mode==="OAUTH"||input.test_metadata?.auth_mode==="OAUTH")&&
    input.test_blockers?.some(x=>x.cause==="OAUTH")&&
    input.agent_tasks?.some(x=>x.status==="BLOCKED_AUTH")
  ))error("tool_discovery_missing");
  const elapsed=Math.max(0,Math.round((Date.now()-new Date(task.created_at).getTime())/60000));
  const extended={...hydrated,summary:preflight.normalized_summary,report:{...hydrated.report,
    integrity_readiness:preflight.readiness,integrity_metrics:preflight.metrics.semantic,
    safety_review:preflight.safety_review,workflow:preflight.metrics.workflow,
    provider_auth_handoff:preflight.provider_auth_handoff??null,
    retest_of:task.plan?.retest_of??null,
    test_completion:{...preflight.completion,wall_clock_minutes:elapsed},
    evidence_artifacts:hydrated.evidence_artifacts,
    effect_observations:hydrated.effect_observations,
    test_metadata:{...hydrated.test_metadata,server_observed_minutes:elapsed},tool_coverage:hydrated.tool_coverage,
    test_blockers:hydrated.test_blockers,...(native?{operation_coverage:hydrated.operation_coverage}: {})}};
  const assessment=validateSubmission(extended,task.assignee_id);
  if(assessment.repository_key!==task.repository_key||assessment.cohort_id!==task.cohort_id||
      assessment.assessor_organization!==task.assessor_organization)error("task_scope_mismatch");
  const official=task.plan?.source_kind==="OFFICIAL_PROVIDER";
  if(official){
    if(task.cohort_id!=="ARE-OFFICIAL-20261202"||
       task.repository_key!=="official/"+task.plan?.official_slug||
       !/^https:\/\//.test(task.plan?.official_source_url||"")||
       assessment.report?.target?.official_source_url!==task.plan.official_source_url||
       assessment.report?.target?.source_kind!=="OFFICIAL_PROVIDER"||
       assessment.source_revision!=="HOSTED_SOURCE_NOT_ATTESTED"||
       assessment.source_binding?.verified!==false||
       (task.endpoint.url&&assessment.endpoint!==task.endpoint.url))
      return {status:422,data:{error:"official_provider_identity_or_endpoint_mismatch"}};
  }else if(!manual){
    const verified=await githubVerify(assessment.repository_key,assessment.source_revision);
    if(!verified)return {status:422,data:{error:"github_source_revision_unverified"}};
  }
  const taskScopedDigest=sha(task.id+":"+assessment.submission_sha256);
  const submitted=await sql(TASK_SUBMIT_SQL,[digest,taskScopedDigest,assessment.cohort_id,
    assessment.repository_key,assessment.assessor_id,assessment.assessor_organization,
    assessment.source_revision,assessment.observed_version,assessment.endpoint,
    preflight.safety_review?.required?"NEEDS_EVIDENCE":assessment.stage,JSON.stringify(assessment.report),JSON.stringify(assessment.agent_tasks),
    JSON.stringify(assessment.recommendations),JSON.stringify(assessment.contact_route),
    JSON.stringify(assessment.source_binding),assessment.summary,assessment.decisive,assessment.verifiedTasks]);
  if(!submitted)return {status:409,data:{error:"task_already_finalized_or_unavailable",
   hint:"One formal submission per task. After human NEEDS_RETEST review, get a new task for the retest."}};
  return {status:200,data:{ok:true,submission_id:submitted.id,task_id:task.id,
    canonical_metrics:preflight.metrics,canonical_report:preflight.report_preview,
    test_completion:{...preflight.completion,wall_clock_minutes:elapsed},
    retest_of:task.plan?.retest_of??null,
    server_elapsed_minutes:elapsed,reported_minutes:input.test_metadata.minutes_used,
    repository_key:submitted.repository_key,stage:submitted.state,
    safety_review:preflight.safety_review,workflow:preflight.metrics.workflow,
    content_sha256:taskScopedDigest,task_token_closed:true,final_submission:true,
    cleanup_eligibility:manual?{eligible:false,reason:"manual_assessment_host_cleanup_not_managed_by_ARE"}:cleanupEligibility({submission_id:submitted.id,task_token_closed:true,
      test_completion:preflight.completion}),
    receipt_hint:manual?"Preserve this returned submission receipt and canonical report. The one-time task token has expired.":"Read the submission in the ARE tester page. The task token has automatically expired.",
    private:true,public_release_authorized:false}};
 }
 return {status:404,data:{error:"unknown_task_operation"}};
}
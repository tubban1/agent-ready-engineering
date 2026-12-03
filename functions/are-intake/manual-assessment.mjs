import {randomBytes,randomUUID,createHash} from "node:crypto";
import {TARGET_SCOPE,NATIVE_PROFILE} from "./native-catalog.mjs";
import {NATIVE_PROTOCOL} from "./native-assessment.mjs";
export const MANUAL_COHORT="ARE-MANUAL-20261203";
export const MODES=new Set(["PROJECT_SELF","ARE_INDEPENDENT"]);
const targetTypes=new Map(TARGET_SCOPE.targets.map(t=>[t.id,t]));
const txt=(x,min,max)=>typeof x==="string"&&x.trim().length>=min&&x.length<=max&&!/[\r\n<>]/.test(x);
const fail=code=>{const e=new Error(code);e.code=code;throw e};
const httpsUrl=x=>{try{const u=new URL(x);return u.protocol==="https:"&&!u.username&&!u.password&&!u.search&&!u.hash&&x.length<=400}catch{return false}};
const digest=x=>createHash("sha256").update(x).digest("hex");
export function validateManualTarget(input){
 if(!input||typeof input!=="object"||Array.isArray(input))fail("invalid_manual_target");
 const permitted=new Set(["display_name","target_type","evaluator_mode","transport","owner_organization","assessor_organization","observed_version","source_revision","source_url","endpoint","authorization_scope","auth_mode","task_scope","dimensions"]);
 if(Object.keys(input).some(k=>!permitted.has(k)))fail("unknown_manual_target_field");
 const {display_name,target_type,evaluator_mode,transport,owner_organization,assessor_organization,observed_version,source_revision="SOURCE_NOT_ATTESTED",source_url=null,endpoint=null,authorization_scope,auth_mode="UNKNOWN",task_scope,dimensions}=input;
 if(!txt(display_name,1,100)||!targetTypes.has(target_type)||!MODES.has(evaluator_mode)||!targetTypes.get(target_type)?.transports.includes(transport)||
   !txt(task_scope,12,500)||!Array.isArray(dimensions)||!dimensions.length||new Set(dimensions).size!==dimensions.length||dimensions.some(d=>!TARGET_SCOPE.dimensions.includes(d))||!dimensions.includes(targetTypes.get(target_type)?.primary_dimension)||
   !txt(owner_organization,2,150)||!txt(assessor_organization,2,150)||!txt(observed_version,1,150)||
   !txt(authorization_scope,12,500)||!["NONE","OAUTH","API_KEY","UNKNOWN"].includes(auth_mode)||
   !(/^[0-9a-f]{40}$/.test(source_revision)||source_revision==="SOURCE_NOT_ATTESTED")||
   (source_url!==null&&!httpsUrl(source_url))||(endpoint!==null&&!httpsUrl(endpoint)))fail("invalid_manual_target");
 const same=owner_organization.trim().toLowerCase()===assessor_organization.trim().toLowerCase();
 if((evaluator_mode==="PROJECT_SELF")!==same)fail("evaluator_mode_owner_mismatch");

 if(endpoint!==null&&!["HTTP","SSE","API"].includes(transport))fail("endpoint_transport_mismatch");
 if(["HTTP","SSE"].includes(transport)&&target_type==="MCP_SERVER"&&endpoint===null)fail("remote_mcp_transport_needs_endpoint_use_source_only_if_unknown");
 return {display_name:display_name.trim(),target_type,evaluator_mode,transport,owner_organization:owner_organization.trim(),assessor_organization:assessor_organization.trim(),observed_version,source_revision,source_url,endpoint,authorization_scope,auth_mode,task_scope,dimensions:[...dimensions].sort()};
}
export const MANUAL_CREATE_SQL=`WITH lockrow AS MATERIALIZED (SELECT pg_advisory_xact_lock(193751,20261203)),
 allowed AS (SELECT 1 FROM lockrow WHERE
  (SELECT count(*) FROM are_eval.private_assessment_tasks WHERE cohort_id='ARE-MANUAL-20261203' AND created_at>now()-interval '1 hour')<12
  AND (SELECT count(*) FROM are_eval.private_assessment_tasks WHERE cohort_id='ARE-MANUAL-20261203' AND created_at>now()-interval '24 hours')<60),
 target AS (INSERT INTO are_eval.private_evaluation_target_catalog
  (cohort_id,target_key,source_kind,source_url,documented_endpoint,identity_review_state,identity_evidence,target_type,display_name)
  SELECT 'ARE-MANUAL-20261203',$1,'MANUAL_TARGET',$2,$3,'ASSESSOR_DECLARED',$4::jsonb,$5,$6 FROM allowed
  RETURNING target_key),
 task AS (INSERT INTO are_eval.private_assessment_tasks
  (cohort_id,repository_key,title,instructions,assignee_id,assessor_organization,token_sha256,expires_at,plan_snapshot)
  SELECT 'ARE-MANUAL-20261203',target_key,$6,'Private manual assessment; do not execute operations outside authorization scope.',
  $7,$8,$9,now()+interval '48 hours',$10::jsonb FROM target
  RETURNING id,cohort_id,repository_key,title,assignee_id,assessor_organization,expires_at,created_at,plan_snapshot)
 SELECT COALESCE((SELECT row_to_json(task) FROM task),'null'::json)::text`;
export async function beginManualAssessment(req,sql){
 const raw=await req.text();if(Buffer.byteLength(raw)>6000)fail("manual_request_too_large");
 let data;try{data=JSON.parse(raw)}catch{fail("invalid_json")}
 const t=validateManualTarget(data);
 const key="manual/"+randomUUID(),assessor="manual_"+randomBytes(10).toString("hex"),token="aret_"+randomBytes(32).toString("base64url");
 const observation_surface=t.endpoint||"local:"+key;
 const profile=t.target_type==="MCP_SERVER"&&t.transport!=="SOURCE_ONLY"?"MCP_V55":"NATIVE_PILOT";
 const plan={version:"are.test-plan.v3",source_kind:"MANUAL_TARGET",assignment_kind:"MANUAL",
   profile,criteria_version:profile==="MCP_V55"?"are.criteria.v5.4":NATIVE_PROFILE.version,evidence_protocol:profile==="MCP_V55"?"are.evidence.v5.5":NATIVE_PROTOCOL,task_scope:t.task_scope,dimensions:t.dimensions,
   target_type:t.target_type,evaluator_mode:t.evaluator_mode,transport:t.transport,display_name:t.display_name,
   owner_organization:t.owner_organization,observed_version:t.observed_version,source_revision:t.source_revision,
   source_url:t.source_url,runtime_endpoint:t.endpoint||"",observation_surface,
   authorization_scope:t.authorization_scope,auth_mode:t.auth_mode,risk_level:"UNKNOWN",
   declared_tool_count:0,identity_verification:"ASSESSOR_DECLARED",server_capture_allowed:false};
 const task=await sql(MANUAL_CREATE_SQL,[key,t.source_url,t.endpoint,JSON.stringify({target_type:t.target_type,transport:t.transport,scope:t.authorization_scope,identity_verification:"ASSESSOR_DECLARED"}),t.target_type,t.display_name,assessor,t.assessor_organization,digest(token),JSON.stringify(plan)]);
 if(!task)return {status:429,data:{ok:false,error:"manual_assessment_rate_limited"}};
 return {status:201,data:{ok:true,task,task_token:token,visible_once:true,private:true,publication_authorized:false,identity_verified:false,
  next:"Call are_get_task and are_get_evidence_contract. Run only user-authorized native tests in the Agent host. No ARE server capture of manual targets; never expose local services or submit secrets."}};
}

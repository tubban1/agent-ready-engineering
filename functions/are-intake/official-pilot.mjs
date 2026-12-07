import {createHash,randomBytes} from "node:crypto";
import {estimatePlan} from "./pipeline-service.mjs";
import {unifiedTaskPrompt} from "./unified-task-prompt.mjs";

const valid=(value,max)=>typeof value==="string"&&value.trim().length>0&&value.length<=max;
const fail=(code)=>{const error=new Error(code);error.code=code;throw error};
const sha=s=>createHash("sha256").update(s).digest("hex");
const slugPattern=/^[a-z0-9][a-z0-9-]{2,62}$/;
const allowedOrigin=new Set([
 "https://are.world2.co",
 "https://br-raspy-hat-b96bluqn-areintake.compute.c-7.eu-central-1.aws.neon.tech"
]);
function sessionHash(req){
 const cookie=(req.headers.get("cookie")||"").split(";").map(s=>s.trim())
   .find(s=>s.startsWith("are_tester="));
 const raw=cookie?.slice("are_tester=".length);
 return /^ares_[A-Za-z0-9_-]{43}$/.test(raw||"")?sha(raw):null;
}
async function input(req){
 const raw=await req.text();
 if(Buffer.byteLength(raw)>11000)fail("pilot_payload_too_large");
 try{return JSON.parse(raw)}catch{fail("invalid_json")}
}
export const PILOT_LIST_SQL=[
 "SELECT json_build_object('targets',COALESCE(json_agg(row_to_json(z)),'[]'::json))::text FROM (",
 "SELECT slug,display_name,official_source_url,repository_key,documented_endpoint,transport_hint,auth_hint,risk_level,",
 "purpose,priority, CASE WHEN report_at IS NOT NULL THEN 'REVIEW_PENDING'",
 "WHEN claimed_session_id IS NOT NULL AND claim_expires_at>now() THEN 'CLAIMED'",
 "ELSE 'AVAILABLE' END status",
 "FROM are_eval.private_official_pilot_targets",
 "ORDER BY priority DESC,slug LIMIT 20) z"
].join(" ");
export const PILOT_MY_SQL=[
 "WITH s AS (SELECT id FROM are_eval.private_tester_sessions WHERE session_sha256=$1 AND expires_at>now())",
 "SELECT json_build_object('targets',COALESCE(json_agg(row_to_json(t)),'[]'::json))::text FROM (",
 "SELECT p.slug,p.display_name,p.official_source_url,p.repository_key,p.documented_endpoint,",
 "p.transport_hint,p.auth_hint,p.risk_level,p.purpose,p.claim_expires_at,p.report_at,p.claim_id,p.formal_task_id,",
 "CASE WHEN p.report_at IS NOT NULL THEN 'REVIEW_PENDING' WHEN p.claim_expires_at>now() THEN 'CLAIMED'",
 "ELSE 'EXPIRED' END status",
 "FROM are_eval.private_official_pilot_targets p JOIN s ON s.id=p.claimed_session_id",
 "ORDER BY p.claimed_at DESC LIMIT 20) t"
].join(" ");
export const PILOT_CLAIM_SQL=[
 "WITH s AS MATERIALIZED (SELECT id FROM are_eval.private_tester_sessions",
 "WHERE session_sha256=$1 AND expires_at>now() FOR UPDATE),",
 "target AS (SELECT t.slug FROM are_eval.private_official_pilot_targets t",
 "WHERE t.slug=$2 AND t.report_at IS NULL",
 "AND (t.claimed_session_id IS NULL OR t.claim_expires_at<=now())",
 "FOR UPDATE OF t SKIP LOCKED),",
 "slots AS (SELECT s.id FROM s WHERE",
 "(SELECT count(*) FROM are_eval.private_official_pilot_targets p",
 "WHERE p.claimed_session_id=s.id AND p.formal_task_id IS NULL AND p.report_at IS NULL AND p.claim_expires_at>now()) +",
 "(SELECT count(*) FROM are_eval.private_assessment_tasks a",
 "WHERE a.plan_snapshot->>'tester_session_id'=s.id::text",
 "AND a.revoked_at IS NULL AND a.expires_at>now()",
 "AND NOT EXISTS(SELECT 1 FROM are_eval.private_task_submissions sub WHERE sub.task_id=a.id))<3),",
 "claimed AS (UPDATE are_eval.private_official_pilot_targets p SET",
 "claimed_session_id=slots.id,claimed_at=now(),claim_expires_at=now()+interval '48 hours',",
 "claim_id=gen_random_uuid(),updated_at=now()",
 "FROM slots,target WHERE p.slug=target.slug RETURNING",
 "p.slug,p.display_name,p.official_source_url,p.repository_key,p.documented_endpoint,",
 "p.transport_hint,p.auth_hint,p.risk_level,p.purpose,p.claim_expires_at,p.claim_id)",
 "SELECT COALESCE((SELECT row_to_json(claimed) FROM claimed),'null'::json)::text"
].join(" ");
export const PILOT_SUBMIT_SQL=[
 "WITH s AS (SELECT id FROM are_eval.private_tester_sessions",
 "WHERE session_sha256=$1 AND expires_at>now()),",
 "saved AS (UPDATE are_eval.private_official_pilot_targets p",
 "SET report=$3::jsonb,report_at=now(),updated_at=now()",
 "FROM s WHERE p.slug=$2 AND p.claimed_session_id=s.id AND p.claim_expires_at>now()",
 "AND p.report_at IS NULL RETURNING p.slug,p.report_at,p.claim_id)",
 "SELECT COALESCE((SELECT row_to_json(saved) FROM saved),'null'::json)::text"
].join(" ");
// Atomic official-provider full task issuance: exact server-owned source, one active token,
// same full assessment table, 3-slot and hourly caps, no arbitrary URL or claimed identity.
export const PILOT_FORMAL_SQL=[
 "WITH s AS MATERIALIZED (SELECT id,tester_id,organization FROM are_eval.private_tester_sessions",
 "WHERE session_sha256=$1 AND expires_at>now() FOR UPDATE),",
 "p AS MATERIALIZED (SELECT o.slug,o.display_name,o.official_source_url,o.documented_endpoint,",
 "o.transport_hint,o.auth_hint,o.risk_level,o.purpose,"+"(SELECT CASE WHEN latest.decision='NEEDS_RETEST' THEN jsonb_build_object('submission_id',r.id,'task_id',t.id,'source_revision',r.source_revision,'observed_version',r.observed_version,'endpoint',r.endpoint,'content_sha256',r.submission_sha256) ELSE NULL END FROM are_eval.private_task_submissions sub JOIN are_eval.private_assessment_tasks t ON t.id=sub.task_id JOIN are_eval.private_evaluation_runs r ON r.id=sub.run_id LEFT JOIN LATERAL (SELECT decision FROM are_eval.private_review_verdicts v WHERE v.run_id=r.id ORDER BY v.id DESC LIMIT 1) latest ON TRUE WHERE t.cohort_id='ARE-OFFICIAL-20261202' AND t.repository_key='official/'||o.slug ORDER BY r.created_at DESC,r.id DESC LIMIT 1)"+" AS retest_of FROM are_eval.private_official_pilot_targets o",
 "JOIN s ON o.claimed_session_id=s.id",
 "LEFT JOIN are_eval.private_assessment_tasks prev ON prev.id=o.formal_task_id",
 "WHERE o.slug=$2 AND o.claim_expires_at>now() AND o.report_at IS NULL",
 "AND (o.formal_task_id IS NULL OR prev.id IS NULL OR prev.revoked_at IS NOT NULL OR prev.expires_at<=now())",
 "AND (NOT EXISTS (SELECT 1 FROM are_eval.private_task_submissions sub JOIN are_eval.private_assessment_tasks prior_task ON prior_task.id=sub.task_id WHERE prior_task.cohort_id='ARE-OFFICIAL-20261202' AND prior_task.repository_key='official/'||o.slug) OR "+"(SELECT CASE WHEN latest.decision='NEEDS_RETEST' THEN jsonb_build_object('submission_id',r.id,'task_id',t.id,'source_revision',r.source_revision,'observed_version',r.observed_version,'endpoint',r.endpoint,'content_sha256',r.submission_sha256) ELSE NULL END FROM are_eval.private_task_submissions sub JOIN are_eval.private_assessment_tasks t ON t.id=sub.task_id JOIN are_eval.private_evaluation_runs r ON r.id=sub.run_id LEFT JOIN LATERAL (SELECT decision FROM are_eval.private_review_verdicts v WHERE v.run_id=r.id ORDER BY v.id DESC LIMIT 1) latest ON TRUE WHERE t.cohort_id='ARE-OFFICIAL-20261202' AND t.repository_key='official/'||o.slug ORDER BY r.created_at DESC,r.id DESC LIMIT 1)"+" IS NOT NULL)",
 "AND EXISTS(SELECT 1 FROM are_eval.private_evaluation_target_catalog c",
 "WHERE c.cohort_id='ARE-OFFICIAL-20261202' AND c.target_key='official/'||o.slug",
 "AND c.source_kind='OFFICIAL_PROVIDER' AND c.source_url=o.official_source_url)",
 "AND o.official_source_url ~ '^https://' FOR UPDATE OF o SKIP LOCKED),",
 "created AS (INSERT INTO are_eval.private_assessment_tasks",
 "(cohort_id,repository_key,title,instructions,assignee_id,assessor_organization,token_sha256,expires_at,plan_snapshot)",
 "SELECT 'ARE-OFFICIAL-20261202','official/'||p.slug,",
 "'ARE full independent official MCP evaluation',",
 "'Full 32 criteria; vendor docs not deployed source proof; no unapproved effects',",
 "s.tester_id,s.organization,$3,now()+interval '48 hours',",
 "jsonb_build_object('version','are.test-plan.v3','source_kind','OFFICIAL_PROVIDER',",
 "'official_slug',p.slug,'official_display_name',p.display_name,",
 "'official_source_url',p.official_source_url,'repository_key',null,",
 "'tester_session_id',s.id::text,'self_draw',true,",
 "'declared_tool_count',0,'runtime_endpoint',COALESCE(p.documented_endpoint,''),",
 "'auth_mode',p.auth_hint,'risk_level',p.risk_level,'source_binding_verified',false,",
 "'estimated_minutes',240,'test_limit_minutes',240,'oauth_allowed',true,'retest_of',p.retest_of)",
 "FROM p CROSS JOIN s WHERE",
 "(SELECT count(*) FROM are_eval.private_assessment_tasks a",
 "WHERE a.plan_snapshot->>'tester_session_id'=s.id::text",
 "AND a.revoked_at IS NULL AND a.expires_at>now()",
 "AND NOT EXISTS(SELECT 1 FROM are_eval.private_task_submissions sub WHERE sub.task_id=a.id))<3",
 "AND (SELECT count(*) FROM are_eval.private_assessment_tasks a",
 "WHERE a.plan_snapshot->>'self_draw'='true' AND a.created_at>now()-interval '1 hour')<12",
 "RETURNING id,cohort_id,repository_key,title,instructions,assignee_id,assessor_organization,expires_at,created_at,plan_snapshot),",
 "linked AS (UPDATE are_eval.private_official_pilot_targets o",
 "SET formal_task_id=c.id,updated_at=now() FROM created c",
 "WHERE o.slug=c.plan_snapshot->>'official_slug' RETURNING c.id)",
 "SELECT COALESCE((SELECT row_to_json(c) FROM created c JOIN linked l ON l.id=c.id),'null'::json)::text"
].join(" ");
const statusSet=new Set(["CONNECTED","AUTH_REQUIRED","SETUP_BLOCKED","UNKNOWN"]);
const transportSet=new Set(["HTTP","STDIO","UNKNOWN"]);
const toolsSet=new Set(["OBSERVED","BLOCKED_AUTH","BLOCKED_ENVIRONMENT","NOT_TESTED"]);
function safeReport(raw){
 if(!raw||typeof raw!=="object"||Array.isArray(raw)||
   !statusSet.has(raw.connection_status)||
   !transportSet.has(raw.transport_observed)||
   !toolsSet.has(raw.tools_list_status)||
   !Array.isArray(raw.observed_tool_names)||raw.observed_tool_names.length>300||
   raw.observed_tool_names.some(x=>!valid(x,130))||
   !Array.isArray(raw.evidence_links)||raw.evidence_links.length>5||
   raw.evidence_links.some(x=>typeof x!=="string"||x.length>450||!/^https:\/\//.test(x))||
   typeof raw.notes!=="string"||raw.notes.length>1800)fail("invalid_pilot_report");
 const report={schema:"are.official-pilot-preflight.v1",scope:"DISCOVERY_NOT_32_CRITERIA",
  independent_verification:"NOT_YET_REVIEWED",
  connection_status:raw.connection_status,
  transport_observed:raw.transport_observed,tools_list_status:raw.tools_list_status,
  observed_tool_names:[...new Set(raw.observed_tool_names)],
  evidence_links:raw.evidence_links,notes:raw.notes};
 const s=JSON.stringify(report);
 if(/(?:Bearer\s+\S{14,}|sk-[A-Za-z0-9_-]{20,}|ghp_[A-Za-z0-9]{20,}|-----BEGIN.*PRIVATE KEY)/i.test(s))
    fail("credentials_not_allowed_in_pilot_report");
 return report;
}
export async function officialPilotAction(path,req,sql){
 if(path==="/v3/tester/pilot/targets"&&req.method==="GET"){
  const data=await sql(PILOT_LIST_SQL);
  return {status:200,data:{ok:true,track:"OFFICIAL_MCP_DISCOVERY",verified:false,
   targets:data?.targets||[]}};
 }
 const session=sessionHash(req);
 if(!session)return {status:401,data:{error:"tester_session_required"}};
 if(path==="/v3/tester/pilot/my"&&req.method==="GET"){
  const data=await sql(PILOT_MY_SQL,[session]);
  return {status:200,data:{ok:true,targets:data?.targets||[]}};
 }
 if(!allowedOrigin.has(req.headers.get("origin")))
  return {status:403,data:{error:"same_origin_required"}};
 const data=await input(req),slug=data?.slug;
 if(!slugPattern.test(slug||""))fail("invalid_pilot_target");
 if(path==="/v3/tester/pilot/claim"&&req.method==="POST"){
  if(Object.keys(data).sort().join(",")!=="slug")fail("invalid_pilot_claim");
  const claimed=await sql(PILOT_CLAIM_SQL,[session,slug]);
  if(!claimed)return {status:409,data:{error:"pilot_target_claimed_or_parallel_limit",
   hint:"Only one current preflight per target; max 3 active tasks across ARE. After 48h the lease may expire."}};
  return {status:200,data:{ok:true,track:"OFFICIAL_MCP_DISCOVERY",
   target:claimed,not_full_assessment:true,
   instructions:unifiedTaskPrompt("OFFICIAL_PREFLIGHT",claimed)}};
 }
 if(path==="/v3/tester/pilot/formal"&&req.method==="POST"){
  if(Object.keys(data).sort().join(",")!=="slug")fail("invalid_official_formal_claim");
  const token="aret_"+randomBytes(32).toString("base64url");
  const task=await sql(PILOT_FORMAL_SQL,[session,slug,sha(token)]);
  if(!task)return {status:409,data:{error:"official_formal_task_unavailable_or_parallel_limit",
   hint:"Need an active first-party claim, registered source identity and an unused task slot. No duplicate active formal task."}};
  const plan=estimatePlan(0,task.plan_snapshot?.auth_mode||"UNKNOWN",task.plan_snapshot?.risk_level||"LOW");
  return {status:200,data:{ok:true,track:"ARE_INDEPENDENT",task,
   task_token:token,visible_once:true,private:true,
   plan:{...plan,estimated_minutes:240,tool_count:0,tool_inventory_status:"NOT_DISCOVERED"},
   instructions:unifiedTaskPrompt("FORMAL_ASSESSMENT",task,token,{...plan,estimated_minutes:240,tool_count:"未发现"})}};
 }
 if(path==="/v3/tester/pilot/submit"&&req.method==="POST"){
  if(Object.keys(data).sort().join(",")!=="report,slug")fail("invalid_pilot_submit");
  const report=safeReport(data.report);
  const saved=await sql(PILOT_SUBMIT_SQL,[session,slug,JSON.stringify(report)]);
  if(!saved)return {status:409,data:{error:"pilot_assignment_expired_or_already_submitted"}};
  return {status:200,data:{ok:true,report_id:saved.claim_id,
   target:saved.slug,review_status:"REVIEW_PENDING",formal_32_check_complete:false}};
 }
 return {status:404,data:{error:"unknown_official_pilot_route"}};
}
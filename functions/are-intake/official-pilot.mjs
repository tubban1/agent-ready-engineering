import {createHash} from "node:crypto";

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
 "p.transport_hint,p.auth_hint,p.risk_level,p.purpose,p.claim_expires_at,p.report_at,p.claim_id,",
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
 "WHERE p.claimed_session_id=s.id AND p.report_at IS NULL AND p.claim_expires_at>now()) +",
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
   instructions:"Inspect ONLY the published official source for this target. Record host transport, actual native initialize/tools/list where safely authorized, truthful auth/access blockers, exact non-secret evidence links and observed tool names. No signups, email sends, payments, private data, credential disclosure, or destructive operations without explicit human consent. This preflight does NOT award a 32-criterion ARE PASS. Submit brief preflight observations on the Tasks page for owner review."}};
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

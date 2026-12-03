/**
 * Historical preflight archive. No new assessment, scoring, claims or provider probes.
 * Existing owner-token history and withdrawal remain available for privacy.
 */
import {createHash,timingSafeEqual} from "node:crypto";
const VERSION="are.historical-archive.v1";
const ORIGINS=new Set(["https://are.world2.co"]);
const sha=x=>createHash("sha256").update(String(x)).digest("hex");
const same=(a,b)=>typeof a==="string"&&typeof b==="string"&&a.length===b.length&&timingSafeEqual(Buffer.from(a),Buffer.from(b));
function res(req,status,data) {
 const o=req.headers.get("origin");
 return new Response(JSON.stringify(data),{status,headers:{"Content-Type":"application/json; charset=utf-8",
 "X-Content-Type-Options":"nosniff","Cache-Control":"no-store",
 ...(ORIGINS.has(o)?{"Access-Control-Allow-Origin":o,"Vary":"Origin"}:{})}});
}
async function sql(query,params=[]) {
 const conn=process.env.DATABASE_URL;
 if(!conn)throw Error("database_not_configured");
 const host=new URL(conn).hostname;
 if(!/\.neon\.tech$/.test(host))throw Error("invalid_database_host");
 const endpoint="https://"+host.replace(/^[^.]+\./,"api.")+"/sql";
 const r=await fetch(endpoint,{method:"POST",redirect:"error",
 headers:{"Content-Type":"application/json","Neon-Connection-String":conn,
 "Neon-Raw-Text-Output":"true","Neon-Array-Mode":"true"},
 body:JSON.stringify({query,params}),signal:AbortSignal.timeout(10000)});
 if(!r.ok)throw Error("database_unavailable");
 const d=await r.json();
 if(d.rows?.[0]?.[0]===undefined)throw Error("invalid_database_result");
 return JSON.parse(d.rows[0][0]);
}
const OVERVIEW="SELECT json_build_object('schema','are.benchmark.v2','generated_at',now(),'cohort_count',(SELECT COUNT(*) FROM are_eval.benchmark_study_candidates WHERE cohort_id='ARE100-VALUE-20261115'),'cohort_tools',(SELECT COALESCE(SUM(observed_tool_count),0) FROM are_eval.benchmark_study_candidates WHERE cohort_id='ARE100-VALUE-20261115'),'public_submissions',(SELECT COUNT(*) FROM are_eval.benchmark_targets WHERE is_public),'recent',(SELECT COALESCE(json_agg(x ORDER BY x.created_at DESC),'[]'::json) FROM (SELECT t.id,t.display_name,t.submitted_url,t.owner_proof_status,t.created_at,r.evaluator_version,r.status,r.observed_tools,r.manifest_bytes,r.created_at AS assessed_at FROM are_eval.benchmark_targets t LEFT JOIN LATERAL (SELECT evaluator_version,status,observed_tools,manifest_bytes,created_at FROM are_eval.benchmark_runs WHERE target_id=t.id ORDER BY created_at DESC LIMIT 1) r ON true WHERE t.is_public ORDER BY t.created_at DESC LIMIT 70) x),'cohort_preview',(SELECT COALESCE(json_agg(z ORDER BY z.manifest_bytes DESC),'[]'::json) FROM (SELECT repository_key,display_name,tool_count,manifest_bytes,sampling_bucket,stage,repository_match_verified,source_probe_checked_at FROM are_eval.benchmark_study_candidates WHERE cohort_id='ARE100-VALUE-20261115' ORDER BY manifest_bytes DESC LIMIT 100) z))::text";
const REPORT="SELECT COALESCE((SELECT json_build_object('target',row_to_json(t),'runs',(SELECT COALESCE(json_agg(row_to_json(r) ORDER BY r.created_at DESC),'[]'::json) FROM (SELECT id,created_at,evaluator_version,status,score_components,observed_tools,manifest_bytes,findings,evidence,maturity_checks,source_version,source_provenance FROM are_eval.benchmark_runs WHERE target_id=t.id ORDER BY created_at DESC LIMIT 20) r)) FROM (SELECT id,display_name,submitted_url,owner_proof_status,created_at FROM are_eval.benchmark_targets WHERE id=$1::uuid AND is_public=true) t),'null'::json)::text";
const HISTORY="SELECT json_build_object('target',(SELECT row_to_json(t) FROM (SELECT id,display_name,submitted_url,owner_proof_status,is_public,created_at FROM are_eval.benchmark_targets WHERE id=$1::uuid) t),'runs',(SELECT COALESCE(json_agg(r ORDER BY r.created_at DESC),'[]'::json) FROM (SELECT id,evaluator_version,status,score,score_components,observed_tools,manifest_bytes,findings,source_provenance,source_version,created_at FROM are_eval.benchmark_runs WHERE target_id=$1::uuid ORDER BY created_at DESC LIMIT 30) r),'events',(SELECT COALESCE(json_agg(e ORDER BY e.created_at DESC),'[]'::json) FROM (SELECT id,event_type,details,created_at FROM are_eval.benchmark_submission_events WHERE target_id=$1::uuid ORDER BY created_at DESC LIMIT 70) e))::text";
async function limitWrites(){
 for(const [bucket,window,max] of [["minute","minute",8],["day","day",90]]){
  const q="WITH t AS (INSERT INTO are_eval.benchmark_request_budget(bucket,window_at,used) VALUES($1,date_trunc($2::text,now()),1) ON CONFLICT(bucket,window_at) DO UPDATE SET used=are_eval.benchmark_request_budget.used+1 WHERE are_eval.benchmark_request_budget.used<$3 RETURNING used) SELECT json_build_object('allowed',EXISTS(SELECT 1 FROM t))::text";
  const result=await sql(q,[bucket,window,max]);
  if(!result.allowed)throw Error("rate_limit_exceeded");
 }
}
async function ownerRequired(id,token){
 if(!/^[0-9a-f-]{36}$/i.test(id||"")||typeof token!=="string"||!/^[0-9a-f]{64}$/.test(token))throw Error("owner_proof_required");
 const info=await sql("SELECT COALESCE((SELECT json_build_object('hash',owner_token_hash,'verified',verified_at IS NOT NULL) FROM are_eval.benchmark_claims WHERE target_id=$1::uuid),'null'::json)::text",[id]);
 if(!info?.verified||!same(sha(token),info.hash))throw Error("owner_proof_required");
 return true;
}
export function assertFields(body,keys){
 if(!body||typeof body!=="object"||Array.isArray(body)||
    Object.keys(body).some(k=>!keys.includes(k))||
    keys.some(k=>!Object.hasOwn(body,k)))throw Error("invalid_request_schema");
}
async function postBody(req){
 if(Number(req.headers.get("content-length")||0)>20000)throw Error("request_too_large");
 const raw=await req.text();
 if(raw.length>20000)throw Error("request_too_large");
 let data;try{data=JSON.parse(raw);}catch{throw Error("invalid_json_body");}
 if(!data||typeof data!=="object"||Array.isArray(data))throw Error("invalid_json_body");
 return data;
}
async function serve(req){
 const u=new URL(req.url);
 const origin=req.headers.get("origin");
 if(req.method==="OPTIONS")return new Response(null,{status:204,headers:{
  ...(ORIGINS.has(origin)?{"Access-Control-Allow-Origin":origin}:{}),
  "Access-Control-Allow-Methods":"GET,POST,OPTIONS",
  "Access-Control-Allow-Headers":"Content-Type","Access-Control-Max-Age":"600"}});
 if(req.method==="GET"){
  if(u.pathname==="/v2/health")return res(req,200,{ok:true,source:"neon",version:VERSION});
  if(u.pathname==="/v2/overview")return res(req,200,await sql(OVERVIEW));
  if(u.pathname==="/v2/report"){
   const id=u.searchParams.get("id")||"";
   if(!/^[0-9a-f-]{36}$/i.test(id))throw Error("invalid_target_id");
   const report=await sql(REPORT,[id]);
   return res(req,report?200:404,report||{error:"not_public_or_not_found"});
  }
  return res(req,404,{error:"not_found"});
 }
 if(req.method!=="POST")return res(req,405,{error:"method_not_allowed"});
 if(["/v2/submit","/v2/reassess","/v2/evidence","/v2/claim/start","/v2/claim/verify"].includes(u.pathname))return res(req,410,{ok:false,error:"retired_assessment_api",canonical:"https://are.world2.co/mcp",next:"are_begin_assessment"});
 if(!["/v2/history","/v2/publish"].includes(u.pathname))return res(req,404,{error:"not_found"});
 if(origin&&!ORIGINS.has(origin))return res(req,403,{error:"origin_not_allowed"});
 const body=await postBody(req);
 if(u.pathname==="/v2/publish"&&body.public!==false)return res(req,410,{ok:false,error:"retired_assessment_publication",canonical:"https://are.world2.co/mcp"});
 await limitWrites();
 if(u.pathname==="/v2/history"){
  assertFields(body,["target_id","owner_token"]);
  await ownerRequired(body.target_id,body.owner_token);
  return res(req,200,{ok:true,...await sql(HISTORY,[body.target_id])});
 }
 if(u.pathname==="/v2/publish"){
  assertFields(body,["target_id","owner_token","public"]);
  await ownerRequired(body.target_id,body.owner_token);
  const update=await sql("WITH u AS (UPDATE are_eval.benchmark_targets SET is_public=$2,updated_at=now() WHERE id=$1::uuid RETURNING id,is_public) SELECT row_to_json(u)::text FROM u",[body.target_id,body.public]);
  return res(req,200,{ok:true,...update});
 }
 return res(req,404,{error:"not_found"});
}
export default {async fetch(req){
 try{return await serve(req);}
 catch(e){
  const error=String(e?.message||"unknown").slice(0,90);
  const expected=/^(invalid_|not_|request_|rate_limit|public_|github_|https_|mcp_|verification_|claim_|active_claim|owner_proof)/.test(error);
  if(!expected)console.error("ARE Benchmark function error:",error);
  return res(req,expected?(error==="rate_limit_exceeded"?429:400):503,
    {ok:false,error:expected?error:"service_temporarily_unavailable"});
 }
}};

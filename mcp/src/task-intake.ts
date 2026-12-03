import {z} from "zod";
import {profileCatalog} from "./product-criteria.js";
import type {McpServer} from "@modelcontextprotocol/server";

const ENDPOINT="https://br-raspy-hat-b96bluqn-areintake.compute.c-7.eu-central-1.aws.neon.tech";
const TOKEN_PATTERN=/^aret_[A-Za-z0-9_-]{43}$/;
const TASK_READONLY={readOnlyHint:true,destructiveHint:false,idempotentHint:true,openWorldHint:false} as const;
const TASK_SUBMISSION={readOnlyHint:false,destructiveHint:false,idempotentHint:true,openWorldHint:false} as const;
const TASK_CAPTURE={readOnlyHint:false,destructiveHint:false,idempotentHint:false,openWorldHint:false} as const;
type TaskData=Record<string,unknown>;
const token=z.string().regex(TOKEN_PATTERN).describe("Task-specific scoped token from the ARE task draw page; never pass Owner Token");
function ok(data:TaskData){return {content:[{type:"text" as const,text:JSON.stringify(data,null,2)}],structuredContent:data};}
function fail(code:string){return {isError:true,content:[{type:"text" as const,text:JSON.stringify({error:code})}]};}
export async function callTaskApi(
  path:"/v3/task/read"|"/v3/task/criteria"|"/v3/task/contract"|"/v3/task/capture"|"/v3/task/submit"|"/v3/task/receipt"|"/v3/task/validate"|"/v3/task/checkpoint"|"/v3/task/progress"|"/v3/task/auth/request"|"/v3/task/auth/status"|"/v3/task/auth/handoff",
  taskToken:string, payload:TaskData={},requestFetch:typeof fetch=fetch
):Promise<{ok:boolean;data:TaskData}>{
 if(!TOKEN_PATTERN.test(taskToken))return {ok:false,data:{error:"invalid_task_token"}};
 if(Buffer.byteLength(JSON.stringify(payload))>1800000)return {ok:false,data:{error:"payload_too_large"}};
 try{
  const response=await requestFetch(ENDPOINT+path,{
    method:"POST",
    headers:{"Content-Type":"application/json","Accept":"application/json",
       Authorization:"Bearer "+taskToken},
    body:JSON.stringify(payload),redirect:"error",cache:"no-store",signal:AbortSignal.timeout(18000)
  });
  const text=await response.text();
  if(text.length>550000)return {ok:false,data:{error:"task_service_oversized_reply"}};
  const body=JSON.parse(text) as TaskData;
  if(!response.ok||body.ok===false)return {ok:false,data:{error:typeof body.error==="string"?body.error:"task_request_rejected",http_status:response.status}};
  return {ok:true,data:body};
 }catch{
  return {ok:false,data:{error:"private_task_service_unavailable"}};
 }
}
async function request(path:Parameters<typeof callTaskApi>[0],secret:string,payload:TaskData={}){
 const {ok:good,data}=await callTaskApi(path,secret,payload);
 return good?ok(data):fail(String(data.error||"task_request_rejected"));
}

export function registerTaskTools(server:McpServer):void{
 server.registerTool("are_begin_assessment",{
  title:"Begin a private assessment for any product or infrastructure",
  description:"Start a private user-requested product assessment of software, interface, data, MCP, infrastructure, integrated system or business workflow. Specify task scope and evaluated dimensions. Public endpoint is optional except when declaring a known remote MCP connection. The target is not fetched by ARE; use authorized native host tests. No certification, external writes or publishing. The returned task token is scoped and shown once.",
  inputSchema:z.object({
    display_name:z.string().min(1).max(100),target_type:z.enum(["MCP_SERVER","SOFTWARE","INTERFACE","DATA","IT_INFRASTRUCTURE","INTEGRATED_SYSTEM","BUSINESS_WORKFLOW"]),
    evaluator_mode:z.enum(["PROJECT_SELF","ARE_INDEPENDENT"]),transport:z.enum(["HTTP","SSE","STDIO","LOCAL","API","CLI","GUI","SDK","SQL","FILE","SOURCE_ONLY","OTHER"]),
    owner_organization:z.string().min(2).max(150),assessor_organization:z.string().min(2).max(150),
    observed_version:z.string().min(1).max(150),source_revision:z.string().default("SOURCE_NOT_ATTESTED"),
    source_url:z.string().url().nullable().optional(),endpoint:z.string().url().nullable().optional(),
    task_scope:z.string().min(12).max(500),dimensions:z.array(z.enum(["SOFTWARE","INTERFACE","DATA"])).min(1).max(3),
    authorization_scope:z.string().min(12).max(500),auth_mode:z.enum(["NONE","OAUTH","API_KEY","UNKNOWN"]).default("UNKNOWN")
  }),annotations:{readOnlyHint:false,destructiveHint:false,idempotentHint:false,openWorldHint:false}
 },async(args)=>{
  try{
   const r=await fetch(ENDPOINT+"/v3/assessment/begin",{method:"POST",headers:{"Content-Type":"application/json","Accept":"application/json"},body:JSON.stringify(args),redirect:"error",cache:"no-store",signal:AbortSignal.timeout(18000)});
   const body=await r.json() as TaskData;
   return r.ok?ok(body):fail(String(body.error||"assessment_creation_failed"));
  }catch{return fail("assessment_creation_unavailable")}
 });

 server.registerTool("are_get_task",{
  title:"Read my assigned ARE evaluation task",
  description:"Use the task-scoped Token provided by the ARE Owner to retrieve EXACTLY one assigned target, immutable scope, assessor identity, profile and expiry. Returns a prefilled evidence_package_template (fill actual evidence and version fields before submission). Token is not echoed and cannot authorize publication, third-party writes or other tasks.",
  inputSchema:z.object({task_token:token}),annotations:TASK_READONLY
 },async ({task_token})=>request("/v3/task/read",task_token));

 server.registerTool("are_get_criteria",{
  title:"Read versioned product or adopter assessment protocols",
  description:"Return up to 8 criteria per page. Choose MCP_V55 (32), NATIVE_PILOT (32 experimental) or ADOPTER (23 offline pilot). With a task token the assigned profile is authoritative; omit profile. Follow next until null. No missing evidence PASS.",
  inputSchema:z.object({task_token:token.optional(),profile:z.enum(["MCP_V55","NATIVE_PILOT","ADOPTER"]).optional(),offset:z.number().int().min(0).max(32).default(0)}),annotations:TASK_READONLY
 },async ({task_token,profile,offset})=>{if(task_token&&profile)return fail("task_profile_is_assigned");try{return task_token?request("/v3/task/criteria",task_token,{offset}):ok(profileCatalog(profile,offset));}catch{return fail("invalid_criteria_cursor")}});

 server.registerTool("are_request_authorization",{
  title:"Record target MCP authentication challenge and initiate provider-native login",
  description:"When the target MCP needs OAuth OR API_KEY, register its actual scheme then ACT. OAuth: proactively open official provider consent in host browser. API_KEY: proactively open official account/signup/key setup page and offer the user secure host key configuration. Never just record BLOCKED_AUTH and submit without giving the user a provider-side choice. No ARE approval. Then record are_record_provider_handoff START/FINISH with real navigation/outcome. Never paste secrets in chat/ARE, silently register user accounts or perform destructive writes.",
  inputSchema:z.object({task_token:token,
   reason:z.string().min(12).max(500).describe("User-visible authorization requirement, scoped to the screened project; never credentials"),
   requested_scopes:z.array(z.string().min(1).max(100)).max(20).default([]),
   auth_scheme:z.enum(["OAUTH","API_KEY","UNKNOWN"]).default("UNKNOWN").describe("Actual observed mechanism; no ARE preauthorization choice is required. The user consents at the provider.")}),
  annotations:TASK_SUBMISSION
 },async ({task_token,reason,requested_scopes,auth_scheme})=>
   request("/v3/task/auth/request",task_token,{reason,requested_scopes,auth_scheme}));

 server.registerTool("are_record_provider_handoff",{
  title:"Log actual provider browser handoff for OAuth or API key, then user/host outcome",
  description:"REQUIRED for a partial assessment containing BLOCKED_AUTH. START only after opening the official provider login/account/API-key page or presenting a verified official link in the user-visible host; record the official source URL and actual host navigation reference. For a preconfigured credential, use PRECONFIGURED_CREDENTIAL and a source URL instead. FINISH only after actual outcome AUTHENTICATED, PROVIDER_FAILED, HOST_UNSUPPORTED or CREDENTIAL_UNAVAILABLE, with real host/provider outcome event reference. USER_DECLINED is NOT accepted from this Agent-controlled tool; the system has no independently trusted human refusal event yet, so the task stays open pending host/provider attestation. A .well-known OAuth resource metadata URL is NOT a user authorization page. WAITING_FOR_USER cannot be submitted. Evidence is Agent-reported and must be independently reviewed. Never include secrets, callback codes, API keys or passwords. Third-party account creation, identity/email verification, messaging and payment require real prior user permission; dummy email is NOT consent. RFC 9728 metadata is NOT a login page. An Agent-authored USER_DECLINED string does not prove a human refused. Keep the task pending until a trustworthy user/provider/host outcome is available.",
  inputSchema:z.object({task_token:token,phase:z.enum(["START","FINISH"]),
    auth_scheme:z.enum(["OAUTH","API_KEY"]).optional(),
    host_action:z.enum(["BROWSER_OPENED","VERIFIED_LINK_SHOWN","HOST_UNSUPPORTED","PRECONFIGURED_CREDENTIAL"]).optional(),
    host_action_ref:z.string().min(8).max(240).optional(),
    provider_url:z.string().nullable().optional(),source_url:z.string().nullable().optional(),
    note:z.string().min(20).max(600),
    outcome:z.enum(["AUTHENTICATED","PROVIDER_FAILED","HOST_UNSUPPORTED","CREDENTIAL_UNAVAILABLE"]).optional(),
    outcome_ref:z.string().min(8).max(240).optional()}),
  annotations:TASK_SUBMISSION
 },async ({task_token,phase,auth_scheme,host_action,host_action_ref,provider_url,source_url,note,outcome,outcome_ref})=>
   request("/v3/task/auth/handoff",task_token,phase==="START"?
    {phase,auth_scheme,host_action,host_action_ref,provider_url:provider_url??null,source_url:source_url??null,note}:
    {phase,outcome,outcome_ref,note}));

 server.registerTool("are_get_authorization_status",{
  title:"Read task-scoped authentication handoff status, not third-party consent",
  description:"Shows the task-scoped AUTH CHALLENGE, not third-party consent. Historical database field GRANTED means challenge registered, NOT provider approval. For OAuth or API_KEY proactively open the official provider's login/key page and log are_record_provider_handoff START/FINISH. Real successful native MCP tool traces are the only evidence of authenticated execution.",
  inputSchema:z.object({task_token:token}),annotations:TASK_READONLY
 },async ({task_token})=>request("/v3/task/auth/status",task_token));

 server.registerTool("are_checkpoint",{
  title:"Save detailed tool-level test progress and blocking causes",
  description:"Save a resumable private per-tool coverage inventory for this task (all discovered tool names with PASS, FAIL, BLOCKED_AUTH, BLOCKED_DESIGN, BLOCKED_ENVIRONMENT, UNKNOWN, NOT_TESTED or NOT_APPLICABLE), independent trace/oracle refs, auth/design obstacles, phase and elapsed minutes. Use after each tool family or a 10-minute design blockade; this does not submit final findings, publish, or email anyone.",
  inputSchema:z.object({task_token:token,
    coverage:z.array(z.object({name:z.string(),status:z.enum(["PASS","FAIL","BLOCKED_AUTH","BLOCKED_DESIGN","BLOCKED_ENVIRONMENT","UNKNOWN","NOT_TESTED","NOT_APPLICABLE"]),
      trace_ref:z.string().optional(),oracle_ref:z.string().optional(),reason:z.string().optional()})).max(3000),
    blockers:z.array(z.object({cause:z.enum(["OAUTH","TOOL_DESIGN","RATE_LIMIT","ENVIRONMENT","SAFETY","TIME_BUDGET","UNKNOWN"]),
      reason:z.string(),trace_ref:z.string()})).max(100),
    total_tools:z.number().int().min(0).max(3000),
    phase:z.enum(["DISCOVERY","AUTH","TOOLS","REPRODUCE","REPORT","SUBMITTED"]),
    minutes_used:z.number().int().min(0).max(1440)}),
  annotations:TASK_SUBMISSION
 },async ({task_token,...fields})=>request("/v3/task/checkpoint",task_token,fields));

 server.registerTool("are_get_evidence_contract",{
  title:"Get profile-specific ARE evidence contract",
  description:"Read the assigned task contract or the public MCP or experimental native profile contract. Native software, interfaces and data use real native observations, never fabricated MCP messages. The adopter catalog is offline. No submission or effects.",
  inputSchema:z.object({task_token:token.optional(),profile:z.enum(["MCP_V55","NATIVE_PILOT"]).optional()}),annotations:TASK_READONLY
 },async ({task_token,profile})=>{
   if(task_token)return request("/v3/task/contract",task_token);
   try{
     const response=await fetch(ENDPOINT+(profile==="NATIVE_PILOT"?"/v3/catalog/native":"/v3/catalog/contract"),{method:"GET",redirect:"error",cache:"no-store",signal:AbortSignal.timeout(18000)});
     if(!response.ok)return fail("public_contract_unavailable");
     return ok(await response.json() as TaskData);
   }catch{return fail("public_contract_unavailable")}
 });

 server.registerTool("are_capture_readonly",{
  title:"Capture an independently observed read-only MCP response from a screened target",
  description:"ARE's server calls the task's already-screened PUBLIC HTTPS MCP (NO auth tokens or arbitrary URLs). tools/list is always allowed; tools/call requires human-approved safe testing, verified readOnlyHint=true, destructiveHint=false and openWorldHint=false, without any hard-coded tool-name filters. Provider hints are not proof of actual safety or user authorization. Returns one scoped immutable server-origin raw request/response artifact with content SHA-256 and capture_id. This writes only a private observation to Neon; the target call is read-only by screened tool contract, not guaranteed safe if vendor metadata lies. Strict quotas. Screened UNKNOWN/OAUTH/API_KEY targets may still expose truly anonymous tools/list and safe read calls; an actual 401/403 stops server capture. No provider credentials are sent. Large captures return only capture_id, SHA-256, names and cursor; original immutable bytes remain private in ARE for rehydration at preflight. Use the Agent host for OAuth-protected tools or STDIO and label such host captures unverified until manual review.",
  inputSchema:z.object({task_token:token,method:z.enum(["tools/list","tools/call"]),
    tool_name:z.string().max(128).optional(),cursor:z.string().min(1).max(500).optional(),arguments:z.record(z.string(),z.unknown()).optional(),
    user_authorized:z.boolean().optional()}),
  annotations:TASK_CAPTURE
 },async ({task_token,...fields})=>request("/v3/task/capture",task_token,fields));

 server.registerTool("are_validate_assessment",{
  title:"Preflight entire ARE report without storing it",
  description:"MANDATORY before are_submit_assessment. Authorization challenges must be submitted as ARE-owned human requests; every blocked tool must distinguish ENDPOINT from TOOL; activity duration must be instrumented or UNKNOWN; PARTIAL is distinct from database submission and VERIFIED. V5 requires exact published applies_when fact proofs and pass_if metrics (no wrong PASS or invented N/A), real raw MCP request/response traces, reproducible independent oracles, Agent goals and honest deployment binding. Returns per-path blocking issues, canonical structured result preview and summary. This tool is strictly read-only: it does not create a private run, consume submission capacity, send mail or publish anything. Re-run after repairing each issue until valid=true.",
  inputSchema:z.object({task_token:token,evidence_package:z.record(z.string(),z.unknown()).describe("Complete draft of the ARE independent assessment with evidence_artifacts")}),
  annotations:TASK_READONLY
 },async ({task_token,evidence_package})=>request("/v3/task/validate",task_token,evidence_package));

 server.registerTool("are_submit_assessment",{
  title:"Submit my complete private independent assessment to ARE Neon",
  description:"Submit once using the exact task-assigned profile, target, version, scope and evaluator mode. Use are_get_task and are_get_evidence_contract, then are_validate_assessment. Preserve real evidence, independent oracle and actual blockers; never fabricate MCP observations for a native target. Private archival is not human approval, independent verification or release. Native pilot findings remain provisional. No external effects or publication. A successful immutable receipt revokes the task token; preserve the receipt.",
  inputSchema:z.object({task_token:token,evidence_package:z.record(z.string(),z.unknown()).describe("Full independently gathered evidence package; not a PDF, fabricated tests, or a published review")}),
  annotations:TASK_SUBMISSION
 },async ({task_token,evidence_package})=>request("/v3/task/submit",task_token,evidence_package));

 server.registerTool("are_get_submission",{
  title:"Check private ARE task submission receipt",
  description:"The one-time are_submit_assessment response returns submission_id and cleanup_eligibility. Only an authenticated receipt or confirmed submit response permits tightly scoped task-owned teardown; token revocation means this tool cannot re-read after submission. Before a task's final one-time submission, retrieve any existing task receipt; after formal submission the Token automatically expires and this tool will reject it. The original tester can permanently inspect Neon-confirmed receipts in their own ARE task webpage. No access to other projects or owner inbox.",
  inputSchema:z.object({task_token:token,submission_id:z.string().uuid().optional()}),annotations:TASK_READONLY
 },async ({task_token,submission_id})=>request("/v3/task/receipt",task_token,submission_id?{submission_id}:{}));
}

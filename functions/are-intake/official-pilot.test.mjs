import test from "node:test";
import assert from "node:assert/strict";
import {Script} from "node:vm";
import {officialPilotAction,PILOT_LIST_SQL,PILOT_MY_SQL,PILOT_CLAIM_SQL,PILOT_FORMAL_SQL,PILOT_SUBMIT_SQL} from "./official-pilot.mjs";
import {withOfficialPilotPage} from "./official-pilot-page.mjs";
import {unifiedTaskPrompt} from "./unified-task-prompt.mjs";
import {pipelinePage} from "./pipeline-page.mjs";
const session="ares_"+"A".repeat(43);
const cookie={"cookie":"are_tester="+session,"origin":"https://are.world2.co","content-type":"application/json"};
const req=(path,body,headers=cookie)=>new Request("https://are.world2.co"+path,{
 method:body===undefined?"GET":"POST",headers,
 ...(body===undefined?{}:{body:JSON.stringify(body)})});
const target={slug:"amap-maps",display_name:"高德地图 MCP",
 official_source_url:"https://lbs.amap.com/api/mcp-server/gettingstarted",
 transport_hint:"REMOTE_HTTP",auth_hint:"API_KEY",risk_level:"LOW",
 claim_expires_at:"2026-12-03T21:00:00Z",claim_id:"ab3b28c4-7a1a-4a1e-bcc2-fabc13e0ac19"};
test("Public discovery lane includes sourced targets without claiming official formal evidence",async()=>{
 const run=async sql=>{assert.equal(sql,PILOT_LIST_SQL);return {targets:[target]}};
 const r=await officialPilotAction("/v3/tester/pilot/targets",req("/v3/tester/pilot/targets"),run);
 assert.equal(r.status,200);
 assert.equal(r.data.verified,false);
 assert.equal(r.data.track,"OFFICIAL_MCP_DISCOVERY");
 assert.equal(r.data.targets.length,1);
});
test("Claim requires a tester browser session",async()=>{
 const r=await officialPilotAction("/v3/tester/pilot/claim",
  req("/v3/tester/pilot/claim",{slug:"amap-maps"},{}),async()=>{throw Error("no DB")});
 assert.equal(r.status,401);
});
test("Claim requires same-origin and never issues formal assessment credential",async()=>{
 const wrong=req("/v3/tester/pilot/claim",{slug:"amap-maps"},{cookie:cookie.cookie,origin:"https://evil.example"});
 const r=await officialPilotAction("/v3/tester/pilot/claim",wrong,async()=>{throw Error("no SQL")});
 assert.equal(r.status,403);
 let values;
 const valid=await officialPilotAction("/v3/tester/pilot/claim",
   req("/v3/tester/pilot/claim",{slug:"amap-maps"}),async(sql,args)=>{
    assert.equal(sql,PILOT_CLAIM_SQL);values=args;return target;
   });
 assert.equal(valid.status,200);
 assert.equal(values[1],"amap-maps");
 assert.equal(valid.data.not_full_assessment,true);
 assert.equal(valid.data.task_token,undefined);
 assert.match(valid.data.instructions,/not|NOT|32/);
 assert.equal(valid.data.instructions,unifiedTaskPrompt("OFFICIAL_PREFLIGHT",target));
 assert.match(valid.data.instructions,/REVIEW_PENDING/);
});
test("Preflight submission stores scoped unknown outcomes without inventing PASS",async()=>{
 let saved=null;
 const body={slug:"amap-maps",report:{
  connection_status:"AUTH_REQUIRED",transport_observed:"HTTP",tools_list_status:"BLOCKED_AUTH",
  observed_tool_names:[],evidence_links:["https://lbs.amap.com/api/mcp-server/gettingstarted"],
  notes:"Official endpoint requires an API key; actual tools/list not observed."}};
 const res=await officialPilotAction("/v3/tester/pilot/submit",req("/v3/tester/pilot/submit",body),
  async(sql,args)=>{assert.equal(sql,PILOT_SUBMIT_SQL);saved=JSON.parse(args[2]);return target});
 assert.equal(res.status,200);
 assert.equal(saved.scope,"DISCOVERY_NOT_32_CRITERIA");
 assert.equal(saved.independent_verification,"NOT_YET_REVIEWED");
 assert.equal(res.data.formal_32_check_complete,false);
});
test("Never collect API keys, Bearer secrets or private data in preflight reports",async()=>{
 const r=await officialPilotAction("/v3/tester/pilot/submit",
  req("/v3/tester/pilot/submit",{slug:"amap-maps",report:{
   connection_status:"CONNECTED",transport_observed:"HTTP",tools_list_status:"OBSERVED",
   observed_tool_names:["get_route"],evidence_links:[],
   notes:"Authorization: Bearer sk_"+"1".repeat(55)}}),
  async()=>{throw Error("no database write")}).catch(e=>e);
 assert.equal(r.code,"credentials_not_allowed_in_pilot_report");
});
test("Browser page integrates official claim UI and preserves formal task claim mechanism",()=>{
 const html=withOfficialPilotPage(pipelinePage());
 assert.match(html,/officialPilotSection/);
 assert.match(html,/正式评测任务/);
 assert.match(html,/OFFICIAL_MCP_DISCOVERY|官方 MCP 完整评测任务/);
 const js=html.match(/<script>([\s\S]*?)<\/script>/)[1];
 new Script(js);
 assert.match(js,/\/v3\/tester\/pilot\/claim/);
 assert.match(js,/\/v3\/tester\/claim/);
});
test("Preflight SQL is segregated from formal ARE eligibility and imposes 3-slot cap",()=>{
 assert.match(PILOT_CLAIM_SQL,/FOR UPDATE OF t SKIP LOCKED/);
 assert.match(PILOT_CLAIM_SQL,/private_assessment_tasks/);
 assert.match(PILOT_CLAIM_SQL,/report_at IS NULL/);
 assert.match(PILOT_CLAIM_SQL,/claim_expires_at/);
 assert.doesNotMatch(PILOT_CLAIM_SQL,/decision='ELIGIBLE'/);
});

test("Production handler exposes pilot listing and claim without owner bearer",async()=>{
 const {makeHandler}=await import("./index.mjs");
 const handler=makeHandler({sql:async (query,args)=>{
  if(query===PILOT_LIST_SQL)return {targets:[target]};
  if(query===PILOT_CLAIM_SQL)return target;
  throw Error("unhandled SQL "+query.slice(0,100));
 },env:{ARE_INTAKE_OWNER_HASH:"f".repeat(64)}});
 const listing=await handler(req("/v3/tester/pilot/targets",undefined,{}));
 assert.equal(listing.status,200);
 assert.equal((await listing.json()).targets.length,1);
 const claim=await handler(req("/v3/tester/pilot/claim",{slug:"amap-maps"}));
 assert.equal(claim.status,200);
 const body=await claim.json();
 assert.equal(body.target.slug,"amap-maps");
 assert.equal(body.not_full_assessment,true);
});
test("Production board actually renders claimable pilot lane",async()=>{
 const {makeHandler}=await import("./index.mjs");
 const handler=makeHandler({sql:async()=>{throw Error("no SQL")},env:{}});
 const html=await (await handler(req("/v3/board",undefined,{}))).text();
 assert.match(html,/官方 MCP 完整评测任务/);
 assert.match(html,/\/v3\/tester\/pilot\/claim/);
});
test("official service formal claim uses the original 32-check task contract, not a five-step pseudo report",async()=>{
 const task={
  id:"11111111-2222-4333-8444-555555555555",
  cohort_id:"ARE-OFFICIAL-20261202",repository_key:"official/amap-maps",
  assignee_id:"tester_abcdefgh12345678",
  plan_snapshot:{version:"are.test-plan.v3",source_kind:"OFFICIAL_PROVIDER",
   official_slug:"amap-maps",official_source_url:target.official_source_url,
   official_display_name:target.display_name,
   runtime_endpoint:"https://mcp.amap.com/mcp",auth_mode:"API_KEY",risk_level:"LOW",declared_tool_count:0}
 };
 const response=await officialPilotAction("/v3/tester/pilot/formal",req("/v3/tester/pilot/formal",{slug:"amap-maps"}),
  async(sql,args)=>{
   assert.equal(sql,PILOT_FORMAL_SQL);
   assert.equal(args[1],"amap-maps");
   assert.match(args[2],/^[0-9a-f]{64}$/);
   return task;
  });
 assert.equal(response.status,200);
 assert.equal(response.data.task.cohort_id,"ARE-OFFICIAL-20261202");
 assert.match(response.data.task_token,/^aret_[A-Za-z0-9_-]{43}$/);
 const prompt=response.data.instructions;
 assert.match(prompt,/ARE 独立 MCP 全面评测/);
 assert.match(prompt,/高德地图 MCP/);
 assert.match(prompt,/https:\/\/lbs\.amap\.com/);
 assert.match(prompt,/are_get_evidence_contract/);
 assert.match(prompt,/are_get_criteria/);
 assert.match(prompt,/are_submit_assessment/);
 assert.match(prompt,/source_revision:HOSTED_SOURCE_NOT_ATTESTED/);
 assert.doesNotMatch(prompt,/https:\/\/github\.com\/official\/amap-maps/);
 assert.match(PILOT_FORMAL_SQL,/private_evaluation_target_catalog/);
 assert.match(PILOT_FORMAL_SQL,/FOR UPDATE OF o SKIP LOCKED/);
 assert.match(PILOT_FORMAL_SQL,/count\(\*\).*private_assessment_tasks/);
});
test("official formal endpoint requires the user's own browser session, same origin and exact claim shape",async()=>{
 const noSession=await officialPilotAction("/v3/tester/pilot/formal",
  req("/v3/tester/pilot/formal",{slug:"amap-maps"},{}),async()=>{throw Error("db accessed")});
 assert.equal(noSession.status,401);
 const badOrigin=await officialPilotAction("/v3/tester/pilot/formal",
  req("/v3/tester/pilot/formal",{slug:"amap-maps"},{cookie:cookie.cookie,origin:"https://evil.example"}),async()=>{throw Error("db accessed")});
 assert.equal(badOrigin.status,403);
 await assert.rejects(officialPilotAction("/v3/tester/pilot/formal",
  req("/v3/tester/pilot/formal",{slug:"amap-maps",owner:true}),
  async()=>{throw Error("db accessed")}),/invalid_official_formal_claim/);
});

test("Official formal retest has server-derived lineage and requires a review decision after submission",()=>{
 assert.match(PILOT_FORMAL_SQL,/retest_of/);
 assert.match(PILOT_FORMAL_SQL,/latest\.decision=\x27NEEDS_RETEST\x27/);
 assert.match(PILOT_FORMAL_SQL,/prior_task\.repository_key='official\/'\|\|o\.slug/);
 assert.match(PILOT_FORMAL_SQL,/CASE WHEN latest\.decision=\x27NEEDS_RETEST\x27/);
 assert.match(PILOT_FORMAL_SQL,/latest ON TRUE WHERE/);
});

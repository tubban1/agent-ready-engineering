import test from "node:test";
import assert from "node:assert/strict";
import {Script} from "node:vm";
import {unifiedTaskPrompt,unifiedTaskPromptBrowserSource} from "./unified-task-prompt.mjs";
import {pipelinePage} from "./pipeline-page.mjs";
import {withOfficialPilotPage} from "./official-pilot-page.mjs";

const amap={
 slug:"amap-maps",display_name:"高德地图 MCP",
 official_source_url:"https://lbs.amap.com/api/mcp-server/gettingstarted",
 documented_endpoint:"https://mcp.amap.com/mcp",repository_key:null,
 transport_hint:"REMOTE_HTTP",auth_hint:"API_KEY",risk_level:"LOW",
 purpose:"地理编码、POI、路线可复核性及独立地理结果"
};

const task={
 repository_key:"jina-ai/MCP",
 id:"a4b7045a-a500-48ea-930e-1d740774de99",
 assignee_id:"external-tester",
 plan_snapshot:{runtime_endpoint:"https://mcp.jina.ai/v1",auth_mode:"API_KEY"}
};
const token="aret_"+"A".repeat(43);
const plan={estimated_minutes:120,tool_count:12};

test("both tracks use one evidence and authorization baseline, with stage-specific output",()=>{
 const pilot=unifiedTaskPrompt("OFFICIAL_PREFLIGHT",amap);
 const formal=unifiedTaskPrompt("FORMAL_ASSESSMENT",task,token,plan);
 for(const phrase of ["ARE 统一 MCP 评测流程","通用规则：","授权规则：","交付规则："]){
   assert.ok(pilot.includes(phrase),phrase);
   assert.ok(formal.includes(phrase),phrase);
 }
 assert.match(pilot,/高德地图 MCP/);
 assert.match(pilot,/https:\/\/mcp\.amap\.com\/mcp/);
 assert.match(pilot,/阶段 1\/4/);
 assert.match(pilot,/BLOCKED_AUTH/);
 assert.match(pilot,/initialize/);
 assert.match(pilot,/tools\/list/);
 assert.match(pilot,/REVIEW_PENDING/);
 assert.match(pilot,/正式32项 Task Token：当前阶段不颁发/);
 assert.doesNotMatch(pilot,/aret_[A-Za-z0-9_-]{43}/);
 assert.match(formal,/正式 ARE 独立评测/);
 assert.match(formal,/are_get_task/);
 assert.match(formal,/are_get_evidence_contract/);
 assert.match(formal,/are_get_criteria/);
 assert.match(formal,/are_request_authorization/);
 assert.match(formal,/are_record_provider_handoff/);
 assert.match(formal,/are_validate_assessment/);
 assert.match(formal,/are_submit_assessment/);
 assert.match(formal,/MATURITY_NOT_ESTABLISHED|NOT_TESTED/);
 assert.ok(formal.includes(token));
});
test("official-only services may lack a verified GitHub repository without fake repo identities",()=>{
 const prompt=unifiedTaskPrompt("OFFICIAL_PREFLIGHT",amap);
 assert.match(prompt,/官方仓库未核实/);
 assert.doesNotMatch(prompt,/github\.com\/null/);
 assert.match(prompt,/不能获得 32 项 PASS/);
 assert.throws(()=>unifiedTaskPrompt("FORMAL_ASSESSMENT",task,null,plan),/formal_task_context_missing/);
 assert.throws(()=>unifiedTaskPrompt("RANDOM",task),/unknown_are_task_stage/);
});
test("generated production pages embed the same generator and compile as browser JavaScript",()=>{
 const html=pipelinePage();
 const combined=withOfficialPilotPage(html);
 const extract=x=>x.match(/<script>([\s\S]*?)<\/script>/)?.[1]??"";
 assert.ok(extract(combined).length>10000);
 new Script(extract(html));
 new Script(extract(combined));
 assert.match(extract(combined),/function unifiedTaskPrompt\(/);
 assert.match(extract(combined),/function formalPrompt\(/);
 assert.match(extract(combined),/unifiedTaskPrompt\('OFFICIAL_PREFLIGHT',p\)/);
 assert.match(extract(combined),/unifiedTaskPrompt\('FORMAL_ASSESSMENT',task,secret,plan\)/);
 assert.equal(extract(combined).match(/function unifiedTaskPrompt\(/g)?.length,1);
 assert.match(combined,/官方 MCP 完整评测任务/);
 assert.match(combined,/正式评测任务/);
 assert.match(combined,/\/v3\/tester\/pilot\/submit/);
 assert.match(combined,/\/v3\/tester\/claim/);
});
test("browser source is generated exclusively from the canonical module",()=>{
 const src=unifiedTaskPromptBrowserSource();
 new Script(src);
 assert.match(src,/function formalPrompt\(/);
 assert.match(src,/function unifiedTaskPrompt\(/);
});
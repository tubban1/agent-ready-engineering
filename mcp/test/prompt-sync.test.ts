import {test} from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {spawnSync} from "node:child_process";
import {resolve} from "node:path";
import {fileURLToPath} from "node:url";
import {loadFramework} from "../src/data.js";
import {parseAssessment} from "../src/assessment.js";

const root=resolve(fileURLToPath(new URL("../..",import.meta.url)));
const read=(name:string)=>readFileSync(resolve(root,name),"utf8");
const source=JSON.parse(read("data/are-evaluation-prompts.json"));
const generated=[
  "public/index.html",
  "docs/prompts/channels/WEBSITE_GENERAL_EVALUATION.md",
  "docs/prompts/SELF_EVALUATE_MCP.md",
  "docs/prompts/SELF_EVALUATE_MCP.zh.md",
  "docs/prompts/INDEPENDENT_MCP_EVALUATION.md",
  "docs/prompts/INDEPENDENT_MCP_EVALUATION.zh.md",
  "docs/prompts/MAINTAINER_RETEST_MCP.md",
  "docs/prompts/MAINTAINER_RETEST_MCP.zh.md"
];
const requirements=["are_get_assessment_scope","MCP_V55","NATIVE_PILOT","ADOPTER","are_begin_assessment","are_get_evidence_contract","are_validate_assessment","are_submit_assessment","UNKNOWN","NOT_TESTED","BLOCKED_AUTH","NOT_APPLICABLE"];
test("all eight copies match the single source, not independent hand edits",()=>{
 const out=spawnSync(process.execPath,["scripts/sync-are-evaluation-prompts.mjs","--check"],
   {cwd:root,encoding:"utf8"});
 assert.equal(out.status,0,(out.stdout||"")+(out.stderr||""));
 assert.deepEqual(Object.keys(source.roles).sort(),["independent","retest","self","website"]);
});
test("every generated prompt includes scoped profiles and evidence boundaries",()=>{
 for(const path of generated){
   const data=read(path);
   for(const token of requirements)assert.ok(data.includes(token),path+": missing "+token);
 }
});
test("homepage and website reference are both generated from the canonical prompt",()=>{
 const html=read("public/index.html");
 assert.match(html,/<textarea id="evaluationPrompt"/);
 assert.match(html,/https:\/\/are.world2.co\/mcp/);
 assert.match(html,/NATIVE_PILOT/);
 assert.match(read("docs/prompts/channels/WEBSITE_GENERAL_EVALUATION.md"),/ARE_PROMPT_AUTOGEN_START/);
 assert.ok(!source.common.en.includes("are.fde.fan"));
});
test("current prompts preserve unknown status and private submission",()=>{
 for(const lang of ["en","zh"]){const common=source.common[lang];for(const token of requirements)assert.ok(common.includes(token),token);assert.doesNotMatch(common,/are_score_mcp|are_assess_scenario|are_local_mcp_audit_guide/);}
 assert.match(source.common.en,/UNKNOWN, NOT_TESTED and BLOCKED_AUTH are not FAIL/);
 assert.match(source.common.zh,/不等于 FAIL/);
 assert.match(source.common.en,/No credentials, unauthorized effects, automatic public release/);
});
test("T07's actual machine parser accepts emoji result states, not prose status values",()=>{
  const allowed=loadFramework().values.check_result;
  assert.deepEqual([...allowed],["✅","❌","➖"]);
  const rows=["✅","❌","➖","NOT_VERIFIED"].map(result=>
    "| L1-V1 | value | "+result+" | inspected | evidence/check.md |");
  for(let i=0;i<rows.length;i++){
    const parsed=parseAssessment(rows[i]!);
    assert.equal(parsed.rows[0]?.result,["✅","❌","➖","NOT_VERIFIED"][i]);
    assert.equal(allowed.includes(parsed.rows[0]!.result),i<3);
  }
});

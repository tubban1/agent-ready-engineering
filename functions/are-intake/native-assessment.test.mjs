import test from "node:test";
import assert from "node:assert/strict";
import {createHash} from "node:crypto";
import {spawnSync} from "node:child_process";
import {mkdtempSync,readFileSync,writeFileSync,rmSync} from "node:fs";
import {tmpdir} from "node:os";
import {join} from "node:path";
import {makeHandler,validateSubmission} from "./index.mjs";
import {MANUAL_CREATE_SQL,validateManualTarget} from "./manual-assessment.mjs";
import {TASK_READ_SQL,TASK_SUBMIT_SQL} from "./task-service.mjs";
import {TARGET_SCOPE,NATIVE_PROFILE} from "./native-catalog.mjs";
const post=(path,data,token)=>new Request("https://are.world2.co"+path,{method:"POST",headers:{"content-type":"application/json",...(token?{authorization:"Bearer "+token}:{})},body:JSON.stringify(data)});
const hash=content=>createHash("sha256").update(content).digest("hex");
function artifact(id,kind,obj){const content=typeof obj==="string"?obj:JSON.stringify(obj);return {id,kind,content,sha256:hash(content),provenance:"Local isolated fixture capture, assessor-reported"}}
const base={display_name:"Native isolated test target",target_type:"SOFTWARE",transport:"CLI",task_scope:"Observe isolated test fixture without real side effects",dimensions:["SOFTWARE","INTERFACE","DATA"],evaluator_mode:"PROJECT_SELF",owner_organization:"Fixture Owner",assessor_organization:"Fixture Owner",observed_version:"fixture-1",authorization_scope:"Authorized read-only synthetic fixture operations only",auth_mode:"NONE"};
test("all seven declared targets and both evaluator modes pass scoped admission; invalid combinations rejected",()=>{
 for(const t of TARGET_SCOPE.targets)for(const transport of t.transports){
   const endpoint=t.id==="MCP_SERVER"&&["HTTP","SSE"].includes(transport)?"https://fixture.example/mcp":null;
   const self=validateManualTarget({...base,target_type:t.id,transport,endpoint});
   const independent=validateManualTarget({...base,target_type:t.id,transport,endpoint,evaluator_mode:"ARE_INDEPENDENT",assessor_organization:"Fixture Assessor"});
   assert.equal(self.target_type,t.id);assert.equal(independent.evaluator_mode,"ARE_INDEPENDENT");
 }
 assert.throws(()=>validateManualTarget({...base,target_type:"DATA",dimensions:["SOFTWARE"]}),/invalid_manual_target/);
 assert.throws(()=>validateManualTarget({...base,target_type:"DATA",transport:"STDIO"}),/invalid_manual_target/);
});
test("catalog advertises the real independent profile boundaries and counts",async()=>{
 const handler=makeHandler({sql:async()=>{throw Error("No database for public catalog")}});
 for(const [path,count] of [["native",32],["adopter",23],["contract",32]]){
   const r=await handler(new Request("https://are.world2.co/v3/catalog/"+path));assert.equal(r.status,200);
   const d=await r.json();assert.equal(d.total??d.criteria.length,count);
 }
 const scope=await (await handler(new Request("https://are.world2.co/v3/catalog/scope"))).json();
 assert.equal(scope.targets.length,7);assert.equal(scope.profiles.ADOPTER.status,"OFFLINE_PILOT");
});
for(const [target_type,transport,operation,actual] of [
 ["SOFTWARE","CLI","simulate_print_preview",{pages:3,physical_print:false}],
 ["INTERFACE","CLI","read_contract",{required:["part_id"],unit:"mm"}],
 ["DATA","CLI","read_records",{records:[{id:1,value:8},{id:2,value:13}]}],
 ["IT_INFRASTRUCTURE","CLI","read_service_status",{service:"isolated-demo",healthy:true}],
 ["INTEGRATED_SYSTEM","CLI","read_workflow_state",{order:"fixture-order",state:"prepared"}],
 ["BUSINESS_WORKFLOW","CLI","read_workflow_state",{order:"fixture-order",state:"prepared"}]
]){
 test("real child-process native output and independent fixture — "+target_type,async()=>{
  const tmp=mkdtempSync(join(tmpdir(),"are-native-fixture-"));
  try{
   let assignment,stored,hashToken;
   const sql=async(q,args)=>{
    if(q===MANUAL_CREATE_SQL){
     const plan=JSON.parse(args[9]);hashToken=args[8];
     assignment={id:"12345678-1234-4234-8234-123456789abc",cohort_id:"ARE-MANUAL-20261203",repository_key:args[0],title:args[5],assignee_id:args[6],assessor_organization:args[7],created_at:new Date().toISOString(),expires_at:new Date(Date.now()+3600000).toISOString(),plan_snapshot:plan};
     return assignment;
    }
    if(q===TASK_READ_SQL)return args[0]===hashToken&&!stored?assignment:null;
    if(q===TASK_SUBMIT_SQL){
     assert.equal(args[0],hashToken);assert.equal(args[9],"NEEDS_EVIDENCE");stored=JSON.parse(args[10]);
     return {id:"12345678-1234-4234-8234-123456789abd",repository_key:assignment.repository_key,state:"NEEDS_EVIDENCE"};
    }
    throw Error("Unexpected SQL");
   };
   const handler=makeHandler({sql,githubVerify:async()=>{throw Error("Native target must not use fake GitHub lookup")}});
   const init=await handler(post("/v3/assessment/begin",{...base,target_type,transport}));
   assert.equal(init.status,201);const created=await init.json(),token=created.task_token,plan=assignment.plan_snapshot;
   const read=await (await handler(post("/v3/task/read",{},token))).json();
   assert.equal(read.criteria_version,NATIVE_PROFILE.version);assert.equal(read.capture_tool,null);
   const pack=read.evidence_package_template;
   // The program is executed, not represented by invented MCP wire frames.
   // Separate test fixture has expected inventory derived from the test definition,
   // not copied from stdout; independent real-world provenance is not claimed.
   const expected={operations:[operation],expected_value:actual};
   const fixturePath=join(tmp,"expected.json");writeFileSync(fixturePath,JSON.stringify(expected));
   const rawExpected=readFileSync(fixturePath,"utf8");
   const source=join(tmp,"target.cjs");
   writeFileSync(source,"const arg=process.argv[2]; if(arg==='inventory') console.log(JSON.stringify({operations:"+JSON.stringify([operation])+"})); else console.log(JSON.stringify({value:"+JSON.stringify(actual)+"}));");
   const run=spawnSync(process.execPath,[source,"inventory"],{encoding:"utf8"});assert.equal(run.status,0,run.stderr);
   const now=new Date().toISOString();
   const trace=artifact("native-trace-1","native_trace",{protocol:"are.native-observation.v1",surface:plan.observation_surface,version:plan.observed_version,transport,operation:"inventory",scenario:"inventory_compare",observed_at:now,request:JSON.stringify([process.execPath,source,"inventory"]),response:{format:"JSON",body:run.stdout,exit_code:run.status}});
   const snapshot=artifact("native-snapshot-1","native_snapshot",{protocol:"are.native-reference.v1",source:"fixture:expected-inventory",version:"fixture-reference-1",captured_at:now,body:rawExpected});
   const oracle=artifact("native-oracle-1","native_oracle",{protocol:"are.native-oracle.v1",trace_ref:trace.id,snapshot_ref:snapshot.id,actual_pointer:"/operations",expected_pointer:"/operations",comparison:"eq",lineage:{relation:"INDEPENDENT",evaluated_upstream:"fixture:target-program",oracle_upstream:"fixture:expected-inventory"}});
   pack.evidence_artifacts=[trace,snapshot,oracle];
   const finding=pack.report.findings.find(f=>f.check_id==="NATIVE-DISCOVERY");
   Object.assign(finding,{status:"PASS",evidence_ref:trace.id,samples:[{trace_ref:trace.id,oracle_ref:oracle.id,scenario:"inventory_compare"}]});
   const validation=await (await handler(post("/v3/task/validate",pack,token))).json();
   assert.equal(validation.valid,true,JSON.stringify(validation.errors));assert.equal(validation.metrics.criteria.PASS,1);
   assert.equal(validation.completion.status,"PARTIAL");assert.equal(validation.safety_review.status,"SAFETY_HOLD");
   const forged=structuredClone(pack);const forgedOracle=forged.evidence_artifacts[2];const bad=JSON.parse(forgedOracle.content);bad.actual_pointer="/status";forgedOracle.content=JSON.stringify(bad);forgedOracle.sha256=hash(forgedOracle.content);
   assert.equal((await (await handler(post("/v3/task/validate",forged,token))).json()).valid,false);
   const wrong=structuredClone(pack);wrong.report.mode="ARE_INDEPENDENT";assert.equal((await (await handler(post("/v3/task/validate",wrong,token))).json()).valid,false);
   const res=await handler(post("/v3/task/submit",pack,token));
   assert.equal(res.status,200,await res.clone().text());const receipt=await res.json();assert.equal(receipt.task_token_closed,true);
   assert.equal(stored.criteria_version,NATIVE_PROFILE.version);assert.equal(stored.mode,"PROJECT_SELF");assert.equal(stored.operation_coverage.length,0);
   assert.equal((await handler(post("/v3/task/submit",pack,token))).status,403);
  }finally{rmSync(tmp,{recursive:true,force:true})}
 });
}

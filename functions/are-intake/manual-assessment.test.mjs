import test from "node:test";
import assert from "node:assert/strict";
import {createHash} from "node:crypto";
import {validateManualTarget,beginManualAssessment} from "./manual-assessment.mjs";
import {makeHandler,validateSubmission,PRODUCT_CHECKS} from "./index.mjs";
import {nativeCriteria,NATIVE_PROTOCOL} from "./native-assessment.mjs";
import {preflightAssessment} from "./evidence-validation.mjs";
import {taskAgentAction,TASK_READ_SQL} from "./task-service.mjs";
const base={display_name:"Local printer adapter",target_type:"SOFTWARE",evaluator_mode:"PROJECT_SELF",transport:"SOURCE_ONLY",task_scope:"Assess a read-only representative task",dimensions:["SOFTWARE","INTERFACE","DATA"],owner_organization:"Example Owner",assessor_organization:"Example Owner",observed_version:"1.0.0",authorization_scope:"Read-only authorized source review",auth_mode:"NONE"};
const post=(url,body,token)=>new Request("https://are.world2.co"+url,{method:"POST",headers:{"content-type":"application/json",...(token?{authorization:"Bearer "+token}:{})},body:JSON.stringify(body)});
test("manual target eligibility is not public batch eligibility",()=>{
 for(const [target_type,transport] of [["SOFTWARE","LOCAL"],["IT_INFRASTRUCTURE","SOURCE_ONLY"],["MCP_SERVER","STDIO"]]){
  const t=validateManualTarget({...base,target_type,transport});assert.equal(t.endpoint,null);
 }
 assert.throws(()=>validateManualTarget({...base,evaluator_mode:"ARE_INDEPENDENT"}),/evaluator_mode_owner_mismatch/);
 assert.equal(validateManualTarget({...base,evaluator_mode:"ARE_INDEPENDENT",assessor_organization:"External assessor"}).evaluator_mode,"ARE_INDEPENDENT");
});
test("public evidence catalog uses 32 criteria and no task token",async()=>{
 const res=await makeHandler({sql:async()=>{throw Error("Unexpected DB")}})(new Request("https://are.world2.co/v3/catalog/contract"));
 assert.equal(res.status,200);const v=await res.json();assert.equal(v.total,32);assert.deepEqual(v.criteria_machine_contract.map(c=>c.id),PRODUCT_CHECKS);
});
test("manual source review is archived as PARTIAL, not a synthetic runtime verdict",async()=>{
 let plan,key,assessor;
 const created=await beginManualAssessment(post("/v3/assessment/begin",base),async(_q,args)=>{
  plan=JSON.parse(args[9]);key=args[0];assessor=args[6];
  return {id:"manual-test",repository_key:key,assignee_id:assessor,plan_snapshot:plan};
 });
 const content="Actual authorized source snapshot: no runtime observation made.";
 const data={evidence_protocol:NATIVE_PROTOCOL,cohort_id:"ARE-MANUAL-20261203",repository_key:key,summary:"",recommendations:[],agent_tasks:[],tool_coverage:[],operation_coverage:[],test_blockers:[],effect_observations:[],source_binding:{verified:false,reason:"Source is not independently linked to a live build"},contact_route:{},test_metadata:{discovered_tool_count:0,minutes_used:0,auth_mode:"NONE",duration:{kind:"UNMEASURED",source:"UNKNOWN",active_minutes:null},applicability_facts:{}},
 evidence_artifacts:[{id:"source-doc",kind:"documentation",content,sha256:createHash("sha256").update(content).digest("hex"),provenance:"Authorized source review snapshot"}],
 report:{schema:"are.assessment.result.v3",mode:"PROJECT_SELF",track:"product",criteria_version:plan.criteria_version,maturity_level:null,certification:false,public_release_authorized:false,assessor:{id:assessor,organization:base.assessor_organization},target:{id:key,source_revision:plan.source_revision,observed_version:plan.observed_version,owner_organization:plan.owner_organization,source_kind:"MANUAL_TARGET",target_type:plan.target_type,transport:plan.transport,observation_surface:plan.observation_surface,task_scope:plan.task_scope,dimensions:plan.dimensions,endpoint:""},findings:nativeCriteria.map(({id:check_id})=>({check_id,status:"UNKNOWN",reason:"No authorized runtime observation",evaluator_mode:"PROJECT_SELF",evidence_class:"ASSESSOR_DECLARED_PROVENANCE_NOT_EXTERNALLY_ATTESTED"}))}};
 const opts={manualPlan:plan,assigneeId:assessor,organization:base.assessor_organization,repositoryKey:key,authMode:"NONE",baseValidate:validateSubmission};
 const v=preflightAssessment(data,opts);assert.equal(v.valid,true,JSON.stringify(v.errors));assert.equal(v.completion.status,"PARTIAL");
 const bad=structuredClone(data);bad.report.findings[0].status="PASS";assert.equal(preflightAssessment(bad,opts).valid,false);
 const wrong=structuredClone(data);wrong.report.target.observation_surface="https://other.example/mcp";assert.equal(preflightAssessment(wrong,opts).valid,false);
 const assignment={id:"manual-test",cohort_id:data.cohort_id,repository_key:key,assignee_id:assessor,assessor_organization:base.assessor_organization,plan_snapshot:plan,created_at:new Date().toISOString()};
 const response=await taskAgentAction("/v3/task/capture",post("/v3/task/capture",{},created.data.task_token),async q=>{assert.equal(q,TASK_READ_SQL);return assignment;},{validateSubmission,criteria:[]});
 assert.equal(response.status,403);
});

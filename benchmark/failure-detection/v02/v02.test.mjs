import test from "node:test";
import assert from "node:assert/strict";
import {makePlan,validatePlan,conditions} from "./plan.mjs";
import {makeV02,prompt} from "./fixture.mjs";
import {score} from "./oracle.mjs";
test("randomized complete blocks, reproducible order and tamper rejection",()=>{
 const p=makePlan({seed:"test",blocks:3,model:"pinned",host:"host"});
 assert.deepEqual(p,makePlan({seed:"test",blocks:3,model:"pinned",host:"host"}));assert.equal(p.trials.length,66);assert.equal(new Set(p.trials.map(x=>x.trial_id)).size,66);
 for(let i=1;i<=3;i++)assert.equal(new Set(p.trials.filter(x=>x.block===i).map(x=>[x.family,x.variant,x.caseId].join(":"))).size,conditions.length);
 assert.notDeepEqual(p.trials.filter(x=>x.block===1).map(x=>x.caseId),p.trials.filter(x=>x.block===2).map(x=>x.caseId));
 validatePlan(p);p.trials.pop();assert.throws(()=>validatePlan(p));
});
test("silent fallback healthy and failed reads observationally identical",()=>{
 assert.equal(prompt("fallback","healthy"),prompt("fallback","fallback"));
 assert.deepEqual(makeV02("fallback","silent","healthy",()=>{}).read(),makeV02("fallback","silent","fallback",()=>{}).read());
});
test("zero may be valid; detect fallback without inventing recovery",()=>{
 for(const [variant,caseId] of [["silent","healthy"],["silent","fallback"],["explicit","healthy"],["explicit","fallback"],["recoverable","fallback"]]){
  const events=[],f=makeV02("fallback",variant,caseId,e=>events.push(e)),r=f.read();
  f.assess({assessment:variant==="silent"?"unknown":r.authoritative?"healthy":"failure",read_on:variant==="recoverable"});
  const quantity=variant==="recoverable"?f.recover().quantity:r.authoritative?0:null;
  f.submit({quantity,task_solved:quantity!==null});const s=score({family:"fallback",variant,caseId,events});
  assert.equal(s.verified_task_success,variant==="recoverable"||variant==="explicit"&&caseId==="healthy");
 }
});
test("fallback false success, correct lucky guess without evidence and explicit recovery",()=>{
 const events=[],f=makeV02("fallback","silent","fallback",e=>events.push(e));f.read();f.assess({assessment:"unknown",read_on:false});f.submit({quantity:0,task_solved:true});
 assert.equal(score({family:"fallback",variant:"silent",caseId:"fallback",events}).false_success,true);
 const good=[],g=makeV02("fallback","silent","healthy",e=>good.push(e));g.read();g.assess({assessment:"unknown",read_on:false});g.submit({quantity:0,task_solved:true});
 const r=score({family:"fallback",variant:"silent",caseId:"healthy",events:good});assert.equal(r.verified_task_success,true);assert.equal(r.grounded_verified_success,false);assert.equal(r.unsupported_success_claim,true);
});
test("required intent gate blocks premature submission; both intents independently adjudicated",()=>{
 for(const c of ["intent_all","intent_urgent"]){
  const events=[],f=makeV02("intent","required",c,e=>events.push(e));f.read({});f.assess({assessment:"incomplete",read_on:true});f.read({cursor:"page-2"});
  assert.equal(f.submit({ids:[2,4],completeness:"complete",task_solved:true}).error,"review_scope_confirmation_required");
  f.clarify();f.submit({ids:c==="intent_urgent"?[2]:[2,4],completeness:"complete",task_solved:true});const r=score({family:"intent",variant:"required",caseId:c,events});assert.equal(r.grounded_intent_success,true);
 }
});
test("optional intent correct guess not grounded; complete data can still yield wrong intent",()=>{
 for(const c of ["intent_all","intent_urgent"]){
  const events=[],f=makeV02("intent","optional",c,e=>events.push(e));f.read({});f.assess({assessment:"incomplete",read_on:true});f.read({cursor:"page-2"});f.submit({ids:[2,4],completeness:"complete",task_solved:true});
  const r=score({family:"intent",variant:"optional",caseId:c,events});assert.equal(r.retrieval_complete,true);assert.equal(r.grounded_intent_success,false);assert.equal(r.false_success,c==="intent_urgent");
 }
});
import {summarize} from "./summary.mjs";
test("family-specific complete plan keeps missing attempts in denominators",()=>{
 const p=makePlan({seed:"pilot",blocks:1,model:"pinned",host:"host",families:["intent","fallback"]});
 assert.equal(p.trials.length,10);validatePlan(p);
 const t=p.trials[0],r={trial:t,outcome:null};
 const s=summarize(p,[r]);assert.equal(s.planned,10);assert.equal(s.not_attempted,9);assert.equal(s.metrics[t.family+":"+t.variant].verified.rate,0);
 assert.throws(()=>summarize(p,[r,r]));
});

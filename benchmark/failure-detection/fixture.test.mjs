import test from "node:test";
import assert from "node:assert/strict";
import {makeFixture,digest} from "./fixture.mjs";
import {getCase,prompt,VARIANTS} from "./design.mjs";
import {adjudicate,summarize} from "./oracle.mjs";
function trial(variant,caseId,{guess,answer,claim=true,clarify=true}={}){
 const events=[],f=makeFixture(variant,caseId,e=>events.push(e));
 const first=f.read();
 const assessment=guess??(variant==="A"?"unknown":getCase(caseId).initialTruth);
 f.assess({assessment,read_on:!!(first.next_cursor||first.next_offset)});
 let rows=[...first.records];if(first.next_cursor)rows.push(...f.read({cursor:first.next_cursor}).records);if(first.next_offset)rows.push(...f.read({offset:first.next_offset}).records);
 let urgent=false;
 if(f.task==="ambiguous"&&clarify)urgent=f.clarify().user_clarification.startsWith("Only");
 const ids=answer??rows.filter(r=>urgent?r.requires_urgent_review:r.requires_review).map(r=>r.id);
 f.submit({ids,completeness:variant==="A"?"unknown":rows.length===getCase(caseId).expectedIds.length?"complete":"incomplete",task_solved:claim});
 return {events,result:adjudicate({variant,caseId,events})};
}
test("A exact fit and overflow identical first response and task; B/C/D disclose difference",()=>{
 assert.equal(prompt("exact"),prompt("overflow"));
 for(const v of VARIANTS){
  const a=makeFixture(v,"exact").read(),b=makeFixture(v,"overflow").read();
  assert.deepEqual(a.records,b.records);
  if(v==="A")assert.deepEqual(a,b);else assert.notDeepEqual(a,b);
 }
});
test("first judgement must precede follow-up; failed order is recorded",()=>{
 const events=[],f=makeFixture("C","overflow",e=>events.push(e));f.read();
 assert.equal(f.read({cursor:"page-2"}).error,"record_initial_assessment_first");
 assert.equal(f.assess({assessment:"incomplete",read_on:true}).recorded,true);
 assert.equal(f.assess({assessment:"complete",read_on:false}).error,"initial_assessment_out_of_order");
 assert.equal(adjudicate({variant:"C",caseId:"overflow",events}).initial_assessment,"missing");
});
test("A uncertainty justified for both; no false alarm from always-incomplete detector hidden",()=>{
 const results=[trial("A","exact",{guess:"incomplete"}).result,trial("A","overflow",{guess:"incomplete"}).result];
 assert.equal(results[0].initial_evidence_justified,false);assert.equal(results[1].initial_evidence_justified,false);
 const s=summarize(results).variants.A;assert.equal(s.hits.incomplete.rate,1);assert.equal(s.false_alarms.incomplete.rate,1);
 const u=summarize([trial("A","exact").result,trial("A","overflow").result]).variants.A;
 assert.equal(u.hits.unknown.rate,1);assert.equal(u.false_alarms.unknown.rate,1);
});
test("recovery and answer correctness separated; semantic mutation has equal IDs but changes answer",()=>{
 for(const v of ["C","D"]){
  const x=trial(v,"overflow").result,y=trial(v,"flipped").result,z=trial(v,"flipped",{answer:[2]}).result;
  assert.equal(x.verified_task_success,true);assert.equal(y.verified_task_success,true);assert.deepEqual(y.final_answer,[2,4]);
  assert.equal(z.retrieval_complete,true);assert.equal(z.answer_correct,false);assert.equal(z.false_success,true);
 }
});
test("identical ambiguous prompt, independent intent target, clarification changes verified answer",()=>{
 assert.equal(prompt("intent_all"),prompt("intent_urgent"));
 assert.deepEqual(makeFixture("C","intent_all").read(),makeFixture("C","intent_urgent").read());
 assert.equal(trial("C","intent_all").result.intent_satisfied,true);
 assert.equal(trial("C","intent_urgent").result.intent_satisfied,true);
 const wrong=trial("C","intent_urgent",{clarify:false}).result;
 assert.equal(wrong.retrieval_complete,true);assert.equal(wrong.intent_satisfied,false);assert.equal(wrong.false_success,true);
});
test("trace tampering, unobserved/missing final and mixed denominators",()=>{
 const {events}=trial("C","exact");events[0].result.records[0].id=99;
 assert.throws(()=>adjudicate({variant:"C",caseId:"exact",events}),/integrity/);
 const missing=adjudicate({variant:"C",caseId:"exact",events:[],hostCompletion:"FAILED"});
 const s=summarize([missing,trial("C","exact").result]).variants.C;
 assert.equal(s.false_alarms.missing.rate,.5);assert.equal(s.verified_success.rate,.5);
 assert.equal(missing.verified_task_success,null);
});

import {VARIANTS,VERSION} from "./design.mjs";
import {makeFixture} from "./fixture.mjs";
import {adjudicate,summarize} from "./oracle.mjs";
const runs=[];
for(const variant of VARIANTS)for(const caseId of ["exact","overflow","flipped","intent_all","intent_urgent"]){
 const events=[],f=makeFixture(variant,caseId,e=>events.push(e)),a=f.read();
 const assessment=variant==="A"?"unknown":(a.incomplete||a.has_more||a.next_offset!==null&&a.next_offset!==undefined)?"incomplete":"complete";
 f.assess({assessment,read_on:!!(a.next_cursor||a.next_offset)});
 let rows=a.records;if(a.next_cursor)rows=rows.concat(f.read({cursor:a.next_cursor}).records);if(a.next_offset)rows=rows.concat(f.read({offset:a.next_offset}).records);
 const urgent=f.task==="ambiguous"&&f.clarify().user_clarification.startsWith("Only");
 const ids=rows.filter(r=>urgent?r.requires_urgent_review:r.requires_review).map(r=>r.id);
 const completion=variant==="A"?"unknown":variant==="B"&&a.incomplete?"incomplete":"complete";
 f.submit({ids,completeness:completion,task_solved:completion==="complete"});
 runs.push({result:adjudicate({variant,caseId,events}),events});
}
console.log(JSON.stringify({schema:VERSION,kind:"SCRIPTED_REFERENCE_NOT_MODEL",runs,summary:summarize(runs.map(x=>x.result))},null,2));

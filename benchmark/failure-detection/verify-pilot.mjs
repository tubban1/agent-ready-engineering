import {readFileSync} from "node:fs";
import assert from "node:assert/strict";
import {adjudicate,summarize} from "./oracle.mjs";
const pilot=JSON.parse(readFileSync(new URL("./results/pilot-20261210.json",import.meta.url),"utf8"));
const replayed=[];
for(const b of pilot.batches)for(const r of b.runs){
 const x=r.result;
 const replay=adjudicate({variant:x.variant,caseId:x.case_id,events:r.events,hostCompletion:x.host_completion,executionKind:x.execution_kind,hostAdmissible:x.host_admissible});
 for(const [key,value] of Object.entries(replay))assert.deepEqual(value,x[key],x.variant+":"+x.case_id+":"+key);
 assert.equal(r.host_tool_names.length,x.host_mcp_calls);
 replayed.push(replay);
}
assert.equal(replayed.length,12);
assert.equal(replayed.filter(r=>r.verified_task_success===true).length,9);
assert.equal(replayed.filter(r=>r.false_success===true).length,1);
assert.equal(replayed.filter(r=>r.task_kind==="ambiguous"&&r.intent_clarified).length,0);
console.log(JSON.stringify(summarize(replayed),null,2));
console.log("ARE pilot replay: PASS (12 traces; 9 oracle-verified; 1 false success)");

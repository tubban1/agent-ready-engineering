import {readFileSync} from "node:fs";
import assert from "node:assert/strict";
import {createHash} from "node:crypto";
import {validatePlan} from "./plan.mjs";
import {score} from "./oracle.mjs";
import {summarize} from "./summary.mjs";
const p=JSON.parse(readFileSync(new URL("./results/pilot-20261211.json",import.meta.url)));
validatePlan(p.plan);
assert.deepEqual(p.results.map(r=>r.trial),p.plan.trials);
for(const r of p.results){
 const t=r.trial;
 const trace=r.events.map(e=>JSON.stringify(e)+"\n").join("");
 assert.equal(createHash("sha256").update(trace).digest("hex"),r.trace_sha256);
 assert.deepEqual(score({family:t.family,variant:t.variant,caseId:t.caseId,events:r.events,hostCompletion:r.host_completion,hostAdmissible:r.host_admissible,executionKind:"REAL_MODEL"}),r.outcome);
}
assert.deepEqual(summarize(p.plan,p.results),p.summary);
assert.equal(p.results.length,10);
assert.equal(p.results.filter(r=>r.outcome.verified_task_success===true).length,7);
assert.equal(p.results.filter(r=>r.outcome.false_success===true).length,2);
console.log("ARE v0.2 pilot replay: PASS (10 planned and attempted; 7 correct outcomes; 2 false-success claims)");

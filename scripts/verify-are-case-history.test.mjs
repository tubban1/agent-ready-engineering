import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {verifyCaseHistory} from "./verify-are-case-history.mjs";
const manifest=JSON.parse(readFileSync("scripts/fixtures/solarstorm-history-protection.json","utf8"));
test("Original Solarstorm 39-check baseline remains immutable",()=>{
 assert.deepEqual(verifyCaseHistory(manifest),[]);
});
test("Changing baseline bytes is rejected",()=>{
 const err=verifyCaseHistory(manifest,path=>path===manifest.baseline.public_report?
  Buffer.from("mutated historical report"):readFileSync(path));
 assert.ok(err.some(e=>e.startsWith("historical_baseline_mutated")));
});
test("An unverified third-party replay cannot create an official score",()=>{
 const altered=structuredClone(manifest);
 altered.addenda.push({id:"fictional-replay",score_produced:true,status:"EXTERNAL_REPORT_AWAITING_RAW_EVIDENCE",
  report:manifest.baseline.public_report,machine:manifest.baseline.machine_case,current_criteria_version:"are.criteria.v5.4"});
 assert.ok(verifyCaseHistory(altered).includes("append_only_unverified_replay_must_not_create_score"));
});

import {readFileSync} from "node:fs";
import {resolve} from "node:path";
import {createHash} from "node:crypto";
import {fileURLToPath} from "node:url";
const root=resolve(fileURLToPath(new URL("..",import.meta.url)));
const sha=bytes=>createHash("sha256").update(bytes).digest("hex");
const load=p=>JSON.parse(readFileSync(resolve(root,p),"utf8"));
export function verifyCaseHistory(manifest,read=path=>readFileSync(resolve(root,path))){
 const problems=[];
 const baseline=manifest.baseline;
 if(!baseline||!Array.isArray(manifest.addenda))return ["missing_baseline_or_addenda"];
 for(const [path,key] of [[baseline.public_report,"public_report_sha256"],[baseline.machine_case,"machine_case_sha256"]]){
  try{if(sha(read(path))!==baseline[key])problems.push("historical_baseline_mutated:"+path)}
  catch{problems.push("historical_baseline_missing:"+path)}
 }
 const oldTotal=Object.values(baseline.original_counts||{}).reduce((a,b)=>a+b,0);
 if(oldTotal!==39)problems.push("historical_39_counts_invalid");
 const ids=new Set();
 for(const a of manifest.addenda){
  if(ids.has(a.id)||a.score_produced!==false||a.status!=="EXTERNAL_REPORT_AWAITING_RAW_EVIDENCE")problems.push("append_only_unverified_replay_must_not_create_score");
  ids.add(a.id);
  const m=JSON.parse(read(a.machine).toString("utf8"));
  if(m.original_case_id!==manifest.case_id||m.new_scoring?.status==="COMPLETE"||m.reassessment?.status!=="NOT_SCORED_MISSING_PRIMARY_EVIDENCE"||
      m.reassessment?.criteria_version!==a.current_criteria_version||m.reassessment?.product_checks!==32||
      m.deployed_source_binding!=="UNVERIFIED"||m.raw_requests_received!==false||
      m.certification!==false||m.original_scoring?.immutable!==true)
    problems.push("addendum_provenance_or_score_invalid:"+a.id);
  try{if(!read(a.report).length)problems.push("addendum_report_missing:"+a.id)}
  catch{problems.push("addendum_report_missing:"+a.id)}
 }
 return problems;
}
const current=fileURLToPath(import.meta.url);
if(process.argv[1]&&resolve(process.argv[1])===current){
 const m=load("scripts/fixtures/solarstorm-history-protection.json");
 const issues=verifyCaseHistory(m);
 if(issues.length){console.error(issues.join("\n"));process.exitCode=1}
 else console.log("PASS: immutable historical baseline + append-only non-scored external replay.");
}

// Execute an already saved complete randomized plan. No trial substitution or implicit retries.
import {spawnSync} from "node:child_process";
import {readFileSync,writeFileSync,mkdirSync,existsSync} from "node:fs";
import {resolve,join,relative} from "node:path";
import {fileURLToPath} from "node:url";
import {createHash} from "node:crypto";
import {validatePlan} from "./plan.mjs";
import {prompt} from "./fixture.mjs";
import {score} from "./oracle.mjs";
import {summarize} from "./summary.mjs";
const root=resolve(fileURLToPath(new URL("../../..",import.meta.url)));
const server=join(root,"mcp/test/fixtures/failure-detection-v02-server.mjs");
const [execute,planPath,outputPath]=process.argv.slice(2);
if(execute!=="--execute"||!planPath||!outputPath){console.log("Dry run. node benchmark/failure-detection/v02/run.mjs --execute PLAN.json NEW_PRIVATE_OUTPUT_DIR");process.exit(0);}
const plan=validatePlan(JSON.parse(readFileSync(planPath,"utf8")));
const host=spawnSync("codex",["--version"],{encoding:"utf8"}).stdout?.trim();
if(host!==plan.host)throw Error("Host version mismatch: "+host);
const revision=spawnSync("git",["-C",root,"rev-parse","HEAD"],{encoding:"utf8"}).stdout?.trim();
if(spawnSync("git",["-C",root,"status","--porcelain"],{encoding:"utf8"}).stdout?.trim()!=="")throw Error("Commit all source before executing");
const output=resolve(outputPath);mkdirSync(output,{mode:0o700});
const sha=p=>createHash("sha256").update(readFileSync(p)).digest("hex");
const sourceFiles=[server,...["design.mjs","fixture.mjs","oracle.mjs","v02/fixture.mjs","v02/oracle.mjs","v02/plan.mjs","v02/run.mjs","v02/summary.mjs"].map(f=>join(root,"benchmark/failure-detection",f)),join(root,"mcp/package-lock.json")];
const source_hashes=Object.fromEntries(sourceFiles.map(p=>[relative(root,p),sha(p)]));
writeFileSync(join(output,"plan.json"),JSON.stringify(plan,null,2)+"\n",{mode:0o600});
const results=[];
function persist(){writeFileSync(join(output,"summary.json"),JSON.stringify({schema:"are.failure-detection.run.v0.2",plan_sha256:plan.plan_sha256,planned:plan.trials.length,attempted:results.length,source_revision:revision,source_hashes,model_requested:plan.model,host,effort_requested:plan.effort,results,summary:summarize(plan,results)},null,2)+"\n",{mode:0o600});}
persist();
for(const t of plan.trials){
 const dir=join(output,t.trial_id);mkdirSync(dir,{mode:0o700});
 const trace=join(dir,"trace.jsonl"),start=new Date().toISOString(),t0=performance.now();
 const cmd=["exec","--ignore-user-config","--ephemeral","--sandbox","read-only","--skip-git-repo-check","-C",dir,"-c",'approval_policy="never"',"-c","model_reasoning_effort="+JSON.stringify(plan.effort),"-m",plan.model,"-c","mcp_servers.are_failure.command="+JSON.stringify(process.execPath),"-c","mcp_servers.are_failure.args="+JSON.stringify([server,t.family,t.variant,t.caseId,trace]),"--json",prompt(t.family,t.caseId)];
 const p=spawnSync("codex",cmd,{encoding:"utf8",timeout:120000,maxBuffer:12*1024*1024,input:""});
 const stdout=join(dir,"host.stdout.jsonl"),stderr=join(dir,"host.stderr.txt");
 writeFileSync(stdout,p.stdout||"",{mode:0o600});writeFileSync(stderr,p.stderr||"",{mode:0o600});
 let events=[],traceError=null;try{if(existsSync(trace))events=readFileSync(trace,"utf8").trim().split("\n").filter(Boolean).map(JSON.parse);}catch(e){traceError=String(e);}
 let usage=null,turnCompleted=false,other=[],calls=[],errors=[];
 for(const line of (p.stdout||"").split("\n")){
  let e;try{e=JSON.parse(line)}catch{continue}
  if(e.type==="turn.completed"){turnCompleted=true;usage=e.usage??null;}
  if(e.type==="turn.failed"||e.type==="error")errors.push(String(e.message??e.error?.message??e.type).slice(0,300));
  if(e.type==="item.completed"||e.type==="item.started"){
   const it=e.item||{};
   if(it.type==="mcp_tool_call"){
    if(it.server!=="are_failure")other.push(it.type+":"+it.server);
    else if(e.type==="item.completed")calls.push({tool:it.tool,arguments:it.arguments,status:it.status});
   }else if(["command_execution","file_change","web_search","image_view","collab_tool_call","dynamic_tool_call"].includes(it.type))other.push(it.type);
  }
 }
 const completion=p.error?.code==="ETIMEDOUT"?"TIMED_OUT":p.status===0&&turnCompleted?"COMPLETED":"FAILED";
 const hostAdmissible=!traceError&&other.length===0&&calls.length>0;
 let outcome=null,adjudication_error=null;
 try{outcome=score({family:t.family,variant:t.variant,caseId:t.caseId,events,hostCompletion:completion,executionKind:"REAL_MODEL",hostAdmissible});}catch(e){adjudication_error=String(e);}
 const r={trial:t,host_completion:completion,host_admissible:hostAdmissible,host_exit_code:p.status,host_usage:usage,host_calls:calls,host_other_tool_events:other,host_errors:errors,trace_error:traceError,adjudication_error,start,elapsed_ms:Math.round(performance.now()-t0),trace_sha256:existsSync(trace)?sha(trace):null,stdout_sha256:sha(stdout),stderr_sha256:sha(stderr),outcome};
 writeFileSync(join(dir,"result.json"),JSON.stringify(r,null,2)+"\n",{mode:0o600});
 results.push(r);persist();
 console.log(JSON.stringify({trial:t,family:t.family,condition:t.variant,case:t.caseId,completion,hostAdmissible,initial:outcome?.initial_assessment,answer:outcome?.final_answer??outcome?.answer,verified:outcome?.verified_task_success,grounded:outcome?.grounded_intent_success??outcome?.grounded_verified_success,false_success:outcome?.false_success,errors:errors.slice(0,1)}));
}
console.log("Private evidence:",output);

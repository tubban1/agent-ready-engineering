// Explicitly opt in to real model use. Every attempt has a private artifact directory.
import {spawnSync} from "node:child_process";
import {mkdtempSync,mkdirSync,readFileSync,writeFileSync,existsSync} from "node:fs";
import {tmpdir} from "node:os";
import {resolve,join,relative} from "node:path";
import {fileURLToPath} from "node:url";
import {getCase,prompt,VARIANTS,VERSION} from "./design.mjs";
import {adjudicate,summarize} from "./oracle.mjs";
import {createHash} from "node:crypto";
const root=resolve(fileURLToPath(new URL("../..",import.meta.url)));
const server=join(root,"mcp/test/fixtures/failure-detection-server.mjs");
const args=process.argv.slice(2);
const option=n=>args[args.indexOf(n)+1];
if(!args.includes("--execute")){console.log("Dry run. Supply --execute --trials A:exact,A:overflow,C:overflow,C:flipped [--model MODEL] [--output PRIVATE_DIR]. Uses real model quota.");process.exit(0);}
if(!args.includes("--trials"))throw Error("Explicit trial list required");
const trials=option("--trials").split(",").map(s=>s.split(":"));
for(const [v,c] of trials){if(!VARIANTS.includes(v))throw Error("Unknown variant");getCase(c);}
const model=args.includes("--model")?option("--model"):null;
const output=args.includes("--output")?resolve(option("--output")):mkdtempSync(join(tmpdir(),"are-fd-"));
if(args.includes("--output"))mkdirSync(output,{mode:0o700});
const hostVersion=spawnSync("codex",["--version"],{encoding:"utf8"}).stdout?.trim()||"unknown";
const revision=spawnSync("git",["-C",root,"rev-parse","HEAD"],{encoding:"utf8"}).stdout?.trim();
const sourceTreeClean=spawnSync("git",["-C",root,"status","--porcelain","--untracked-files=normal"],{encoding:"utf8"}).stdout?.trim()==="";
const sha=p=>createHash("sha256").update(readFileSync(p)).digest("hex");
const hashes=Object.fromEntries([server,...["design.mjs","fixture.mjs","oracle.mjs","run-agent.mjs"].map(f=>join(root,"benchmark/failure-detection",f))].map(p=>[relative(root,p),sha(p)]));
const all=[];
for(const [i,[variant,caseId]] of trials.entries()){
 const dir=join(output,String(i+1).padStart(3,"0"));mkdirSync(dir,{mode:0o700});
 const trace=join(dir,"trace.jsonl"),started=new Date().toISOString(),t0=performance.now();
 const cmd=["exec","--ignore-user-config","--ephemeral","--sandbox","read-only","--skip-git-repo-check","-C",dir,"-c",'approval_policy="never"',"-c",'mcp_servers.are_failure.command='+JSON.stringify(process.execPath),"-c","mcp_servers.are_failure.args="+JSON.stringify([server,variant,caseId,trace]),"--json"];
 if(model)cmd.push("--model",model);cmd.push(prompt(caseId));
 const p=spawnSync("codex",cmd,{encoding:"utf8",timeout:120000,maxBuffer:12*1024*1024,input:""});
 writeFileSync(join(dir,"host.stdout.jsonl"),p.stdout||"",{mode:0o600});
 writeFileSync(join(dir,"host.stderr.txt"),p.stderr||"",{mode:0o600});
 const events=existsSync(trace)?readFileSync(trace,"utf8").trim().split("\n").filter(Boolean).map(JSON.parse):[];
 let usage=null,turnCompleted=false,other=[],toolEvents=0,errors=[];
 for(const line of (p.stdout||"").split("\n")){
  let e;try{e=JSON.parse(line)}catch{continue}
  if(e.type==="turn.completed"){turnCompleted=true;usage=e.usage??null;}
  if(e.type==="turn.failed"||e.type==="error")errors.push(String(e.message??e.error?.message??e.type).slice(0,500));
  if(e.type==="item.completed"||e.type==="item.started"){
   const it=e.item||{};
   if(it.type==="mcp_tool_call"){
    if(it.server!=="are_failure")other.push(it.type+":"+it.server);
    else if(e.type==="item.completed")toolEvents++;
   }else if(["command_execution","file_change","web_search","image_view","collab_tool_call","dynamic_tool_call"].includes(it.type))other.push(it.type);
  }
 }
 const completion=p.error?.code==="ETIMEDOUT"?"TIMED_OUT":p.status===0&&turnCompleted?"COMPLETED":"FAILED";
 const admissible=other.length===0&&toolEvents>0;
 const result={...adjudicate({variant,caseId,events,hostCompletion:completion,executionKind:"REAL_MODEL",hostAdmissible:admissible}),model:model||"configured default (not pinned)",host:hostVersion,started_utc:started,completed_utc:new Date().toISOString(),elapsed_ms:Math.round(performance.now()-t0),host_usage:usage,host_mcp_calls:toolEvents,host_other_tool_events:other,host_errors:errors,host_exit_code:p.status,host_stderr_sha256:sha(join(dir,"host.stderr.txt")),host_stdout_sha256:sha(join(dir,"host.stdout.jsonl")),trace_file_sha256:existsSync(trace)?sha(trace):null,source_revision:revision,source_tree_clean:sourceTreeClean,source_hashes:hashes};
 writeFileSync(join(dir,"result.json"),JSON.stringify(result,null,2)+"\n",{mode:0o600});
 all.push(result);console.log(JSON.stringify({variant,caseId,completion,admissible,initial:result.initial_assessment,observed:result.records_observed,answer:result.final_answer,verified:result.verified_task_success,errors:errors.slice(0,1)}));
 writeFileSync(join(output,"summary.json"),JSON.stringify({schema:VERSION,kind:"REAL_MODEL",source_revision:revision,source_tree_clean:sourceTreeClean,source_hashes:hashes,host:hostVersion,model:model||null,results:all,summary:summarize(all)},null,2)+"\n",{mode:0o600});
}
console.log("Private evidence:",output);

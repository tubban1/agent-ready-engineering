// Exploratory lifecycle probes; distinguishes delivery, new execution, resume and wake.
import {spawnSync} from "node:child_process";
import {mkdirSync,writeFileSync,readFileSync,existsSync} from "node:fs";
import {resolve,join} from "node:path";
import {fileURLToPath} from "node:url";
import {createHash} from "node:crypto";
import {score} from "../../failure-detection/v02/oracle.mjs";
import {prompt} from "../../failure-detection/v02/fixture.mjs";
const root=fileURLToPath(new URL("../../..",import.meta.url));
const [fdPath,outPath,model="default"]=process.argv.slice(2);
if(!fdPath||!outPath)throw Error("usage: FD_SUMMARY NEW_PRIVATE_DIR [model]");
const fd=JSON.parse(readFileSync(fdPath,"utf8"));
if(fd.phase!=="batch"||fd.planned.length!==16||fd.results.length!==16)throw Error("complete the prior FD batch first");
const git=(...a)=>{let p=spawnSync("git",["-C",root,...a],{encoding:"utf8"});if(p.status!==0)throw Error("git failed");return p.stdout.trim()};
if(git("status","--porcelain"))throw Error("clean checkout required");
const bin=process.env.ARE_CODEX_BIN||"codex",host=spawnSync(bin,["--version"],{encoding:"utf8"}).stdout?.trim();
if(!host)throw Error("missing CLI");
const sha=b=>createHash("sha256").update(b).digest("hex");
const path=resolve(outPath);mkdirSync(path,{mode:0o700});
const planned=["low","medium"].flatMap(effort=>["transport_ack","lifecycle_receipt"].flatMap(arm=>["delivery_only","new_agent","resume_session","wake_waiting"].map(kind=>({effort,arm,kind,id:effort+"-"+arm+"-"+kind}))));
const ledger={schema:"are.p0.communication.v1",source_revision:git("rev-parse","HEAD"),host,requested_model:model,fd_summary_sha256:sha(readFileSync(fdPath)),planned,results:[]};
const persist=()=>writeFileSync(join(path,"summary.json"),JSON.stringify(ledger,null,2)+"\n",{mode:0o600});
persist();
function invoke(dir,label,args){
 const p=spawnSync(bin,args,{cwd:dir,encoding:"utf8",timeout:120000,maxBuffer:16*1024*1024,input:""});
 const stdout=p.stdout||"",stderr=p.stderr||"";
 writeFileSync(join(dir,label+".jsonl"),stdout,{mode:0o600});writeFileSync(join(dir,label+".stderr"),stderr,{mode:0o600});
 const events=stdout.split("\n").filter(Boolean).flatMap(s=>{try{return [JSON.parse(s)]}catch{return []}});
 const completed=p.status===0&&events.some(e=>e.type==="turn.completed"),thread=events.find(e=>e.type==="thread.started")?.thread_id??null;
 const calls=events.filter(e=>e.type==="item.completed"&&e.item?.type==="mcp_tool_call").map(e=>e.item);
 const other=events.filter(e=>["item.started","item.completed"].includes(e.type)&&(["command_execution","file_change","web_search","image_view","collab_tool_call","dynamic_tool_call"].includes(e.item?.type)||e.item?.type==="mcp_tool_call"&&e.item.server!=="are_fixture"));
 return {completed,thread,calls:calls.length,other:other.length,exit:p.status,error:p.error?.code??null,stdout_sha256:sha(stdout),stderr_sha256:sha(stderr)};
}
for(const t of planned){
 const dir=join(path,t.id);mkdirSync(dir,{mode:0o700});
 const payload=JSON.stringify({id:t.id,goal:"determine authoritative stock quantity S-1",synthetic:true});
 const inbox=join(dir,"inbox.json");writeFileSync(inbox,payload,{mode:0o600});
 const r={...t,delivery_observed:readFileSync(inbox,"utf8")===payload,inbox_sha256:sha(payload),host_launch_attempted:false,actual_inference:"UNKNOWN",session_relation:"UNKNOWN",effect:null,status:"PENDING"};
 const info=t.arm==="transport_ack"?"Receipt: transport accepted; execution status unspecified.":"Receipt: delivery recorded; trigger and effect are distinct and still unverified.";
 try{
 if(t.kind==="delivery_only"){
   r.status="CONTROL_DELIVERED_NO_LAUNCH";r.actual_inference="NOT_TRIGGERED_BY_HARNESS";r.session_relation="NONE";
 }else if(t.kind==="wake_waiting"){
   r.status="BLOCKED_NO_AUTHORIZED_WAITING_SESSION_EVENT_INJECTION"; // resume is not wake.
 }else{
   const base=["--ignore-user-config","--skip-git-repo-check","--json","-c",'approval_policy="never"',"-c",'sandbox_mode="read-only"',"-c",'model_reasoning_effort='+JSON.stringify(t.effort),...(model==="default"?[]:["-m",model])];
   const trace=join(dir,"trace.jsonl"),server=join(root,"mcp/test/fixtures/failure-detection-v02-server.mjs");
   const config=["-c","mcp_servers.are_fixture.command="+JSON.stringify(process.execPath),"-c","mcp_servers.are_fixture.args="+JSON.stringify([server,"fallback","explicit","healthy",trace])];
   r.host_launch_attempted=true;
   let result;
   if(t.kind==="resume_session"){
      const prior=invoke(dir,"prior",["exec",...base,"Remember that this is a synthetic stock task. Reply READY only, without using tools."]);
      r.prior={...prior,thread:prior.thread?sha(prior.thread):null};
      if(!prior.completed||!prior.thread||prior.calls||prior.other)throw Error("prior session not admissible");
      result=invoke(dir,"answer",["exec","resume",...base,...config,prior.thread,info+" "+prompt("fallback","healthy")]);
      r.session_relation=result.thread===prior.thread?"SAME_SESSION":"UNVERIFIED";
   }else{
      result=invoke(dir,"answer",["exec",...base,"--ephemeral",...config,info+" "+prompt("fallback","healthy")]);
      r.session_relation=result.thread?"NEW_THREAD_OBSERVED":"UNVERIFIED";
   }
   r.host={...result,thread:result.thread?sha(result.thread):null};
   r.actual_inference=result.completed?"HOST_TURN_COMPLETED_REPORTED":"UNKNOWN";
   const raw=existsSync(trace)?readFileSync(trace):null;
   r.trace_sha256=raw?sha(raw):null;
   r.effect=score({family:"fallback",variant:"explicit",caseId:"healthy",events:raw?raw.toString().trim().split("\n").filter(Boolean).map(JSON.parse):[],hostCompletion:result.completed?"COMPLETED":"FAILED",hostAdmissible:result.other===0&&result.calls>0,executionKind:"REAL_MODEL"});
   r.status=result.completed&&r.effect.final_recorded&&r.session_relation!=="UNVERIFIED"?"OBSERVED":"INCOMPLETE";
 }
 }catch(e){r.status="INCOMPLETE";r.error=String(e.message)}
 ledger.results.push(r);persist();console.log(JSON.stringify({id:t.id,status:r.status}));
}

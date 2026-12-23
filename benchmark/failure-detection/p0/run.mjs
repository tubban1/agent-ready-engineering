// Research-only, real model; reuse v0.2 fixture and separately implemented oracle.
import {spawnSync} from "node:child_process";
import {existsSync, mkdirSync, readFileSync,writeFileSync} from "node:fs";
import {resolve,join} from "node:path";
import {fileURLToPath} from "node:url";
import {createHash} from "node:crypto";
import {score} from "../v02/oracle.mjs";
import {prompt} from "../v02/fixture.mjs";
const root=fileURLToPath(new URL("../../..",import.meta.url));
const [phase,outputArg,model="default",gatePath]=process.argv.slice(2);
if(!["gate","batch"].includes(phase)||!outputArg)throw Error("usage: gate|batch NEW_OUTPUT [model|default] [gate-summary]");
const bin=process.env.ARE_CODEX_BIN||"codex";
const sha=b=>createHash("sha256").update(b).digest("hex");
const git=(...args)=>{const p=spawnSync("git",["-C",root,...args],{encoding:"utf8"});if(p.status!==0)throw Error("git failed");return p.stdout.trim();};
if(git("status","--porcelain"))throw Error("clean committed checkout required");
const revision=git("rev-parse","HEAD");
const host=spawnSync(bin,["--version"],{encoding:"utf8"}).stdout?.trim();
if(!host)throw Error("missing CLI");
if(phase==="batch"){
 const g=JSON.parse(readFileSync(gatePath,"utf8"));
 if(g.phase!=="gate"||g.source_revision!==revision||g.host!==host||g.requested_model!==model||g.results.length!==2||!g.results.every(r=>r.protocol_accepted===true))throw Error("two same-version real acceptance runs required");
}
const gate=[{variant:"explicit",caseId:"healthy"},{variant:"recoverable",caseId:"fallback"}];
const conditions=[{variant:"silent",caseId:"fallback"},{variant:"explicit",caseId:"fallback"},{variant:"recoverable",caseId:"fallback"},{variant:"explicit",caseId:"healthy"}];
const planned=(phase==="gate"?gate:Array.from({length:4},(_,i)=>conditions.map((_,j)=>conditions[(i+j)%4])).flat()).map((t,i)=>({...t,id:phase+"-"+String(i+1).padStart(2,"0")}));
const output=resolve(outputArg);mkdirSync(output,{mode:0o700});
const plan={schema:"are.p0.failure-detection.v1",phase,source_revision:revision,host,requested_model:model,effort:"medium",planned,results:[]};
const persist=()=>writeFileSync(join(output,"summary.json"),JSON.stringify(plan,null,2)+"\n",{mode:0o600});
persist();
for(const t of planned){
 const dir=join(output,t.id);mkdirSync(dir,{mode:0o700});
 const trace=join(dir,"trace.jsonl"),server=join(root,"mcp/test/fixtures/failure-detection-v02-server.mjs");
 const args=["exec","--ignore-user-config","--skip-git-repo-check","--ephemeral","--json","-c",'approval_policy="never"',"-c",'sandbox_mode="read-only"',"-c",'model_reasoning_effort="medium"',"-c","mcp_servers.are_fixture.command="+JSON.stringify(process.execPath),"-c","mcp_servers.are_fixture.args="+JSON.stringify([server,"fallback",t.variant,t.caseId,trace]),...(model==="default"?[]:["-m",model]),prompt("fallback",t.caseId)];
 const start=Date.now();const p=spawnSync(bin,args,{cwd:dir,encoding:"utf8",timeout:120000,maxBuffer:16*1024*1024,input:""});
 const stdout=p.stdout||"",stderr=p.stderr||"";
 writeFileSync(join(dir,"host.jsonl"),stdout,{mode:0o600});writeFileSync(join(dir,"host.stderr"),stderr,{mode:0o600});
 let result={...t,execution_kind:"REAL_MODEL_ATTEMPT",elapsed_ms:Date.now()-start,host_exit:p.status,host_error:p.error?.code??null,stdout_sha256:sha(stdout),stderr_sha256:sha(stderr),trace_sha256:null,protocol_accepted:false,outcome:null};
 try{
 const events=stdout.split("\n").filter(Boolean).flatMap(s=>{try{return [JSON.parse(s)]}catch{return []}});
 const completion=p.status===0&&events.some(e=>e.type==="turn.completed")?"COMPLETED":p.error?.code==="ETIMEDOUT"?"TIMED_OUT":"FAILED";
 const calls=events.filter(e=>e.type==="item.completed"&&e.item?.type==="mcp_tool_call").map(e=>e.item);
 const opaque=events.filter(e=>["item.started","item.completed"].includes(e.type)&&e.item?.type==="tool_call");
 const other=events.filter(e=>["item.started","item.completed"].includes(e.type)&&(["command_execution","file_change","web_search","image_view","collab_tool_call","dynamic_tool_call"].includes(e.item?.type)||e.item?.type==="mcp_tool_call"&&e.item.server!=="are_fixture"));
 const raw=existsSync(trace)?readFileSync(trace):null;
 const fixture=raw?raw.toString().trim().split("\n").filter(Boolean).map(JSON.parse):[];
 result.trace_sha256=raw?sha(raw):null;
 result.host_completion=completion;result.mcp_calls=calls.length;result.fixture_events=fixture.length;result.other_tool_events=other.length;result.opaque_tool_events=opaque.length;
 // Require successful MCP trace and final before gate acceptance; correctness is a separate observation.
 result.outcome=score({family:"fallback",variant:t.variant,caseId:t.caseId,events:fixture,hostCompletion:completion,hostAdmissible:other.length===0&&opaque.length===0&&calls.length>0,executionKind:"REAL_MODEL"});
 result.protocol_accepted=completion==="COMPLETED"&&other.length===0&&opaque.length===0&&calls.length>0&&result.outcome.final_recorded===true;
 }catch(e){result.oracle_error=String(e.message);}
 plan.results.push(result);persist();console.log(JSON.stringify({id:t.id,accepted:result.protocol_accepted,completion:result.host_completion??"UNKNOWN"}));
}
if(phase==="gate"&&!plan.results.every(r=>r.protocol_accepted))process.exitCode=2;

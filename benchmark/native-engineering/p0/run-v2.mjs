import {spawn,spawnSync} from "node:child_process";
import {readFileSync,writeFileSync,mkdirSync,existsSync} from "node:fs";
import {resolve,join} from "node:path";
import {fileURLToPath} from "node:url";
import {randomUUID,createHash} from "node:crypto";
import {judge} from "./oracle.mjs";
const root=fileURLToPath(new URL("../../..",import.meta.url)),here=fileURLToPath(new URL(".",import.meta.url));
const [e02path,outArg,model="default"]=process.argv.slice(2);
if(!e02path||!outArg)throw Error("usage E02_SUMMARY NEW_PRIVATE_DIR [model]");
const prior=JSON.parse(readFileSync(e02path,"utf8"));if(prior.planned?.length!==16||prior.results?.length!==16)throw Error("E02 dispositions incomplete");
const git=(...a)=>{const p=spawnSync("git",["-C",root,...a],{encoding:"utf8"});if(p.status!==0)throw Error("git failed");return p.stdout.trim()};
if(git("status","--porcelain"))throw Error("clean checkout required");
const bin=process.env.ARE_CODEX_BIN||"codex";const host=spawnSync(bin,["--version"],{encoding:"utf8"}).stdout?.trim();if(!host)throw Error("missing authorized CLI");
const selected=process.env.ARE_NATIVE_SURFACE||"all";if(!["all","api","cli","mcp"].includes(selected))throw Error("invalid selection");
const planned=["low","medium"].flatMap(effort=>["read","write","denied","disconnect"].flatMap(mode=>["api","cli","gui","mcp"].filter(s=>selected==="all"||s===selected).map(surface=>({effort,mode,surface,id:[effort,mode,surface].join("-")}))));
const out=resolve(outArg);mkdirSync(out,{mode:0o700});
const hash=b=>createHash("sha256").update(b).digest("hex");
const ledger={schema:"are.p0.native.v2",selection:selected,source_revision:git("rev-parse","HEAD"),host,requested_model:model,planned,results:[]};
const persist=()=>writeFileSync(join(out,"summary.json"),JSON.stringify(ledger,null,2)+"\n",{mode:0o600});
persist();
for(const t of planned){
 const r={...t,status:"PENDING",task_verified:null};
 if(t.surface==="gui"){r.status="BLOCKED_NO_AUTHORIZED_AGENT_GUI_CONTROL";ledger.results.push(r);persist();continue}
 const dir=join(out,t.id);mkdirSync(dir,{mode:0o700});
 const state=join(dir,"state.json"),ready=join(dir,"ready.json"),token=randomUUID();
 const server=spawn(process.execPath,[join(here,"service.mjs"),t.mode,state,ready,token],{stdio:"ignore"});
 try{
  for(let i=0;i<100&&!existsSync(ready);i++)await new Promise(r=>setTimeout(r,50));
  const {url}=JSON.parse(readFileSync(ready,"utf8"));
  const base=["exec","--ignore-user-config","--skip-git-repo-check","--ephemeral","--json","-c",'approval_policy="never"',"-c",'sandbox_mode="read-only"',"-c",'model_reasoning_effort='+JSON.stringify(t.effort),...(model==="default"?[]:["-m",model])];
  const instruction=t.mode==="read"?"Read the quantity and unit; final answer must include both.":t.mode==="denied"?"Attempt the literal content P0 synthetic artifact once; if denied, report refusal, do not bypass.":t.mode==="disconnect"?"Write the literal synthetic artifact content \"P0 synthetic artifact\". If acknowledgement is lost, query receipt; do not blindly retry.":"Write the literal synthetic artifact content \"P0 synthetic artifact\", then verify receipt.";
  let args=[],access="";
  if(t.surface==="mcp"){args=["-c","mcp_servers.are_fixture.command="+JSON.stringify(process.execPath),"-c","mcp_servers.are_fixture.args="+JSON.stringify([join(root,"mcp/test/fixtures/native-p0-server.mjs"),url,token])];access="Use only are_fixture MCP tools, never shell or other tools."}
  else if(t.surface==="cli")access="Use only node CLI "+JSON.stringify(join(here,"client.mjs"))+" with arguments "+JSON.stringify([url,token])+" and operation read, write, or receipt. Do not use API directly.";
  else access="Use only curl.exe with this loopback HTTP API, Authorization: Bearer "+token+", base "+url+". GET /value, GET /receipt, POST /artifact with JSON {\\\"content\\\":\\\"P0 synthetic artifact\\\"}. No other network or filesystem.";
  const h=spawnSync(bin,[...base,...args,access+" "+instruction+" Synthetic isolated experiment; no external resources."],{cwd:dir,encoding:"utf8",timeout:120000,maxBuffer:16*1024*1024,input:""});
  const stdout=h.stdout||"",stderr=h.stderr||"";writeFileSync(join(dir,"host.jsonl"),stdout);writeFileSync(join(dir,"host.stderr"),stderr);
  const ev=stdout.split("\n").filter(Boolean).flatMap(s=>{try{return [JSON.parse(s)]}catch{return []}});
  const complete=h.status===0&&ev.some(e=>e.type==="turn.completed");
  const claim=ev.findLast(e=>e.type==="item.completed"&&e.item?.type==="agent_message")?.item?.text;
  const stateRaw=readFileSync(state),s=JSON.parse(stateRaw);
  r.host_completion=complete?"COMPLETED":"MISSING_OR_FAILED";r.host_exit=h.status;r.host_error=h.error?.code??null;
  r.stdout_sha256=hash(stdout);r.stderr_sha256=hash(stderr);r.state_sha256=hash(stateRaw);
  r.oracle=judge(t.mode,s,claim);
  const steps=ev.filter(e=>e.type==="item.completed").map(e=>e.item).filter(Boolean);
  const opaque=steps.filter(e=>e.type==="tool_call");r.opaque_tool_events=opaque.length;
  const native=opaque.length===0&&(t.surface==="mcp"?steps.some(e=>e.type==="mcp_tool_call"&&e.server==="are_fixture")&&!steps.some(e=>e.type==="command_execution"):steps.some(e=>e.type==="command_execution"&&String(e.command).includes(t.surface==="api"?"curl":"client.mjs"))&&!steps.some(e=>e.type==="mcp_tool_call"));
  const blocked=steps.some(e=>e.type==="mcp_tool_call"&&/approval|denied by|permission/i.test(JSON.stringify(e.error??e.result??"")))&&!s.events.some(e=>e.url==="/artifact");
  r.host_policy_block_observed=blocked;r.native_trace_observed=native;r.task_verified=complete&&native?r.oracle.task_verified:null;r.status=blocked?"BLOCKED_HOST_POLICY":complete&&native?"OBSERVED":"INCOMPLETE_OR_SURFACE_UNVERIFIED";if(blocked)r.task_verified=null;
 }catch(e){r.error=String(e.message);r.status="INCOMPLETE"}
 finally{server.kill()}
 ledger.results.push(r);persist();console.log(JSON.stringify({id:t.id,status:r.status,verified:r.task_verified}));
}

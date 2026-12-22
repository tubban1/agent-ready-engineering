// Experimental local host event injection into the same live idle thread.
import {spawn} from "node:child_process";
import {createInterface} from "node:readline";
import {mkdirSync,appendFileSync,writeFileSync} from "node:fs";
import {resolve,join} from "node:path";
import {randomUUID,createHash} from "node:crypto";
const out=resolve(process.argv[2]||"");if(!process.argv[2])throw Error("private output required");mkdirSync(out);
const bin=process.env.ARE_CODEX_BIN||"codex",host=spawn(bin,["app-server","--listen","stdio://","-c",'approval_policy="never"',"-c",'sandbox_mode="read-only"',"-c","mcp_servers={}"],{cwd:out,stdio:["pipe","pipe","pipe"]});
let seq=0,events=[],pending=new Map(),waiters=[],errors=[];
const log=join(out,"events.jsonl");const record=(dir,msg)=>appendFileSync(log,JSON.stringify({at:new Date().toISOString(),dir,msg})+"\n");
host.stderr.on("data",b=>appendFileSync(join(out,"stderr.log"),b));
const lines=createInterface({input:host.stdout});lines.on("line",line=>{let msg;try{msg=JSON.parse(line)}catch{return}record("in",msg);events.push(msg);
 if(msg.id!==undefined&&pending.has(msg.id)){const p=pending.get(msg.id);pending.delete(msg.id);msg.error?p.reject(Error(JSON.stringify(msg.error))):p.resolve(msg.result)}
 else if(msg.id!==undefined&&msg.method){errors.push(msg.method);send({id:msg.id,error:{code:-32601,message:"No approval or external tool requests permitted in synthetic wake fixture"}})}
 for(const w of [...waiters])if(w.pred(msg)){waiters=waiters.filter(x=>x!==w);w.resolve(msg)}
});
function send(msg){record("out",msg);host.stdin.write(JSON.stringify(msg)+"\n")}
function rpc(method,params){return new Promise((resolve,reject)=>{const id=++seq;pending.set(id,{resolve,reject});send({id,method,params});setTimeout(()=>{if(pending.delete(id))reject(Error("RPC timeout "+method))},20000).unref()})}
function wait(pred){const found=events.find(pred);if(found)return Promise.resolve(found);return new Promise((resolve,reject)=>{const w={pred,resolve};waiters.push(w);setTimeout(()=>{if(waiters.includes(w)){waiters=waiters.filter(x=>x!==w);reject(Error("notification timeout"))}},120000).unref()})}
const result={schema:"are.communication.wake.app-server.v1",execution_kind:"REAL_MODEL_ATTEMPT",status:"INCOMPLETE",host_pid:host.pid,limitations:"Local app-server explicit turn/start event in a live idle thread; not cross-host wake, not unsolicited agent self-wake."};
try{
 await rpc("initialize",{clientInfo:{name:"are-wake-research",title:"ARE local wake experiment",version:"0.1.0"},capabilities:{}});send({method:"initialized",params:{}});
 const th=await rpc("thread/start",{cwd:out,approvalPolicy:"never",sandbox:"read-only",ephemeral:true});const threadId=th.thread.id;
 const nonce=randomUUID().slice(0,8);const turn=async text=>{
   const reply=await rpc("turn/start",{threadId,input:[{type:"text",text}],effort:"low"});
   const turnId=reply.turn.id;const done=await wait(e=>e.method==="turn/completed"&&e.params?.threadId===threadId&&e.params?.turn?.id===turnId);
   return {turnId,status:done.params.turn.status};
 };
 const first=await turn("Synthetic experiment, no tools. Remember code "+nonce+". Reply READY only.");
 const before=events.filter(e=>e.method==="turn/started").length;await new Promise(r=>setTimeout(r,1500));const after=events.filter(e=>e.method==="turn/started").length;
 const second=await turn("External synthetic event received. Without tools reply with the remembered code only.");
 const messages=events.filter(e=>e.method==="item/completed"&&e.params?.turnId===second.turnId&&e.params?.item?.type==="agentMessage").map(e=>e.params.item.text);
 const toolEvents=events.filter(e=>e.method==="item/started"&&["commandExecution","mcpToolCall","webSearch","fileChange"].includes(e.params?.item?.type));
 Object.assign(result,{first_completed:first.status==="completed",second_completed:second.status==="completed",same_live_thread:true,idle_no_turn:before===after,distinct_turns:first.turnId!==second.turnId,oracle_correct:messages.some(m=>m.trim()===nonce),tool_events:toolEvents.length,unsupported_requests:errors.length});
 result.status=result.first_completed&&result.second_completed&&result.idle_no_turn&&result.distinct_turns&&result.oracle_correct&&!toolEvents.length&&!errors.length?"OBSERVED_LOCAL_EVENT_WAKE":"INCOMPLETE_OR_UNVERIFIED";
}catch(e){result.error=String(e.message)}
finally{host.kill();writeFileSync(join(out,"summary.json"),JSON.stringify(result,null,2));console.log(JSON.stringify(result));}

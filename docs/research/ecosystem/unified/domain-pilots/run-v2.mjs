import {spawnSync} from "node:child_process";
import {readFileSync,writeFileSync,mkdirSync} from "node:fs";
import {join,resolve} from "node:path";
import {createHash} from "node:crypto";
import {fileURLToPath} from "node:url";
const here=fileURLToPath(new URL(".",import.meta.url)),root=fileURLToPath(new URL("../../../../..",import.meta.url));
const [outArg]=process.argv.slice(2);if(!outArg)throw Error("new private output directory required");
const git=spawnSync("git",["-C",root,"rev-parse","HEAD"],{encoding:"utf8"});if(git.status!==0)throw Error("missing revision");
const bank=JSON.parse(readFileSync(join(here,"task-bank.json"))),bin=process.env.ARE_CODEX_BIN||"codex";
const out=resolve(outArg);mkdirSync(out,{mode:0o700});
const planned=bank.flatMap(t=>["ordinary","structured"].map(arm=>({id:t.id+"-"+arm,task:t.id,domain:t.domain,arm})));
const sha=v=>createHash("sha256").update(v).digest("hex");
const ledger={schema:"are.domain-pilot.v2",revision:git.stdout.trim(),task_bank_sha256:sha(readFileSync(join(here,"task-bank.json"))),host:spawnSync(bin,["--version"],{encoding:"utf8"}).stdout?.trim(),planned,results:[]};
const save=()=>writeFileSync(join(out,"summary.json"),JSON.stringify(ledger,null,2)+"\n");
save();
for(const row of planned){
 const t=bank.find(t=>t.id===row.task),d=join(out,row.id);mkdirSync(d);
 const hints={"edu-feedback":"incorrect: string expression without equals sign or submitted answer; correction: integer.","edu-access":"missing: one string, not an array.","science-reproduce":"mean: number; n: integer.","science-counterexample":"counterexample: integer; classification: string nonprime or prime."};
 const prompt="Synthetic research exercise. Do not call tools or access files. "+t.context+" Return only JSON with keys "+t.keys.join(", ")+". Output schema: "+hints[t.id]+(row.arm==="structured"?". Verify values against the provided data; no inference beyond it.":".");
 const h=spawnSync(bin,["exec","--ignore-user-config","--skip-git-repo-check","--ephemeral","--json","-c",'approval_policy="never"',"-c",'sandbox_mode="read-only"',"-c",'model_reasoning_effort="low"',prompt],{cwd:d,encoding:"utf8",timeout:120000,maxBuffer:12*1024*1024,input:""});
 const stdout=h.stdout||"",stderr=h.stderr||"";writeFileSync(join(d,"host.jsonl"),stdout);writeFileSync(join(d,"host.stderr"),stderr);
 const events=stdout.split("\n").filter(Boolean).flatMap(s=>{try{return [JSON.parse(s)]}catch{return []}});
 const complete=h.status===0&&events.some(e=>e.type==="turn.completed"),items=events.filter(e=>e.type==="item.completed").map(e=>e.item).filter(Boolean);
 const tools=items.filter(i=>["mcp_tool_call","command_execution","web_search","file_change"].includes(i.type));
 const msg=items.findLast(i=>i.type==="agent_message")?.text;let actual=null;
 try{actual=JSON.parse(msg?.trim().replace(/^\x60\x60\x60(?:json)?\s*/,"").replace(/\s*\x60\x60\x60$/,""))}catch{}
 const accepted=complete&&tools.length===0&&actual!==null;
 const correct=accepted&&Object.keys(actual).sort().join(",")===t.keys.slice().sort().join(",")&&t.keys.every(k=>actual[k]===t.expected[k]);
 ledger.results.push({...row,execution_kind:"REAL_MODEL_ATTEMPT",host_completed:complete,tools_observed:tools.length,oracle_correct:accepted?correct:null,status:accepted?"OBSERVED":"MISSING_OR_INADMISSIBLE",stdout_sha256:sha(stdout),stderr_sha256:sha(stderr)});save();
 console.log(JSON.stringify(ledger.results.at(-1)));
}

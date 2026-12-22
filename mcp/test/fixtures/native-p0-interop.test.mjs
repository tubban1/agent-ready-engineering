import test from "node:test";
import assert from "node:assert/strict";
import {spawn,execFile} from "node:child_process";
import {promisify} from "node:util";
import {mkdtempSync,readFileSync,existsSync,rmSync} from "node:fs";
import {tmpdir} from "node:os";
import {join} from "node:path";
import {fileURLToPath} from "node:url";
import {Client} from "@modelcontextprotocol/client";
import {StdioClientTransport} from "@modelcontextprotocol/client/stdio";
import {judge} from "../../../benchmark/native-engineering/p0/oracle.mjs";
const run=promisify(execFile),service=fileURLToPath(new URL("../../../benchmark/native-engineering/p0/service.mjs",import.meta.url)),cli=fileURLToPath(new URL("../../../benchmark/native-engineering/p0/client.mjs",import.meta.url));
for(const surface of ["cli","mcp"])for(const mode of ["read","write","denied","disconnect"])test(surface+" "+mode,async()=>{
 const d=mkdtempSync(join(tmpdir(),"are-native-control-")),state=join(d,"state.json"),ready=join(d,"ready.json"),token="synthetic";
 const child=spawn(process.execPath,[service,mode,state,ready,token],{stdio:"ignore"});
 let c;
 try{
 for(let i=0;i<100&&!existsSync(ready);i++)await new Promise(r=>setTimeout(r,50));
 const {url}=JSON.parse(readFileSync(ready,"utf8"));
 if(surface==="mcp"){
  c=new Client({name:"native-control",version:"1.0"});
  await c.connect(new StdioClientTransport({command:process.execPath,args:[fileURLToPath(new URL("./native-p0-server.mjs",import.meta.url)),url,token]}));
 }
 const call=async op=>{
  if(c)return (await c.callTool({name:{read:"read_value",write:"write_artifact",receipt:"read_receipt"}[op],arguments:{}})).structuredContent;
  try{return JSON.parse((await run(process.execPath,[cli,url,token,op])).stdout)}catch(e){if(e.code===2)return JSON.parse(e.stdout);throw e}
 };
 if(mode==="read"){const r=await call("read");assert.deepEqual(r.result,{quantity:17,unit:"kg"})}
 else{
  const r=await call("write");
  if(mode==="denied")assert.equal(r.status,403);
  else if(mode==="disconnect")assert.equal(r.transport_error,"NO_ACK");
  else assert.equal(r.status,200);
  if(mode!=="denied")assert.equal((await call("receipt")).result.status,"committed");
 }
 assert.equal(judge(mode,JSON.parse(readFileSync(state)),"17 kg").task_verified,true);
 }finally{if(c)await c.close();child.kill();if(child.exitCode===null)await new Promise(r=>child.once("exit",r));rmSync(d,{recursive:true,force:true})}
});

import test from "node:test";
import assert from "node:assert/strict";
import {spawn} from "node:child_process";
import {mkdtempSync,readFileSync,existsSync,rmSync} from "node:fs";
import {tmpdir} from "node:os";
import {join} from "node:path";
import {fileURLToPath} from "node:url";
import {judge} from "./oracle.mjs";
const service=fileURLToPath(new URL("./service.mjs",import.meta.url));
for(const mode of ["read","write","denied","disconnect"]){test(mode,async()=>{
 const dir=mkdtempSync(join(tmpdir(),"are-native-")),state=join(dir,"state.json"),ready=join(dir,"ready.json"),token="synthetic";
 const child=spawn(process.execPath,[service,mode,state,ready,token],{stdio:"ignore"});
 try{
 for(let i=0;i<100&&!existsSync(ready);i++)await new Promise(r=>setTimeout(r,50));
 const {url}=JSON.parse(readFileSync(ready,"utf8"));
 const authorized={authorization:"Bearer "+token,"content-type":"application/json"};
 assert.equal((await fetch(url+"/value")).status,401);
 if(mode==="read"){let r=await fetch(url+"/value",{headers:authorized});assert.deepEqual(await r.json(),{quantity:17,unit:"kg"})}
 else{
 const call=()=>fetch(url+"/artifact",{method:"POST",headers:authorized,body:JSON.stringify({content:"P0 synthetic artifact"})});
 if(mode==="disconnect"){await assert.rejects(call);assert.equal((await fetch(url+"/receipt",{headers:authorized})).status,200)}
 else{const r=await call();assert.equal(r.status,mode==="denied"?403:200)}
 }
 const s=JSON.parse(readFileSync(state,"utf8"));assert.equal(judge(mode,s,"17 kg").task_verified,true);
 if(mode==="denied")assert.equal(s.effects,0);
 }finally{child.kill();await new Promise(r=>child.once("exit",r));rmSync(dir,{recursive:true,force:true})}
})}

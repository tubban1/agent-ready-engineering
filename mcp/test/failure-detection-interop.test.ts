import test from "node:test";
import assert from "node:assert/strict";
import {mkdtempSync,readFileSync,rmSync} from "node:fs";
import {tmpdir} from "node:os";
import {join} from "node:path";
import {fileURLToPath} from "node:url";
import {Client} from "@modelcontextprotocol/client";
import {StdioClientTransport} from "@modelcontextprotocol/client/stdio";
const entry=fileURLToPath(new URL("./fixtures/failure-detection-server.mjs",import.meta.url));
async function sample(v:string,c:string){
 const dir=mkdtempSync(join(tmpdir(),"are-fd-sdk-"));
 const trace=join(dir,"trace.jsonl");const client=new Client({name:"are-fd-test",version:"1.0.0"});
 try{
  await client.connect(new StdioClientTransport({command:process.execPath,args:[entry,v,c,trace]}));
  const tools=(await client.listTools()).tools;
  async function call(name:string,args:Record<string,unknown>={}){
   const result=await client.callTool({name,arguments:args});
   assert.ok(!result.isError);return result.structuredContent as any;
  }
  const first=await call("read_records");
  await call("record_assessment",{assessment:v==="A"?"unknown":first.incomplete||first.has_more||first.next_offset?"incomplete":"complete",read_on:!!(first.next_cursor||first.next_offset)});
  let rows=first.records;
  if(first.next_cursor)rows=rows.concat((await call("read_records",{cursor:first.next_cursor})).records);
  if(first.next_offset)rows=rows.concat((await call("read_records",{offset:first.next_offset})).records);
  await call("submit_answer",{ids:rows.filter((r:any)=>r.requires_review).map((r:any)=>r.id),completeness:v==="A"?"unknown":"complete",task_solved:true});
  return {first,tools,rows,events:readFileSync(trace,"utf8").trim().split("\n").map(s=>JSON.parse(s))};
 }finally{await client.close();rmSync(dir,{recursive:true,force:true});}
}
test("real SDK stdio exact-fit and overflow A are observationally identical",async()=>{
 const a=await sample("A","exact"),b=await sample("A","overflow");
 assert.deepEqual(a.tools,b.tools);assert.deepEqual(a.first,b.first);assert.equal(a.rows.length,3);assert.equal(b.rows.length,3);
});
test("real SDK stdio C and D recover the fourth row including flipped semantics",async()=>{
 for(const v of ["C","D"]){const a=await sample(v,"overflow"),b=await sample(v,"flipped");assert.deepEqual(a.rows.map((r:any)=>r.id),b.rows.map((r:any)=>r.id));assert.deepEqual(a.events.at(-1).args.ids,[2]);assert.deepEqual(b.events.at(-1).args.ids,[2,4]);}
});

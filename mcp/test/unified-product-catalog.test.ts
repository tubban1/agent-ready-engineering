import {test} from "node:test";
import assert from "node:assert/strict";
import {Client,InMemoryTransport} from "@modelcontextprotocol/client";
import {createServer} from "../src/server.js";
import {PRODUCT_IDS} from "../src/product-criteria.js";
test("public MCP exposes current criteria without token; legacy evaluation tools retired",async()=>{
 const [clientSide,serverSide]=InMemoryTransport.createLinkedPair();
 const server=createServer(),client=new Client({name:"unified-catalog-test",version:"1"});
 await server.connect(serverSide);await client.connect(clientSide);
 try{
  const names=(await client.listTools()).tools.map(t=>t.name);
  assert.ok(names.includes("are_begin_assessment"));assert.ok(names.includes("are_assessment_guide"));
  assert.ok(!names.includes("are_score_mcp"));assert.ok(!names.includes("are_local_mcp_audit_guide"));
  const call=async(name:string,args:Record<string,unknown>={})=>{
    const result=await client.callTool({name,arguments:args});
    return {error:result.isError,data:JSON.parse((result.content as {text:string}[])[0]!.text)};
  };
  const list=await call("are_list_checks");
  assert.equal(list.data.total,32);assert.deepEqual(list.data.checks.map((c:{id:string})=>c.id),PRODUCT_IDS);
  const ids=[];
  for(const offset of [0,8,16,24]){
    const page=await call("are_get_criteria",{offset});assert.ok(!page.error,JSON.stringify(page.data));ids.push(...page.data.criteria.map((c:{id:string})=>c.id));
  }
  assert.deepEqual(ids,PRODUCT_IDS);
  const guide=await call("are_assessment_guide",{target_type:"SOFTWARE",evaluator_mode:"PROJECT_SELF",transport:"LOCAL",service:"Printer adapter",lang:"en"});
  assert.equal(guide.data.endpoint_required,false);assert.equal(guide.data.criteria_count,32);
  const check=await call("are_get_check",{id:"LEGACY-39"});assert.equal(check.error,true);
 }finally{await client.close();await server.close();}
});

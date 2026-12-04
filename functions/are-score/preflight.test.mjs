import {test} from "node:test";
import assert from "node:assert/strict";
import handler from "./index.mjs";
for(const path of ["submit","reassess","evidence","claim/start","claim/verify"]){
 test("retired write is rejected without database access: "+path,async()=>{
  const response=await handler.fetch(new Request("https://archive.example/v2/"+path,{method:"POST",body:"{}"}));
  assert.equal(response.status,410);
  assert.equal((await response.json()).error,"retired_assessment_api");
 });
}
test("new publication is retired before database access",async()=>{
 const r=await handler.fetch(new Request("https://archive.example/v2/publish",{method:"POST",body:JSON.stringify({public:true})}));assert.equal(r.status,410);
});
test("archive health has no scoring version",async()=>{
 const r=await handler.fetch(new Request("https://archive.example/v2/health"));assert.equal((await r.json()).version,"are.historical-archive.v1");
});
test("unknown write is rejected without database access",async()=>{
 const r=await handler.fetch(new Request("https://archive.example/v2/unknown",{method:"POST",body:"{}"}));assert.equal(r.status,404);
});

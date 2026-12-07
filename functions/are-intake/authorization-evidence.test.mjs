import test from "node:test";
import assert from "node:assert/strict";
import {classifyAuthorizationDenial,nativeResponseError} from "./authorization-evidence.mjs";
const call=(result,extra={})=>({transport:"stdio",request:{method:"tools/call"},response:{result},...extra});
test("native denial classification is vendor-neutral and requires explicit error semantics",()=>{
 for(const code of [21001,81234,-4100]){
  const x=call({content:[{type:"text",text:JSON.stringify({code,msg:"Access denied due to platform policy"})}]});
  assert.deepEqual(classifyAuthorizationDenial(x),{layer:"TOOL",scope:"TOOL"});
  assert.equal(nativeResponseError(x),true);
 }
 const x=call({structuredContent:{error:{code:"PERMISSION_DENIED",message:"Permission denied"}}});
 assert.equal(classifyAuthorizationDenial(x).scope,"TOOL");
});
test("successful business data, unknown errors, and host capacity are not auth denial",()=>{
 for(const x of [
  call({content:[{type:"text",text:"Authentication required is an example in this guide"}]}),
  call({structuredContent:{code:0,message:"Access denied due to platform policy"}}),
  call({structuredContent:{code:21001,message:"Unknown provider error"}}),
  call({isError:true,content:[{type:"text",text:"No capacity available for model: UNAVAILABLE (503)"}]})
 ])assert.equal(classifyAuthorizationDenial(x),null);
 assert.equal(classifyAuthorizationDenial(call({}, {transport:"http",http_status:503})),null);
});
test("gateway scope is restricted to explicit remote protocol status",()=>{
 assert.deepEqual(classifyAuthorizationDenial(call({}, {transport:"http",http_status:403})),{layer:"HTTP",scope:"ENDPOINT"});
 const err={error:{code:-32000,data:{http_status:401},message:"Provider challenge"}};
 assert.equal(classifyAuthorizationDenial(call(null,{transport:"http",response:err})).scope,"ENDPOINT");
 assert.equal(classifyAuthorizationDenial(call(null,{response:err})).scope,"TOOL");
 assert.equal(classifyAuthorizationDenial({...call({}, {transport:"http",http_status:401}),request:{method:"tools/list"}}),null);
});

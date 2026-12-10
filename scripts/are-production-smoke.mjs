// Read-only, no credentials, no task creation. Run against the canonical production origin.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const origin='https://are.world2.co';
const expectedCommit=process.argv[2];
assert.match(expectedCommit??'',/^[0-9a-f]{40}$/,'Provide the verified production commit SHA');
const forbiddenBrand=/vercel/i;
const assertPublicIdentity=(body, label)=>assert.doesNotMatch(body,forbiddenBrand,label+" exposes deployment-provider identity");
const local=JSON.parse(readFileSync(new URL('../public/are-metadata.json',import.meta.url),'utf8'));
const scope=JSON.parse(readFileSync(new URL('../data/are-target-scope.v1.json',import.meta.url),'utf8'));
const spec=JSON.parse(readFileSync(new URL('../data/are-specification.v1.json',import.meta.url),'utf8'));
const pilot=JSON.parse(readFileSync(new URL('../data/are-assessment-criteria-pilot.v1.json',import.meta.url),'utf8'));
const native=JSON.parse(readFileSync(new URL('../data/are-native-criteria-pilot.v1.json',import.meta.url),'utf8'));
let requests=0;
async function rpc(method,params={},modern=true,extra={},expectedStatus=200){
  const id=++requests;
  const headers={'content-type':'application/json',accept:'application/json, text/event-stream',...extra};
  if(modern){
    headers['MCP-Protocol-Version']='2026-07-28';headers['Mcp-Method']=method;
    if(method==='tools/call')headers['Mcp-Name']=params.name;
    params={...params,_meta:{'io.modelcontextprotocol/protocolVersion':'2026-07-28','io.modelcontextprotocol/clientCapabilities':{},'io.modelcontextprotocol/clientInfo':{name:'are-production-smoke',version:'1.0.0'}}};
  }
  const res=await fetch(origin+'/mcp',{method:'POST',headers,body:JSON.stringify({jsonrpc:'2.0',id,method,params}),redirect:'error',signal:AbortSignal.timeout(15000)});
  assert.equal(res.status,expectedStatus,method+' status');
  if(expectedStatus!==200)return;
  const raw=await res.text();
  assertPublicIdentity(raw,method);
  const payload=res.headers.get('content-type')?.includes('text/event-stream')?JSON.parse(raw.split(/\r?\n/).filter(s=>s.startsWith('data: ')).at(-1).slice(6)):JSON.parse(raw);
  assert.equal(payload.id,id,'response ID');
  assert.ok(!payload.error,method+' JSON-RPC error');
  return payload.result;
}
async function call(name,args={},error=false){
  const r=await rpc('tools/call',{name,arguments:args});
  assert.equal(Boolean(r.isError),error,name+' error state');
  const data=r.structuredContent??JSON.parse(r.content[0].text);
  assert.equal(data.framework_version,local.framework_version,name+' framework version');
  assert.equal(data.commit,expectedCommit,name+' commit');
  return data;
}
const metadata=await fetch(origin+'/are-metadata.json',{redirect:'error',cache:'no-store',signal:AbortSignal.timeout(15000)});
assert.equal(metadata.status,200);
assert.deepEqual(await metadata.json(),local,'live metadata drift');
console.log('PASS website metadata');
for(const path of ['/','/evaluations/','/tasks/','/evaluations/app.js','/evaluations/i18n.js']){
  const response=await fetch(origin+path,{redirect:'follow',signal:AbortSignal.timeout(15000)});
  assert.equal(response.status,200,path);
  assertPublicIdentity(await response.text(),path);
  assertPublicIdentity(response.url,path+' destination');
}
console.log('PASS canonical public pages and client assets');
const legacy=await rpc('initialize',{protocolVersion:'2025-11-25',capabilities:{},clientInfo:{name:'are-production-smoke',version:'1'}},false);
assert.equal(legacy.serverInfo.name,'are');
const discover=await rpc('server/discover');
assert.ok(discover.supportedVersions.includes('2026-07-28'));
assert.equal(discover._meta['io.modelcontextprotocol/serverInfo'].name,'are');
const tools=(await rpc('tools/list')).tools.map(t=>t.name);
for(const n of ['are_list_documents','are_get_document','are_get_assessment_scope','are_get_criteria','are_assessment_guide','are_validate_assessment','are_submit_assessment'])assert.ok(tools.includes(n),n);
for(const n of ['are_score_mcp','are_local_mcp_audit_guide','are_evidence_request','are_assess_scenario','are_validate_deliverable'])assert.ok(!tools.includes(n),n);
console.log('PASS both protocol eras and current public tool list ('+tools.length+')');
const actual=await call('are_get_assessment_scope');
for(const k of ['dimensions','candidate_attributes','cross_cutting','evaluator_modes','targets'])assert.deepEqual(actual[k],scope[k],k);
console.log('PASS seven target types and scope');
const list=await call('are_list_documents');
for(const doc of spec.documents)assert.ok(list.documents.some(d=>d.id===doc.id),doc.id);
for(const id of ['ARE-A02','ARE-T07','ARE-T10','ARE-M01'])assert.ok(!list.documents.some(d=>d.id===id),id);
for(const doc of spec.documents){
  const [en,zh]=await Promise.all([call('are_get_document',{id:doc.id,lang:'en'}),call('are_get_document',{id:doc.id,lang:'zh'})]);
  assert.equal(en.version,doc.version);assert.equal(zh.version,doc.version);assert.equal(zh.zh_outdated,false);assert.equal(zh.lang,'zh');assert.match(en.content,/WORKING_DRAFT/);
}
console.log('PASS 10 English and 10 Chinese specification documents');
for(const id of ['ARE-A02','ARE-T07','ARE-T10','ARE-M01']){
  const data=await call('are_get_document',{id},true);assert.equal(data.error.code,'retired_assessment_document');
}
for(const [profile,expected] of [['MCP_V55',pilot.criteria.filter(c=>c.side==='product')],['NATIVE_PILOT',native.criteria],['ADOPTER',pilot.criteria.filter(c=>c.side==='adopter')]]){
  const ids=[];let offset=0;
  while(offset!==null){
    const r=await call('are_get_criteria',{profile,offset});assert.equal(r.total,expected.length);
    ids.push(...r.criteria.map(c=>c.id));
    assert.ok(r.next===null||r.next>offset,'cursor did not advance');offset=r.next;
  }
  assert.deepEqual(ids,expected.map(c=>c.id),profile);
  console.log('PASS '+profile+' '+ids.length+' criteria');
}
for(const [target_type,transport,profile] of [['MCP_SERVER','STDIO','MCP_V55'],['SOFTWARE','GUI','NATIVE_PILOT'],['DATA','FILE','NATIVE_PILOT'],['IT_INFRASTRUCTURE','LOCAL','NATIVE_PILOT']]){
  const r=await call('are_assessment_guide',{target_type,transport,evaluator_mode:'PROJECT_SELF',service:'Read-only smoke scenario',lang:'en'});
  assert.equal(r.endpoint_required,false);assert.equal(r.profile,profile);assert.equal(r.publication_authorized,false);
}
await rpc('tools/list',{},true,{Origin:'https://untrusted.example'},403);
console.log('PASS local/manual admission and hostile Origin rejection');
console.log(JSON.stringify({status:'PASS',origin,commit:expectedCommit,framework_version:local.framework_version,mcp_requests:requests,read_only:true}));

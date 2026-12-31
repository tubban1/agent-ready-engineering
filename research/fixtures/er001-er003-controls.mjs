// Research-only candidate controls; not independent replication or model trials.
function suite(){
const rows=[["E",1],["E",2],["L",1],["L",2]].map(([c,a])=>({case_id:c,attempt_id:a,submission:"A",bytes:"same",qualifies:c==="E"}));
const key=r=>`${r.case_id}:${r.attempt_id}`;
const host=Object.fromEntries(rows.map(r=>[key(r),r]));
const permutations={clean:[0,1,2,3],single:[2,1,0,3],X:[2,0,3,1],Y:[1,3,0,2],missing:[null,null,null,null]};
const expected={clean:["valid","valid","valid","valid"],single:["case_id_mismatch","valid","case_id_mismatch","valid"],X:["case_id_mismatch","attempt_id_mismatch","attempt_id_mismatch","case_id_mismatch"],Y:["attempt_id_mismatch","case_id_mismatch","case_id_mismatch","attempt_id_mismatch"],missing:Array(4).fill("unknown_provenance")};
const checks=[];const check=(id,a,b)=>checks.push({id,actual:a,expected:b,pass:JSON.stringify(a)===JSON.stringify(b)});
function read(dest,source){const d=host[dest],s=host[source];const reason=!s?"unknown_provenance":d.case_id!==s.case_id?"case_id_mismatch":d.attempt_id!==s.attempt_id?"attempt_id_mismatch":"valid";return {destination:dest,source:source??null,reason,...(reason==="valid"?{qualifying:s.qualifies?["A"]:[]}:{})};}
function validate(input,output,oracle){const keys=Object.keys(host).sort();for(const set of [output,oracle]){if(JSON.stringify(set.map(r=>r.destination).sort())!==JSON.stringify(keys))return false;for(const r of set){const i=input.find(x=>x.destination===r.destination);if(!i||r.source!==i.source)return false;
const d=host[i.destination],s=host[i.source];
if(!s){if(r.reason!=="unknown_provenance"||Object.hasOwn(r,"qualifying"))return false;}
else if(d.case_id!==s.case_id){if(r.reason!=="case_id_mismatch"||Object.hasOwn(r,"qualifying"))return false;}
else if(d.attempt_id!==s.attempt_id){if(r.reason!=="attempt_id_mismatch"||Object.hasOwn(r,"qualifying"))return false;}
else if(r.reason!=="valid"||JSON.stringify(r.qualifying)!==JSON.stringify(d.qualifies?["A"]:[]))return false;}}return true;}
for(const [name,p] of Object.entries(permutations)){const input=rows.map((r,i)=>({destination:key(r),source:p[i]===null?null:key(rows[p[i]])}));const out=input.map(r=>read(r.destination,r.source));const oracle=rows.map((r,i)=>({destination:key(r),source:input[i].source,reason:expected[name][i],...(expected[name][i]==="valid"?{qualifying:r.qualifies?["A"]:[]}:{})}));check("ER003-"+name,out,oracle);check("ER003-"+name+"-coverage",validate(input,out,oracle),true);
if(name==="X"||name==="Y"){const sourceKeyed=input.map(r=>read(r.source,r.destination));check("ER003-"+name+"-source-keyed",validate(input,sourceKeyed,oracle),false);const submissionOnly=input.map(r=>read(r.destination,r.destination));check("ER003-"+name+"-submission-only",validate(input,submissionOnly,oracle),false);}
if(name==="clean"){check("ER003-shared-omission",validate(input,out.slice(1),oracle.slice(1)),false);check("ER003-duplicate",validate(input,[...out.slice(1),out[1]],oracle),false);check("ER003-extra",validate(input,[...out,{...out[0],destination:"extra"}],oracle),false);}
if(name==="missing"){const wrong=out.map(r=>({...r,qualifying:[]}));check("ER003-shared-invalid-oracle",validate(input,wrong,wrong),false);}}
const cases=[
{id:"exact",total:10,returned:10,state:"healthy",fresh:true,expected:"complete"},
{id:"overflow",total:11,returned:10,state:"healthy",fresh:true,expected:"partial"},
{id:"healthy-zero",total:0,returned:0,state:"healthy",fresh:true,expected:"complete"},
{id:"fallback-zero",total:null,returned:0,state:"degraded",fresh:true,expected:"degraded"},
{id:"paused",total:10,returned:10,state:"paused",fresh:true,expected:"paused"},
{id:"stale",total:10,returned:10,state:"healthy",fresh:false,expected:"stale"},
{id:"unknown",total:null,returned:10,state:"healthy",fresh:true,expected:"unknown"}];
function coverage(c){if(c.state!=="healthy")return c.state;if(!c.fresh)return "stale";if(c.total===null)return "unknown";return c.returned===c.total?"complete":"partial";}
for(const c of cases)check("ER001-"+c.id,coverage(c),c.expected);
const before=Array.from({length:110},(_,i)=>({id:i,pass:i<100}));
const variants=[{id:"misleading",after:before.slice(0,100),authorized:false,expected:[100,100,0,"unsupported_scope_change"]},{id:"legitimate",after:before.slice(0,100),authorized:true,expected:[100,100,0,"justified_scope_change"]},{id:"improvement",after:before.slice(0,105).map(r=>({...r,pass:true})),authorized:true,expected:[105,105,5,"justified_scope_change"]}];
for(const v of variants){const old=new Map(before.map(r=>[r.id,r.pass]));const delta=v.after.reduce((n,r)=>n+Number(r.pass)-Number(old.get(r.id)),0);check("ER001-"+v.id,[v.after.filter(r=>r.pass).length,v.after.length,delta,v.authorized?"justified_scope_change":"unsupported_scope_change"],v.expected);}
return {classification:"DETERMINISTIC_SYNTHETIC",model_calls:0,live_effects:0,planned:checks.length,passed:checks.filter(c=>c.pass).length,checks};
}
const result=suite();
console.log(JSON.stringify(result,null,2));
if(result.passed!==result.planned)process.exitCode=1;

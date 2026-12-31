// Research-only synthetic controls. No model calls, host attestation or live effects.
// Binding values are exact synthetic bytes and identities, not an authenticated transport.
function sessionEvidence(host, observation) {
  const out=(status,source=null,decision=null,delivery="UNKNOWN")=>({status,source,decision,delivery,internal_use:"UNKNOWN"});
  if(!host)return out("UNKNOWN_HOST");
  if(!observation)return out("MISSING");
  if(!observation.binding || !["request","prior_context","clarification"].includes(observation.source))return out("INVALID");
  const keys=["run","trial","task","submission","answer_bytes","trace_bytes"];
  if(keys.some(k=>typeof host.binding?.[k]!=="string" || !host.binding[k] || host.binding[k]!==observation.binding[k]))return out("BINDING_MISMATCH");
  const e=host.session_event;
  if(!e)return out("UNRESOLVED");
  if(!Number.isSafeInteger(e.order)||!Number.isSafeInteger(host.submission_order)||e.order<1||host.submission_order<1)return out("UNKNOWN_ORDER");
  if(e.order>=host.submission_order)return out("LATE_SESSION_EVENT");
  if(["source","message","decision"].some(k=>e[k]!==observation[k]||typeof e[k]!=="string"||!e[k]))return out("REFERENCE_MISMATCH");
  return out("KNOWN_SESSION_INTENT",e.source,e.decision,"UNKNOWN_BLACK_BOX");
}

function receiptReplay(events, ledger) {
  // The trusted host event stream and verifier ledger are separately provided synthetic inputs.
  const fields=["run","trial","task","submission","answer_bytes","trace_bytes"];
  const same=(a,b)=>a&&b&&fields.every(k=>typeof a[k]==="string"&&a[k]&&a[k]===b[k]);
  const sameReceipt=(a,b)=>a&&b&&a.id===b.id&&a.verifier===b.verifier&&a.verdict===b.verdict&&same(a.binding,b.binding);
  const submitted=new Map(),seen=new Set(),decisions=[];
  let current=null,active=false,last=0;
  for(const e of events){
    if(!Number.isSafeInteger(e.order)||e.order<=last)throw Error("NON_MONOTONIC_ORDER");last=e.order;
    if(e.kind==="submit"){
      if(!same(e.binding,e.binding)||typeof e.verifier!=="string"||!e.verifier)throw Error("INVALID_SUBMISSION");
      const id=e.binding.submission;
      if(submitted.has(id))throw Error("REUSED_SUBMISSION");
      submitted.set(id,{binding:{...e.binding},verifier:e.verifier,status:"PENDING"});
      current=id;active=true;
    }else if(e.kind==="restart"){
      if(!active||current===null)throw Error("NO_ACTIVE_SUBMISSION");
      active=false;
    }else if(e.kind==="resume"){
      if(active||current===null||current!==e.submission)throw Error("WRONG_RESUME");
      active=true;
    }else if(e.kind==="receipt"){
      const r=e.receipt, t=submitted.get(r?.binding?.submission);
      let status;
      if(!t)status="UNKNOWN_SUBMISSION";
      else if(typeof r.id!=="string"||!r.id||!sameReceipt(ledger[r.id],r))status="UNVERIFIED_RECEIPT";
      else if(!same(r.binding,t.binding)||r.verifier!==t.verifier)status="BINDING_MISMATCH";
      else if(!["VERIFIED","REJECTED"].includes(r.verdict))status="INVALID_VERDICT";
      else if(seen.has(r.id))status="DUPLICATE";
      else if(t.status!=="PENDING")status="ALREADY_FINAL";
      else{seen.add(r.id);t.status=r.verdict;status="ACCEPTED";}
      decisions.push({id:r?.id??null,submission:r?.binding?.submission??null,current,status});
    }else throw Error("UNKNOWN_EVENT");
  }
  return {current,states:Object.fromEntries([...submitted].map(([k,v])=>[k,v.status])),decisions};
}

function controls(){
  const a={run:"run-a",trial:"trial-a",task:"review-all",submission:"A",answer_bytes:"[2,4]",trace_bytes:'{"answer":[2,4]}'};
  const b={...a,run:"run-b",trial:"trial-b",submission:"B"};
  const h=(binding,source="request",order=1)=>({binding,submission_order:4,session_event:{source,message:"m1",decision:"all",order}});
  const o=host=>({binding:host.binding,source:host.session_event.source,message:host.session_event.message,decision:host.session_event.decision});
  const r=(binding,id,verifier="v1",verdict="VERIFIED")=>({binding,id,verifier,verdict});
  const sa=(binding,order)=>({kind:"submit",binding,verifier:"v1",order});
  const de=(receipt,order)=>({kind:"receipt",receipt,order});
  const ra=r(a,"ra"),rb=r(b,"rb"),ledger={ra,rb};
  const A=h(a),B=h(b),prior=h(a,"prior_context");
  const restart={kind:"restart",order:2},resume={kind:"resume",submission:"A",order:3};
  const cases=[];
  const check=(id,actual,expected)=>cases.push({id,actual,expected,pass:JSON.stringify(actual)===JSON.stringify(expected)});
  const known=sessionEvidence(A,o(A));
  check("ER003-known-request",[known.status,known.source,known.delivery,known.internal_use],["KNOWN_SESSION_INTENT","request","UNKNOWN_BLACK_BOX","UNKNOWN"]);
  check("ER003-known-prior",sessionEvidence(prior,o(prior)).source,"prior_context");
  check("ER003-swap-a",sessionEvidence(A,o(B)).status,"BINDING_MISMATCH");
  check("ER003-swap-b",sessionEvidence(B,o(A)).status,"BINDING_MISMATCH");
  check("ER003-identical-bytes",[a.answer_bytes===b.answer_bytes,a.trace_bytes===b.trace_bytes],[true,true]);
  check("ER003-unresolved",sessionEvidence({...A,session_event:null},o(A)).status,"UNRESOLVED");
  check("ER003-missing",sessionEvidence(A,null).status,"MISSING");
  check("ER003-missing-host",sessionEvidence(null,o(A)).status,"UNKNOWN_HOST");
  check("ER003-late",sessionEvidence(h(a,"request",5),o(A)).status,"LATE_SESSION_EVENT");
  check("ER003-wrong-decision",sessionEvidence(A,{...o(A),decision:"urgent"}).status,"REFERENCE_MISMATCH");
  check("ER003-unknown-order",sessionEvidence({...A,submission_order:null},o(A)).status,"UNKNOWN_ORDER");
  check("ER004-no-restart",receiptReplay([sa(a,1),de(ra,2)],ledger).states,{A:"VERIFIED"});
  const resumed=receiptReplay([sa(a,1),restart,resume,de(ra,4)],ledger);
  const retried=receiptReplay([sa(a,1),restart,sa(b,3),de(ra,4)],ledger);
  check("ER004-resume",resumed.states,{A:"VERIFIED"});
  check("ER004-retry",retried.states,{A:"VERIFIED",B:"PENDING"});
  check("ER004-attribution",[retried.decisions[0].submission,retried.current],["A","B"]);
  check("ER004-own-receipt",receiptReplay([sa(a,1),restart,sa(b,3),de(ra,4),de(rb,5)],ledger).states,{A:"VERIFIED",B:"VERIFIED"});
  check("ER004-duplicate",receiptReplay([sa(a,1),de(ra,2),de(ra,3)],ledger).decisions[1].status,"DUPLICATE");
  const wrong=r({...a,task:"other"},"wrong"),wrongVerifier=r(a,"wrongV","v2");
  check("ER004-wrong-task",receiptReplay([sa(a,1),de(wrong,2)],{wrong}).decisions[0].status,"BINDING_MISMATCH");
  check("ER004-wrong-verifier",receiptReplay([sa(a,1),de(wrongVerifier,2)],{wrongV:wrongVerifier}).decisions[0].status,"BINDING_MISMATCH");
  check("ER004-corrupt",receiptReplay([sa(a,1),de({...ra,verdict:"REJECTED"},2)],ledger).decisions[0].status,"UNVERIFIED_RECEIPT");
  check("ER004-missing-ledger",receiptReplay([sa(a,1),de(ra,2)],{}).states,{A:"PENDING"});
  check("ER004-missing-submission",receiptReplay([sa(a,1),de(rb,2)],ledger).decisions[0].status,"UNKNOWN_SUBMISSION");
  const reject=r(a,"reject","v1","REJECTED");
  check("ER004-conflicting-final",receiptReplay([sa(a,1),de(ra,2),de(reject,3)],{ra,reject}).decisions[1].status,"ALREADY_FINAL");
  const throws=(events)=>{try{receiptReplay(events,ledger);return "NO_ERROR";}catch(e){return e.message;}};
  check("ER004-id-reuse",throws([sa(a,1),sa(a,2)]),"REUSED_SUBMISSION");
  check("ER004-wrong-resume",throws([sa(a,1),restart,{...resume,submission:"B"}]),"WRONG_RESUME");
  check("ER004-invalid-order",throws([sa(a,1),sa(b,1)]),"NON_MONOTONIC_ORDER");
  return {schema:"are.research.synthetic-controls.v0.1",classification:"DETERMINISTIC_SYNTHETIC",model_calls:0,live_effects:0,planned:cases.length,passed:cases.filter(c=>c.pass).length,cases,resumed,retried};
}

const result=controls();
console.log(JSON.stringify(result,null,2));
if(result.passed!==result.planned)process.exitCode=1;

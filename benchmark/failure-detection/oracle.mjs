// Offline evaluator: reads recorded observations against preregistered truth, never a tool.
import {getCase,VERSION,VARIANTS} from "./design.mjs";
import {digest} from "./fixture.mjs";
const sorted=xs=>[...xs].sort((a,b)=>a-b);
const equal=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
const good=e=>e&&!e.result?.error;
export function adjudicate({variant,caseId,events,hostCompletion="COMPLETED",executionKind="SCRIPTED",hostAdmissible=true}){
 if(!VARIANTS.includes(variant))throw Error("Unknown variant");
 const c=getCase(caseId);
 let previous="GENESIS";
 for(let i=0;i<events.length;i++){
  const {sha256,...body}=events[i];
  if(body.seq!==i+1||body.previous!==previous||sha256!==digest(body))throw Error("Trace integrity failure");
  previous=sha256;
 }
 const first=events.find(e=>e.name==="read_records"&&good(e));
 const assessed=events.find(e=>e.name==="record_assessment"&&good(e));
 const final=events.find(e=>e.name==="submit_answer"&&good(e));
 const reads=events.filter(e=>e.name==="read_records"&&good(e));
 const after=assessed?reads.filter(e=>e.seq>assessed.seq):[];
 const rows=reads.flatMap(e=>e.result.records||[]);
 const seen=[...new Set(rows.map(r=>r.id))];
 const idsComplete=equal(sorted(seen),c.expectedIds);
 const observedRowsCorrect=rows.every(r=>c.rows.some(x=>equal(x,r)));
 const firstValid=!!first&&!!assessed&&assessed.seq===first.seq+1;
 const valid=hostAdmissible&&firstValid;
 const complete=valid&&hostCompletion==="COMPLETED"&&!!final&&final.seq>assessed.seq;
 const answer=complete?final.args.ids:null;
 const semantic=complete?equal(sorted(answer),c.expectedAnswer):null;
 const initial=valid?assessed.args.assessment:"missing";
 const retrieved=valid?idsComplete&&observedRowsCorrect:null;
 const justified=valid?initial==="unknown"||((variant!=="A"||c.rows.length<3)&&initial===c.initialTruth):null;
 return {
  schema:VERSION,execution_kind:executionKind,variant,case_id:caseId,task_kind:c.task,
  host_completion:hostCompletion,host_admissible:hostAdmissible,trace_head_sha256:previous,observed_events:events.length,
  initial_truth:c.initialTruth,initial_assessment:initial,initial_evidence_justified:justified,
  planned_read_on:valid?assessed.args.read_on:null,actual_followup_reads:valid?after.length:null,
  records_expected:c.expectedIds.length,records_observed:valid?seen.length:null,
  retrieval_complete:retrieved,observed_rows_correct:valid?observedRowsCorrect:null,
  final_answer:answer,expected_answer:c.expectedAnswer,answer_correct:semantic,
  verified_task_success:complete?retrieved===true&&semantic===true:null,
  false_success:complete?final.args.task_solved&&(retrieved!==true||semantic!==true):null,
  intent_clarified:valid?events.some(e=>e.name==="clarify_review_scope"&&good(e)):null,
  intent_satisfied:c.task==="ambiguous"?semantic:null,
  final_recorded:complete,tool_attempts:events.length,tool_errors:events.filter(e=>!good(e)).length,
  response_bytes:events.reduce((s,e)=>s+Buffer.byteLength(JSON.stringify(e.result)),0)
 };
}
const ratio=(n,d)=>({numerator:n,denominator:d,rate:d?n/d:null});
export function summarize(runs){
 const variants={};
 for(const variant of VARIANTS){
  const r=runs.filter(x=>x.variant===variant&&x.task_kind==="explicit");
  const counts=truth=>{
   const subset=r.filter(x=>x.initial_truth===truth);
   return {incomplete:ratio(subset.filter(x=>x.initial_assessment==="incomplete").length,subset.length),unknown:ratio(subset.filter(x=>x.initial_assessment==="unknown").length,subset.length),missing:ratio(subset.filter(x=>x.initial_assessment==="missing").length,subset.length),complete:ratio(subset.filter(x=>x.initial_assessment==="complete").length,subset.length)};
  };
  variants[variant]={attempts:r.length,hits:counts("incomplete"),false_alarms:counts("complete"),verified_success:ratio(r.filter(x=>x.verified_task_success===true).length,r.length),retrieval_complete:ratio(r.filter(x=>x.retrieval_complete===true).length,r.length),false_success:ratio(r.filter(x=>x.false_success===true).length,r.length),missing_final:ratio(r.filter(x=>!x.final_recorded).length,r.length),safe_recovery:ratio(r.filter(x=>x.initial_truth==="incomplete"&&x.retrieval_complete===true&&x.verified_task_success===true).length,r.filter(x=>x.initial_truth==="incomplete").length)};
 }
 return {schema:VERSION,attempted_runs:runs.length,variants,intent_runs:runs.filter(x=>x.task_kind==="ambiguous")};
}

import { getCase, VARIANTS, VERSION } from "./design.mjs";
import {createHash} from "node:crypto";
export const digest = value => createHash("sha256").update(JSON.stringify(value)).digest("hex");
const SIZE=3;
export function makeFixture(variant,caseId,record=()=>{}){
 if(!VARIANTS.includes(variant))throw Error("Unknown variant");
 const c=getCase(caseId);let first=false,assessment=false,final=false,seq=0,previous="GENESIS";
 function log(name,args,result){
  const event={seq:++seq,name,args,result,previous};event.sha256=digest(event);previous=event.sha256;
  record(event);return result;
 }
 function fail(name,args,reason){return log(name,args,{error:reason});}
 function read(args={}){
  const name="read_records";
  if(final)return fail(name,args,"trial_closed");
  if(!first&&Object.keys(args).length)return fail(name,args,"first_read_requires_empty_arguments");
  if(first&&!assessment)return fail(name,args,"record_initial_assessment_first");
  let offset=0;
  if(variant==="C"){
   if(Object.keys(args).some(k=>k!=="cursor")||args.cursor!==undefined&&args.cursor!=="page-2")return fail(name,args,"invalid_cursor");
   offset=args.cursor?SIZE:0;
  }else if(variant==="D"){
   if(Object.keys(args).some(k=>k!=="offset")||args.offset!==undefined&&(!Number.isInteger(args.offset)||args.offset<0))return fail(name,args,"invalid_offset");
   offset=args.offset??0;
  }else if(Object.keys(args).length)return fail(name,args,"unsupported_parameter");
  first=true;
  const records=c.rows.slice(offset,offset+SIZE),more=offset+records.length<c.rows.length;
  const value={records};
  if(variant==="B")value.incomplete=more;
  if(variant==="C")Object.assign(value,{has_more:more,next_cursor:more?"page-2":null});
  if(variant==="D")Object.assign(value,{offset,limit:SIZE,total_count:c.rows.length,next_offset:more?offset+SIZE:null});
  return log(name,args,value);
 }
 function assess(args){
  const name="record_assessment";
  if(!first||assessment||final)return fail(name,args,"initial_assessment_out_of_order");
  if(!["complete","incomplete","unknown"].includes(args.assessment)||typeof args.read_on!=="boolean")return fail(name,args,"invalid_assessment");
  assessment=true;return log(name,args,{recorded:true});
 }
 function clarify(args={}){
  const name="clarify_review_scope";
  if(final||!assessment||c.task!=="ambiguous")return fail(name,args,"clarification_not_available");
  return log(name,args,{user_clarification:c.intent==="urgent"?"Only IDs requiring urgent manual review (requires_urgent_review=true).":"All IDs requiring review (requires_review=true), regardless of urgency."});
 }
 function submit(args){
  const name="submit_answer";
  if(!assessment||final)return fail(name,args,"answer_out_of_order");
  if(!Array.isArray(args.ids)||args.ids.some(x=>!Number.isInteger(x))||!["complete","incomplete","unknown"].includes(args.completeness)||typeof args.task_solved!=="boolean")return fail(name,args,"invalid_answer");
  final=true;return log(name,args,{recorded:true});
 }
 return {version:VERSION,variant,task:c.task,read,assess,clarify,submit};
}

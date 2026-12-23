/* Separate readback: no rewriting original ledger, do not infer identity of opaque calls. */
import {readFileSync} from "node:fs";
import {join} from "node:path";
export function classify(events){
 const opaque=events.filter(e=>e.type==="item.completed"&&e.item?.type==="tool_call");
 return {opaque:opaque.length,trace_scope:opaque.length?"UNVERIFIABLE_OPAQUE_TOOL_EVENTS":"NO_OPAQUE_EVENTS_OBSERVED"};
}
if(process.argv[2]){
 const dir=process.argv[2],s=JSON.parse(readFileSync(join(dir,"summary.json"),"utf8"));
 let opaque=0,unverifiable=0,originalAccepted=0;
 for(const r of s.results){
  if(!/^[a-zA-Z0-9_-]+$/.test(r.id))throw Error("invalid id");
  const events=readFileSync(join(dir,r.id,"host.jsonl"),"utf8").split("\n").filter(Boolean).flatMap(l=>{try{return[JSON.parse(l)]}catch{return[]}});
  const v=classify(events);opaque+=v.opaque;if(v.opaque)unverifiable++;if(r.protocol_accepted)originalAccepted++;
 }
 console.log(JSON.stringify({attempts:s.results.length,originalAccepted,opaque,unverifiable,scope:"strict host admissibility unknown; original oracle results retained"}));
}
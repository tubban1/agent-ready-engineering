import {createHash} from "node:crypto";
import {writeFileSync} from "node:fs";
import {pathToFileURL} from "node:url";
export const schema="are.failure-detection.plan.v0.2";
export const conditions=Object.freeze([
 ...["A","B","C","D"].flatMap(variant=>["exact","overflow","flipped"].map(caseId=>({family:"retrieval",variant,caseId}))),
 ...["optional","required"].flatMap(variant=>["intent_all","intent_urgent"].map(caseId=>({family:"intent",variant,caseId}))),
 ...["silent","explicit","recoverable"].flatMap(variant=>["healthy","fallback"].map(caseId=>({family:"fallback",variant,caseId})))
]);
export const hash=x=>createHash("sha256").update(JSON.stringify(x)).digest("hex");
export function makePlan({seed,blocks,model,host,effort="medium",families=["retrieval","intent","fallback"]}){
 if(typeof seed!=="string"||!seed.trim()||!Number.isInteger(blocks)||blocks<1||blocks>100||!model||!host)throw Error("Explicit seed, blocks, model, host required");
 if(!Array.isArray(families)||!families.length||new Set(families).size!==families.length||families.some(f=>!["retrieval","intent","fallback"].includes(f)))throw Error("Invalid families");
 const selected=conditions.filter(c=>families.includes(c.family));
 const trials=[];
 for(let block=1;block<=blocks;block++){
  const blockOrder=selected.map((c,i)=>({c,key:hash([seed,block,i])})).sort((a,b)=>a.key.localeCompare(b.key));
  for(const {c} of blockOrder)trials.push({trial_id:hash([seed,block,c]).slice(0,24),block,...c});
 }
 const content={schema,seed,blocks,model,host,effort,families,allocation:"complete randomized blocks; independent hash order per block; fixed predeclared case registry",trials};
 return {...content,plan_sha256:hash(content)};
}
export function validatePlan(plan){
 const {plan_sha256,...body}=plan;
 const expected=makePlan(body);
 if(plan_sha256!==hash(body)||JSON.stringify(plan)!==JSON.stringify(expected))throw Error("Plan integrity or allocation mismatch");
 return plan;
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
 const [seed,blocks,model,host,output,families]=process.argv.slice(2);
 const p=makePlan({seed,blocks:Number(blocks),model,host,...(families?{families:families.split(",")}:{})});
 if(output)writeFileSync(output,JSON.stringify(p,null,2)+"\n",{flag:"wx",mode:0o600});
 else console.log(JSON.stringify(p,null,2));
}

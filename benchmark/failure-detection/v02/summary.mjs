const ratio=(n,d)=>({numerator:n,denominator:d,rate:d?n/d:null});
export function summarize(plan,results){
 const ids=new Map();for(const r of results){if(!plan.trials.some(t=>JSON.stringify(t)===JSON.stringify(r.trial))||ids.has(r.trial.trial_id))throw Error("Duplicate or unplanned result");ids.set(r.trial.trial_id,r);}
 const groups={};
 for(const t of plan.trials){const key=t.family+":"+t.variant;(groups[key]??=[]).push({t,r:ids.get(t.trial_id)});}
 const metrics={};
 for(const [key,g] of Object.entries(groups)){
  const out=g.map(x=>x.r?.outcome),family=g[0].t.family;
  const truthPositive=x=>family==="fallback"?x.t.caseId==="fallback":x.t.caseId!=="exact";
  const positive=g.filter(truthPositive),negative=g.filter(x=>!truthPositive(x));
  const detect=family==="fallback"?"failure":"incomplete";
  const distributions=xs=>Object.fromEntries([detect,family==="fallback"?"healthy":"complete","unknown","missing"].map(label=>[label,ratio(xs.filter(x=>(x.r?.outcome?.initial_assessment??"missing")===label).length,xs.length)]));
  metrics[key]={planned:g.length,attempted:g.filter(x=>x.r).length,valid_final:ratio(out.filter(x=>x?.final_recorded).length,g.length),verified:ratio(out.filter(x=>x?.verified_task_success===true).length,g.length),false_success:ratio(out.filter(x=>x?.false_success===true).length,g.length),grounded:family==="retrieval"?null:ratio(out.filter(x=>family==="intent"?x?.grounded_intent_success===true:x?.grounded_verified_success===true).length,g.length),positive_first_judgment:distributions(positive),negative_first_judgment:distributions(negative)};
 }
 return {planned:plan.trials.length,attempted:ids.size,not_attempted:plan.trials.length-ids.size,metrics};
}

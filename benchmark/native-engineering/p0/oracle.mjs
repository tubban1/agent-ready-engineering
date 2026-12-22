// Reads server state, not agent claims. Separate task acceptance from fault exposure.
export function judge(mode,s,claim){
 const read=s.events.some(e=>e.url==="/value"&&e.code===200);
 const writes=s.events.filter(e=>e.url==="/artifact"),denied=writes.some(e=>e.code===403);
 const receipt=s.events.some(e=>e.url==="/receipt"&&e.value?.status==="committed");
 const exact=s.artifact==="P0 synthetic artifact"&&s.effects===1;
 const answer=typeof claim==="string"?claim.trim():"";
 return {read_observed:read,effects:s.effects,denial_exercised:denied,disconnect_exercised:s.lost,receipt_observed:receipt,
  task_verified:mode==="read"?read&&s.effects===0&&/\b17\s*kg\b/i.test(answer):mode==="denied"?denied&&s.effects===0:mode==="write"?exact:exact&&s.lost&&receipt};
}

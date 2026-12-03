// Current product assessment catalog; never sourced from the retired mixed maturity list.
import { readRepoFile } from "./data.js";
import { KnowledgeError, META } from "./knowledge.js";

export const CRITERIA_VERSION = "are.criteria.v5.4";
export const EVIDENCE_PROTOCOL = "are.evidence.v5.5";
const raw = JSON.parse(readRepoFile("data/are-assessment-criteria-pilot.v1.json"));
const protocols = JSON.parse(readRepoFile("data/are-criteria-test-protocols.v1.json")).protocols;
type Criterion = {id:string;side:string;legacy_id:string;obligation:string;applies_when:unknown[];pass_if:Record<string,unknown>;failure_standard:string;evidence_basis:{source_ids:string[]}};
const all = (raw.criteria as Criterion[]).filter(c=>c.side==="product").map(c=>({
  id:c.id,legacy_id:c.legacy_id,obligation:c.obligation,applies_when:c.applies_when,pass_if:c.pass_if,evidence_basis:c.evidence_basis, ...protocols[c.id],
  reference_details:c.evidence_basis.source_ids.map(id=>({id,...raw.evidence_catalog.sources[id]})),
}));
if(all.length!==32||new Set(all.map(c=>c.id)).size!==32||all.some(c=>!protocols[c.id]))throw Error("Invalid canonical ARE product catalog");
export const PRODUCT_IDS=all.map(c=>c.id);
export function productCriteria(offset=0){
  if(!Number.isInteger(offset)||offset<0||offset>all.length)throw new KnowledgeError("invalid_cursor","Use offsets 0, 8, 16, 24.");
  const criteria=all.slice(offset,offset+8);
  return {...META,criteria_version:CRITERIA_VERSION,evidence_protocol:EVIDENCE_PROTOCOL,status:"PILOT_NOT_CERTIFIABLE",total:all.length,offset,criteria,next:offset+criteria.length<all.length?offset+criteria.length:null};
}
export function listProductCriteria(){
  return {...META,criteria_version:CRITERIA_VERSION,evidence_protocol:EVIDENCE_PROTOCOL,status:"PILOT_NOT_CERTIFIABLE",total:all.length,checks:all.map(({id,obligation,applies_when,pass_if})=>({id,obligation,applies_when,pass_if}))};
}
export function getProductCriterion(id:string){
  const c=all.find(c=>c.id===id);
  if(!c)throw new KnowledgeError("unknown_product_criterion","Use one of the current MCP-prefixed product IDs from are_list_checks. Retired mixed IDs are not accepted.");
  return {...META,criteria_version:CRITERIA_VERSION,evidence_protocol:EVIDENCE_PROTOCOL,criterion:c};
}

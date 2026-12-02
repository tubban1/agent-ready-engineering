// V5.5 external-oracle source binding, vendor-agnostic and deterministic.
// A claim of independent truth must match a byte-preserved outside-source snapshot.
// This does not attest the snapshot's network provenance: a human or server-side
// collection is still required for source authenticity.
const parsed=s=>{try{return JSON.parse(s)}catch{return null}};
const record=v=>!!v&&typeof v==="object"&&!Array.isArray(v);
function pointerValue(root,pointer){
 if(typeof pointer!=="string"||!pointer.startsWith("/")||pointer.length>350||
    pointer.includes("#"))return {found:false};
 let v=root;
 for(const token of pointer.slice(1).split("/")){
  const key=token.replace(/~1/g,"/").replace(/~0/g,"~");
  if(v===null||typeof v!=="object"||!Object.hasOwn(v,key))return {found:false};
  v=v[key];
 }
 return {found:v!==undefined,value:v};
}
function sameScalar(a,b){
 return a===b&&(typeof a==="string"||typeof a==="number"||typeof a==="boolean")&&
   (typeof a!=="number"||Number.isFinite(a));
}
export function externalOracleSourceCheck(artifact,refs){
 if(artifact?.kind!=="oracle"||artifact.oracle_method!=="external_source")
  return {valid:true,verified:false,code:"NOT_EXTERNAL_SOURCE"};
 const o=parsed(artifact.content);
 if(!record(o))return {valid:false,code:"oracle_external_payload_invalid",
  message:"External oracle content must be a JSON object."};
 const id=o.source_snapshot_ref;
 if(typeof id!=="string"||id.length<3||id.length>240)
  return {valid:false,code:"oracle_external_snapshot_required",
   message:"An external_source PASS must attach a SHA-256 addressed oracle_snapshot containing the ORIGINAL independent HTTP response, not merely link to a URL."};
 const a=refs.get(id),snapshot=a?.kind==="oracle_snapshot"?parsed(a.content):null;
 if(!record(snapshot)||snapshot.protocol!=="oracle.external-http-snapshot.v1"||
   typeof snapshot.body!=="string"||!snapshot.body||
   snapshot.http_status!==200||Number.isNaN(Date.parse(snapshot.captured_at||"")))
  return {valid:false,code:"oracle_external_snapshot_invalid",
   message:"Snapshot needs protocol oracle.external-http-snapshot.v1, raw HTTP body, status 200, timestamp and source_url."};
 if(typeof o.source!=="string"||snapshot.source_url!==o.source||
   o.lineage?.oracle_upstream!==o.source)
  return {valid:false,code:"oracle_external_snapshot_source_mismatch",
   message:"Snapshot source_url, Oracle source and oracle_upstream must identify the exact same independent request including parameters."};
 const raw=parsed(snapshot.body);
 if(raw===null||raw===undefined)
  return {valid:false,code:"oracle_external_snapshot_body_invalid",
   message:"Expected values must be extracted from an original JSON HTTP response body, not a synthesized explanation."};
 const lookup=pointerValue(raw,o.source_value_pointer);
 if(!lookup.found)
  return {valid:false,code:"oracle_external_expected_pointer_missing",
   message:"source_value_pointer must resolve inside the snapshot's original JSON body."};
 if(!sameScalar(lookup.value,o.expected))
  return {valid:false,code:"oracle_external_expected_mismatch",
   message:"Oracle expected value contradicts independent source snapshot at source_value_pointer; do not claim that the Agent outcome is independently verified."};
 if(o.comparison?.operator==="approx"&&
    !(typeof o.comparison.tolerance==="number"&&Number.isFinite(o.comparison.tolerance)&&o.comparison.tolerance>=0))
  return {valid:false,code:"oracle_external_tolerance_invalid",
   message:"A numeric approximate comparison needs an explicit nonnegative tolerance."};
 return {valid:true,verified:false,code:"SNAPSHOT_VALUE_CORROBORATED",
  message:"Expected value matches the assessor-supplied external raw snapshot; independent capture provenance still needs review."};
}

import test from "node:test";
import assert from "node:assert/strict";
import {createHash} from "node:crypto";
import {externalOracleSourceCheck} from "./oracle-source-integrity.mjs";

const artifact=(id,kind,content,oracle_method="external_source")=>({
 id,kind,oracle_method,content:JSON.stringify(content),
 sha256:createHash("sha256").update(JSON.stringify(content)).digest("hex"),
 provenance:"independent read-only raw snapshot collected by assessor"
});
const source="https://router.project-osrm.org/route/v1/foot/116.397755,39.903182;116.401304,39.905374?overview=false";
const raw={code:"Ok",routes:[{distance:1364.4,duration:193.2}],waypoints:[{},{}]};
function fixture(expected){
 const snap=artifact("osrm-snapshot","oracle_snapshot",{
  protocol:"oracle.external-http-snapshot.v1",source_url:source,
  captured_at:"2026-12-02T20:56:40Z",http_status:200,
  body:JSON.stringify(raw)
 });
 const proof=artifact("osrm-oracle","oracle",{
  method_description:"Compare routing distance against a separately observed OSRM route",
  source,trace_ref:"native-walk",
  lineage:{evaluated_upstream:"https://mcp.amap.com/mcp",oracle_upstream:source,relation:"INDEPENDENT"},
  coverage:{kind:"POINT",completeness:"NOT_APPLICABLE",reason:"Single route length scalar"},
  actual_pointer:"/result/content/0/text#/route/paths/0/distance",
  expected,actual:696,source_snapshot_ref:"osrm-snapshot",
  source_value_pointer:"/routes/0/distance",
  comparison:{operator:"approx",tolerance:800,passed:true}
 });
 return {snap,proof,refs:new Map([[snap.id,snap],[proof.id,proof]])};
}
test("Amap 696m claim is rejected if independent OSRM snapshot records 1364.4m",()=>{
 const f=fixture(696);
 assert.deepEqual(externalOracleSourceCheck(f.proof,f.refs).code,"oracle_external_expected_mismatch");
});
test("external snapshot value must be derived by exact pointer and source URL",()=>{
 const f=fixture(1364.4);
 assert.equal(externalOracleSourceCheck(f.proof,f.refs).valid,true);
 const body=JSON.parse(f.proof.content);
 body.source_value_pointer="/routes/1/distance";
 f.proof.content=JSON.stringify(body);
 assert.equal(externalOracleSourceCheck(f.proof,f.refs).code,"oracle_external_expected_pointer_missing");
 body.source_value_pointer="/routes/0/distance";
 body.source="https://fake.example/data";
 f.proof.content=JSON.stringify(body);
 assert.equal(externalOracleSourceCheck(f.proof,f.refs).code,"oracle_external_snapshot_source_mismatch");
});
test("external Oracle cannot cite only a URL, a summary or a synthetic expected result",()=>{
 const f=fixture(1364.4);const o=JSON.parse(f.proof.content);
 delete o.source_snapshot_ref; f.proof.content=JSON.stringify(o);
 assert.equal(externalOracleSourceCheck(f.proof,f.refs).code,"oracle_external_snapshot_required");
 o.source_snapshot_ref="osrm-snapshot";f.proof.content=JSON.stringify(o);
 const bad=JSON.parse(f.snap.content);bad.body=JSON.stringify({routes:[{distance:696}]});bad.http_status=404;
 f.snap.content=JSON.stringify(bad);
 assert.equal(externalOracleSourceCheck(f.proof,f.refs).code,"oracle_external_snapshot_invalid");
});
test("known fixtures do not pretend to be independently downloaded HTTP evidence",()=>{
 const f=fixture(696);f.proof.oracle_method="known_fixture";
 const x=externalOracleSourceCheck(f.proof,f.refs);
 assert.equal(x.valid,true);
 assert.equal(x.verified,false);
});

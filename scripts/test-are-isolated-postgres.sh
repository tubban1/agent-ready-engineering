#!/bin/bash
set -euo pipefail
export LC_ALL=C LANG=C
PGBIN="${PGBIN:-/opt/homebrew/opt/postgresql@16/bin}"
cd "$(dirname "$0")/.."
# Isolated test-only bootstrap of the pre-existing candidate catalog shape. No production records or credentials.
ROOT=$(mktemp -d /tmp/are-db-20261203.XXXXXX)
trap '"$PGBIN/pg_ctl" -D "$ROOT/db" -m immediate stop >/dev/null 2>&1 || true; rm -rf "$ROOT"' EXIT
"$PGBIN/initdb" -D "$ROOT/db" -A trust --no-locale >/dev/null
"$PGBIN/pg_ctl" -D "$ROOT/db" -l "$ROOT/pg.log" -o "-k $ROOT -h '' -p 55439" start >/dev/null || { cat "$ROOT/pg.log"; exit 1; }
export PGHOST="$ROOT" PGPORT=55439 PGDATABASE=postgres
psql="$PGBIN/psql"
"$psql" -X -q -v ON_ERROR_STOP=1 <<'SQL'
CREATE SCHEMA are_eval;
CREATE TABLE are_eval.benchmark_study_candidates (
 cohort_id text NOT NULL, repository_key text NOT NULL, world2_service_id uuid NOT NULL,
 repository_owner text NOT NULL, display_name text NOT NULL, registry_name text, tool_hash text,
 tool_count integer, observed_tool_count integer, manifest_bytes integer, source_probe_checked_at timestamptz,
 sampling_bucket text, stage text NOT NULL DEFAULT 'manifest_preflight', evidence_scope text NOT NULL DEFAULT 'world2_observed_tools_list_metadata_only',
 repository_match_verified boolean NOT NULL DEFAULT false, creator_contact_verified boolean NOT NULL DEFAULT false,
 outreach_status text NOT NULL DEFAULT 'not_started', first_review_at timestamptz NOT NULL DEFAULT now(),
 PRIMARY KEY(cohort_id,repository_key)
);
SQL
for f in migrations/0{04,05,06,07,08,09,10,11,12,13,14,15,16,17,18,19,20,21,22}_*.sql; do
  [ -f "$f" ] || continue
  "$psql" -X -q -v ON_ERROR_STOP=1 -f "$f" >/dev/null
done
echo "PostgreSQL 16 isolated migrations 004–022 applied successfully"
export ARE_TEST_PSQL="$psql"
node --input-type=module <<'JS'
import {spawnSync} from "node:child_process";
import assert from "node:assert/strict";
import {makeHandler} from "./functions/are-intake/index.mjs";
import {createHash} from "node:crypto";
const sql=async(q,args=[])=>{
 const literal=v=>v===null||v===undefined?"NULL":"'"+String(v).replaceAll("'","''")+"'";
 const statement=args.length?"PREPARE run AS "+q+"; EXECUTE run("+args.map(literal).join(",")+");":q+";";
 const p=spawnSync(process.env.ARE_TEST_PSQL,["-X","-A","-t","-q","-v","ON_ERROR_STOP=1"],{encoding:"utf8",input:statement});
 if(p.status!==0)throw Error(p.stderr);
 return JSON.parse(p.stdout.trim());
};
const h=makeHandler({sql,githubVerify:async()=>{throw Error("Unexpected GitHub verification")}});
const post=(path,data,token)=>new Request("https://are.world2.co"+path,{method:"POST",headers:{"content-type":"application/json",...(token?{authorization:"Bearer "+token}:{})},body:JSON.stringify(data)});
for(const mode of ["PROJECT_SELF","ARE_INDEPENDENT"]){
 const init=await h(post("/v3/assessment/begin",{display_name:"Local SQL fixture",target_type:"DATA",transport:"CLI",task_scope:"Read authorized fixture metadata only",dimensions:["DATA"],evaluator_mode:mode,owner_organization:"Fixture Owner",assessor_organization:mode==="PROJECT_SELF"?"Fixture Owner":"Fixture Research",observed_version:"fixture-1",authorization_scope:"No writes, no external effects",auth_mode:"NONE"}));
 assert.equal(init.status,201,await init.clone().text());
 const created=await init.json(), token=created.task_token, plan=created.task.plan_snapshot;
 const read=await (await h(post("/v3/task/read",{},token))).json();
 const pack=read.evidence_package_template;
 const artifact=(id,kind,obj)=>{const content=JSON.stringify(obj);return {id,kind,content,sha256:createHash("sha256").update(content).digest("hex"),provenance:"Isolated PostgreSQL integration fixture"}};
 const now=new Date().toISOString(),actual=spawnSync("printf",["%s",JSON.stringify({operations:["read_records"]})],{encoding:"utf8"});
 const trace=artifact("native-trace-1","native_trace",{protocol:"are.native-observation.v1",surface:plan.observation_surface,version:plan.observed_version,transport:"CLI",operation:"inventory",scenario:"inventory_compare",observed_at:now,request:"printf isolated fixture",response:{format:"JSON",body:actual.stdout,exit_code:actual.status}});
 const ref=artifact("native-snapshot-1","native_snapshot",{protocol:"are.native-reference.v1",source:"fixture:expected-inventory",version:"fixture-1",captured_at:now,body:JSON.stringify({operations:["read_records"]})});
 const oracle=artifact("native-oracle-1","native_oracle",{protocol:"are.native-oracle.v1",trace_ref:trace.id,snapshot_ref:ref.id,actual_pointer:"/operations",expected_pointer:"/operations",comparison:"eq",lineage:{relation:"INDEPENDENT",evaluated_upstream:"fixture:target-program",oracle_upstream:"fixture:expected-inventory"}});
 pack.evidence_artifacts=[trace,ref,oracle];
 Object.assign(pack.report.findings.find(f=>f.check_id==="NATIVE-DISCOVERY"),{status:"PASS",evidence_ref:trace.id,samples:[{trace_ref:trace.id,oracle_ref:oracle.id,scenario:"inventory_compare"}]});
 const v=await (await h(post("/v3/task/validate",pack,token))).json();assert.equal(v.valid,true,JSON.stringify(v.errors));
 const res=await h(post("/v3/task/submit",pack,token));assert.equal(res.status,200,await res.clone().text());
 const receipt=await res.json();assert.equal(receipt.task_token_closed,true);
 assert.equal((await h(post("/v3/task/submit",pack,token))).status,403);
 console.log(mode+" real PostgreSQL creation, validation, submission and token invalidation: PASS");
}
const counts=await sql("SELECT json_build_object('targets',(SELECT count(*) FROM are_eval.private_evaluation_target_catalog WHERE cohort_id='ARE-MANUAL-20261203'),'runs',(SELECT count(*) FROM are_eval.private_evaluation_runs WHERE cohort_id='ARE-MANUAL-20261203'),'closed',(SELECT count(*) FROM are_eval.private_assessment_tasks WHERE cohort_id='ARE-MANUAL-20261203' AND revoked_at IS NOT NULL))::text");
assert.deepEqual(counts,{targets:2,runs:2,closed:2});console.log(JSON.stringify(counts));
JS

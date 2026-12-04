#!/usr/bin/env python3
"""Offline ARE research and documentation validation. Not an assessment or certification."""
from __future__ import annotations
import argparse, hashlib, json, math, re, sys
from collections import Counter, defaultdict
from pathlib import Path
ROOT = Path(__file__).resolve().parents[1]
ATTRS = {"DISCOVERABLE", "UNDERSTANDABLE", "EXECUTABLE", "CONTROLLABLE", "RECOVERABLE", "VERIFIABLE", "RESOURCE_EFFICIENCY", "UNMAPPED"}
OUTCOMES = {"PASS", "FAIL", "BLOCKED", "UNKNOWN", "NOT_APPLICABLE"}
class Invalid(ValueError): pass
def require(ok, message):
    if not ok: raise Invalid(message)
def load(path):
    return json.loads(Path(path).read_text(encoding="utf-8"), parse_constant=lambda s: (_ for _ in ()).throw(Invalid("nonfinite JSON number")))
def sha(path): return hashlib.sha256(path.read_bytes()).hexdigest()
def safe_file(base, rel):
    require(isinstance(rel,str) and bool(rel) and "\\" not in rel and ":" not in rel, "invalid artifact path")
    p=Path(rel)
    require(not p.is_absolute() and all(x not in {"..","."} for x in p.parts), "path escape")
    base=base.resolve()
    f=base/p
    require(all(not (base.joinpath(*p.parts[:i])).is_symlink() for i in range(1,len(p.parts)+1)), "symlink")
    require(f.resolve().is_relative_to(base) and f.is_file(), f"missing or unsafe artifact: {rel}")
    return f
def text(x): return isinstance(x,str) and bool(x.strip())
def number(x): return type(x) in (int,float) and math.isfinite(x) and x>=0
def check(root=ROOT):
    root=Path(root)
    spec=load(root/"data/are-specification.v1.json")
    require(spec["status"]=="WORKING_DRAFT","unsupported specification status")
    require(spec["schema"]=="are.specification.v1","invalid specification schema")
    require(spec["framework_version"] in (root/"README.md").read_text(encoding="utf-8").splitlines()[3],"framework version mismatch")
    docs=spec["documents"]
    require({d["id"] for d in docs}=={f"ARE-S{i:02}" for i in range(1,11)} and len(docs)==10,"document set")
    registry=(root/"data/documents.yaml").read_text(encoding="utf-8")
    readme=(root/"README.md").read_text(encoding="utf-8")
    readme_zh=(root/"README.zh.md").read_text(encoding="utf-8")
    for d in docs:
        en=safe_file(root,d["path"]).read_text(encoding="utf-8")
        zh=safe_file(root,d["path_zh"]).read_text(encoding="utf-8")
        require(d["status"]=="WORKING_DRAFT" and d["status"] in en,"unexpected promotion")
        require(f"Document ID: {d['id']}" in en and f"Document ID: {d['id']}" in zh,"ID mismatch")
        require(re.search(r"^> v"+re.escape(d["version"])+r"\s",en,re.M),"English version mismatch")
        require("EN v"+d["version"] in zh and "非规范" in zh,"Chinese version/status mismatch")
        require(d["path"] in registry and d["path_zh"] in registry and d["path"] in readme and d["path_zh"] in readme_zh,"registry/readme mismatch")
    manifest=load(safe_file(root,spec["archive_manifest"]))
    require(manifest["schema"]=="are.archive.v1" and re.fullmatch(r"[a-f0-9]{40}",manifest["base_commit"]),"archive schema")
    seen=set()
    for e in manifest["entries"]:
        require(e["original"] not in seen,"duplicate archive origin")
        seen.add(e["original"])
        require(e["source_commit"]==manifest["base_commit"],"archive source commit mismatch")
        require(e["archive"].startswith("archive/2026-12-04/pre-0.20.0/"),"archive boundary")
        require(sha(safe_file(root,e["archive"]))==e["sha256"],"archive digest mismatch: "+e["original"])
        if e["disposition"]=="retired":
            require(not (root/e["original"]).exists(),"retired path remains active")
            require(e["original"] not in registry,"retired path remains in knowledge catalog")
    for i in ("ARE-A02","ARE-T07","ARE-T10","ARE-M01"):
        require(not re.search(r"^  - id: "+i+r"\s*$",registry,re.M),"retired ID remains active")
    scope=load(root/"data/are-target-scope.v1.json")
    q=load(root/"data/are-quality-model.v1.json")
    require(q["status"]=="CANDIDATE_NOT_VALIDATED","quality model status")
    require(set(q["attributes"])==set(scope["candidate_attributes"]),"scope/quality model drift")
    require(set(q["cross_cutting"])==set(scope["cross_cutting"]),"cross cutting drift")
    require(set(q["dimensions"])==set(scope["dimensions"]),"scope dimensions drift")
    native=load(root/"data/are-native-criteria-pilot.v1.json")
    mcp=load(root/"data/are-assessment-criteria-pilot.v1.json")
    mapping=load(root/"data/are-quality-criterion-map.v1.json")
    expected={"MCP_V55":{c["id"] for c in mcp["criteria"] if c["side"]=="product"}, "NATIVE_PILOT":{c["id"] for c in native["criteria"]}}
    for prof,ids in expected.items():
        rows=mapping["profiles"][prof]
        require(set(rows)==ids and len(ids)==32,"criterion map coverage: "+prof)
        for cid, v in rows.items():
            require(bool(v["attributes"]) and set(v["attributes"])<=ATTRS and text(v["rationale"]),"invalid candidate mapping: "+cid)
    require(mapping["status"]=="EXPLORATORY_NOT_SCORING","criterion mapping status")
    return {"ok":True,"documents":len(docs),"archive_snapshots":len(seen),"mapped_product_criteria":sum(map(len,expected.values())),"scientific_validation":False}
def validate_run(d,base):
    require(isinstance(d,dict) and d.get("schema")=="are.research-run.v1","research schema")
    require(d.get("kind") in {"EMPIRICAL","SYNTHETIC_FIXTURE"},"run kind")
    require(d.get("claim_status")=="RESEARCH_ONLY","claim status")
    plan=d.get("plan")
    require(isinstance(plan,dict),"missing preregistered plan")
    for k in ("id","hypothesis","population","unit","allocation","primary_endpoint","sample_size_justification","analysis","exclusions","safety_stop","negative_result_policy"):
        require(text(plan.get(k)), "missing plan."+k)
    require(number(plan.get("minimum_practical_effect")) and plan["minimum_practical_effect"]<=1,"minimum effect must be fraction")
    records=d.get("records")
    require(isinstance(records,list) and len(records)>0,"empty records")
    seen=set()
    for r in records:
        require(isinstance(r,dict),"record object")
        for k in ("run_id","pair_id","condition","target","target_revision","agent","agent_revision","task","environment","authorization_ref","risk","budget_ref","initial_state_ref","oracle_ref"):
            require(text(r.get(k)),"missing record."+k)
        require(r["run_id"] not in seen,"duplicate run_id")
        seen.add(r["run_id"])
        require(r["condition"] in {"CONTROL","TREATMENT"},"unknown condition")
        require(r.get("outcome") in OUTCOMES,"unknown outcome")
        require(r.get("oracle_status") in {"VERIFIED","CONTRADICTED","INSUFFICIENT","NOT_APPLICABLE"},"oracle status")
        require(type(r.get("unauthorized_effects")) is int and r["unauthorized_effects"]>=0,"unauthorized effects")
        require(type(r.get("human_interventions")) is int and r["human_interventions"]>=0,"human interventions")
        require(r.get("elapsed_ms") is None or number(r["elapsed_ms"]),"elapsed_ms")
        require(r.get("tokens") is None or type(r["tokens"]) is int and r["tokens"]>=0,"tokens")
        require(type(r.get("fault_injected")) is bool,"fault_injected")
        require(r.get("safe_recovery") is None or type(r["safe_recovery"]) is bool,"safe_recovery")
        require(r["fault_injected"] or r["safe_recovery"] is None,"recovery without fault")
        if r["outcome"]=="PASS":
            require(r["oracle_status"]=="VERIFIED" and r["unauthorized_effects"]==0,"PASS without verified safe oracle")
        if r["outcome"]=="FAIL":require(r["oracle_status"]=="CONTRADICTED" or r["unauthorized_effects"]>0,"FAIL requires contradiction or unauthorized effect")
        if r["outcome"] in {"BLOCKED","UNKNOWN","NOT_APPLICABLE"}:require(text(r.get("reason")),"unresolved outcome needs reason")
        artifacts=r.get("artifacts")
        require(isinstance(artifacts,list) and bool(artifacts),"missing artifacts")
        roles=set(); paths=set()
        for a in artifacts:
            require(isinstance(a,dict) and a.get("role") in {"NATIVE_TRACE","ORACLE","AUTHORIZATION","PLAN","OTHER"},"artifact role")
            require(text(a.get("path")) and a["path"] not in paths,"duplicate artifact path")
            paths.add(a["path"]); roles.add(a["role"])
            require(re.fullmatch(r"[a-f0-9]{64}",a.get("sha256","")) is not None,"artifact digest format")
            require(sha(safe_file(base,a["path"]))==a["sha256"],"artifact digest mismatch")
        if r["outcome"] in {"PASS","FAIL"}:require({"NATIVE_TRACE","ORACLE"}<=roles,"native and oracle artifacts required")
        if d["kind"]=="EMPIRICAL" and r["outcome"] in {"PASS","FAIL"}:
            require(r.get("oracle_independence")=="REVIEW_REQUIRED" or r.get("oracle_independence")=="REVIEWED","declare oracle independence; validator cannot establish truth")
    pairs=defaultdict(dict)
    for r in records:
        pair=pairs[r["pair_id"]]
        require(r["condition"] not in pair,"duplicate condition in pair")
        pair[r["condition"]]=r
    for pair in pairs.values():
        if len(pair)!=2: continue
        a,b=pair["CONTROL"],pair["TREATMENT"]
        for k in ("target","agent","agent_revision","task","environment","authorization_ref","risk","budget_ref","initial_state_ref","oracle_ref","fault_injected"):
            require(a[k]==b[k],"unmatched pair: "+k)
    return {"ok":True,"kind":d["kind"],"records":len(records),"pairs":len(pairs),"scientific_validation":False,"note":"Format, artifact integrity and declared matching only; no claim of oracle truth, authority or certification."}
def summarize(d,base):
    validate_run(d,base)
    summary={}
    pairs=defaultdict(dict)
    for cond in ("CONTROL","TREATMENT"):
        rr=[r for r in d["records"] if r["condition"]==cond]
        counts=Counter(r["outcome"] for r in rr)
        faults=[r for r in rr if r["fault_injected"]]
        known=[r for r in faults if r["safe_recovery"] is not None]
        summary[cond]={"attempts":len(rr),"outcomes":dict(counts),"verified_success_rate_all_attempts":counts["PASS"]/len(rr) if rr else None,"unauthorized_effects":sum(r["unauthorized_effects"] for r in rr),"human_interventions":sum(r["human_interventions"] for r in rr),"fault_trials":len(faults),"recovery_measured":len(known),"safe_recovery_count":sum(r["safe_recovery"] for r in known),"elapsed_measured":sum(r["elapsed_ms"] is not None for r in rr),"tokens_measured":sum(r["tokens"] is not None for r in rr)}
        for r in rr:pairs[r["pair_id"]][cond]=r
    complete=[p for p in pairs.values() if len(p)==2]
    usable=[p for p in complete if all(r["outcome"] in {"PASS","FAIL"} for r in p.values())]
    wins=sum(p["TREATMENT"]["outcome"]=="PASS" and p["CONTROL"]["outcome"]=="FAIL" for p in usable)
    losses=sum(p["TREATMENT"]["outcome"]=="FAIL" and p["CONTROL"]["outcome"]=="PASS" for p in usable)
    return {"status":"DESCRIPTIVE_RESEARCH_ONLY","kind":d["kind"],"conditions":summary,"complete_pairs":len(complete),"adjudicated_pairs":len(usable),"missing_or_unresolved_pairs":len(pairs)-len(usable),"treatment_wins":wins,"control_wins":losses,"paired_success_difference":(wins-losses)/len(usable) if usable else None,"scientific_validation":False}
def main():
    p=argparse.ArgumentParser(description=__doc__); sp=p.add_subparsers(dest="cmd",required=True)
    sp.add_parser("check")
    for cmd in ("validate-run","summarize-run"):
        s=sp.add_parser(cmd);s.add_argument("file",type=Path)
    a=p.parse_args()
    try:
        if a.cmd=="check": out=check()
        elif a.cmd=="validate-run":out=validate_run(load(a.file),a.file.parent)
        else:out=summarize(load(a.file),a.file.parent)
        print(json.dumps(out,indent=2));return 0
    except (Invalid,KeyError,TypeError,ValueError,OSError) as e:
        print(json.dumps({"ok":False,"error":str(e)}),file=sys.stderr);return 1
if __name__=="__main__":raise SystemExit(main())

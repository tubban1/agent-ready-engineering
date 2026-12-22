"""Research-only checks. No DB writes, official verdicts, or identity authentication."""
import hashlib
import json
import re
import sys

FIELDS = {"runs", "missing_version", "missing_source_revision", "full_git_sha", "with_submission", "with_verdict"}
STATES = {"NEEDS_EVIDENCE", "READY_FOR_OUTREACH", "READY_FOR_REVIEW"}
HEX = re.compile(r"[0-9a-f]{64}")
GIT = re.compile(r"[0-9a-f]{40}")

def summarize(rows):
    totals = dict.fromkeys(FIELDS, 0)
    seen = set()
    for row in rows:
        if set(row) != FIELDS | {"state"} or row["state"] not in STATES or row["state"] in seen:
            raise ValueError("unknown, duplicate or private field in aggregate")
        seen.add(row["state"])
        for key in FIELDS:
            v = row[key]
            if type(v) is not int or not 0 <= v <= row["runs"]:
                raise ValueError("invalid count")
            totals[key] += v
        if row["full_git_sha"] + row["missing_source_revision"] > row["runs"]:
            raise ValueError("inconsistent revision counts")
    return {**totals, "without_submission": totals["runs"] - totals["with_submission"],
            "without_verdict": totals["runs"] - totals["with_verdict"],
            "without_full_git_sha": totals["runs"] - totals["full_git_sha"]}

def evidence_digest(data):
    return hashlib.sha256(data).hexdigest()

def review_gaps(case, review, evidence_bytes):
    """Private, locally supplied records; return candidate gaps, not a formal verdict.
    Actor and organization IDs must be verified by an independent operator.
    """
    gaps = []
    for key in ("case_id", "assessor_id", "assessor_org", "source_revision", "observed_version", "evidence_sha256"):
        if not isinstance(case.get(key), str) or not case[key].strip():
            gaps.append("missing_case_" + key)
    for key in ("reviewer_id", "reviewer_org", "case_id", "source_revision", "observed_version", "evidence_sha256", "rationale"):
        if not isinstance(review.get(key), str) or not review[key].strip():
            gaps.append("missing_review_" + key)
    for key in ("case_id", "source_revision", "observed_version", "evidence_sha256"):
        if review.get(key) != case.get(key):
            gaps.append("binding_" + key)
    if not GIT.fullmatch(str(case.get("source_revision", ""))):
        gaps.append("revision_not_full_git_sha")
    if review.get("reviewer_id") == case.get("assessor_id") or review.get("reviewer_org") == case.get("assessor_org"):
        gaps.append("independence_conflict")
    if not HEX.fullmatch(str(case.get("evidence_sha256", ""))) or evidence_digest(evidence_bytes) != case.get("evidence_sha256"):
        gaps.append("evidence_hash_mismatch")
    if case.get("review_authorized") is not True:
        gaps.append("review_not_authorized")
    if review.get("conflict_disclosed_clear") is not True:
        gaps.append("conflict_not_cleared")
    if review.get("decision") not in ("SUPPORTS", "DISPUTES", "INSUFFICIENT"):
        gaps.append("invalid_research_decision")
    return sorted(set(gaps))

if __name__ == "__main__":
    with open(sys.argv[1], encoding="utf-8-sig") as f:
        snapshot = json.load(f)
    print(json.dumps(summarize(snapshot["rows"]), indent=2, sort_keys=True))

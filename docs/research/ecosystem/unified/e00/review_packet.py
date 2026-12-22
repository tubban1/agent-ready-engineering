"""Private review packet CLI. No database mutations or automatic official decisions."""
import argparse, json
from pathlib import Path
from registry import review_gaps, evidence_digest
def read(p): return json.loads(Path(p).read_text(encoding="utf-8-sig"))
def verify(case, review, evidence, identity_checked=False):
    gaps=review_gaps(case,review,evidence)
    if not identity_checked: gaps.append("independent_operator_identity_check_required")
    return {"status":"CANDIDATE_FOR_STEWARD_REVIEW" if not gaps else "BLOCKED",
            "gaps":sorted(set(gaps)), "evidence_sha256":evidence_digest(evidence),
            "official_verdict":False}
if __name__=="__main__":
    p=argparse.ArgumentParser()
    p.add_argument("case");p.add_argument("review");p.add_argument("evidence")
    a=p.parse_args()
    # CLI deliberately cannot self-attest independent identity.
    print(json.dumps(verify(read(a.case),read(a.review),Path(a.evidence).read_bytes()),indent=2))

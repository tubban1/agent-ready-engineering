import unittest
from registry import summarize, review_gaps, evidence_digest
import json
from pathlib import Path

class RegistryTests(unittest.TestCase):
    def setUp(self):
        self.data = b"synthetic evidence"
        self.case = dict(case_id="test", assessor_id="a", assessor_org="org-a",
            source_revision="a"*40, observed_version="1", evidence_sha256=evidence_digest(self.data),
            review_authorized=True)
        self.review = dict(case_id="test", reviewer_id="b", reviewer_org="org-b",
            source_revision="a"*40, observed_version="1", evidence_sha256=evidence_digest(self.data),
            rationale="Synthetic test", conflict_disclosed_clear=True, decision="SUPPORTS")
    def test_aggregate(self):
        rows = json.loads((Path(__file__).parent/"synthetic.json").read_text())["rows"]
        r = summarize(rows)
        self.assertEqual((r["runs"], r["without_submission"], r["without_verdict"], r["without_full_git_sha"]), (3,1,3,1))
    def test_no_private_fields(self):
        rows = json.loads((Path(__file__).parent/"synthetic.json").read_text())["rows"]
        rows[0]["private_id"]="test"
        with self.assertRaises(ValueError): summarize(rows)
    def test_independent_candidate(self):
        self.assertEqual(review_gaps(self.case,self.review,self.data), [])
    def test_same_actor(self):
        self.review["reviewer_id"]="a"
        self.assertIn("independence_conflict",review_gaps(self.case,self.review,self.data))
    def test_same_org(self):
        self.review["reviewer_org"]="org-a"
        self.assertIn("independence_conflict",review_gaps(self.case,self.review,self.data))
    def test_tamper(self):
        self.assertIn("evidence_hash_mismatch",review_gaps(self.case,self.review,b"changed"))
    def test_revision_binding(self):
        self.review["source_revision"]="b"*40
        self.assertIn("binding_source_revision",review_gaps(self.case,self.review,self.data))
    def test_no_consent(self):
        self.case["review_authorized"]=False
        self.assertIn("review_not_authorized",review_gaps(self.case,self.review,self.data))
    def test_no_conflict_declaration(self):
        self.review.pop("conflict_disclosed_clear")
        self.assertIn("conflict_not_cleared",review_gaps(self.case,self.review,self.data))
if __name__=="__main__": unittest.main()

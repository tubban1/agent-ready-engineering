import unittest
from review_packet import verify
from registry import evidence_digest
class TestPacket(unittest.TestCase):
 def test_missing_review(self):
  self.assertEqual(verify({}, {}, b"test")["status"],"BLOCKED")
 def test_candidate(self):
  c=dict(case_id="synthetic",assessor_id="a",assessor_org="org-a",source_revision="a"*40,observed_version="1",evidence_sha256=evidence_digest(b"test"),review_authorized=True)
  r=dict(c,reviewer_id="b",reviewer_org="org-b",rationale="synthetic fixture",conflict_disclosed_clear=True,decision="SUPPORTS")
  self.assertEqual(verify(c,r,b"test")["status"],"BLOCKED")
  self.assertEqual(verify(c,r,b"test",True)["status"],"CANDIDATE_FOR_STEWARD_REVIEW")
  self.assertFalse(verify(c,r,b"test",True)["official_verdict"])
if __name__=="__main__": unittest.main()

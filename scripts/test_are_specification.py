import copy, hashlib, tempfile, unittest
from pathlib import Path
from scripts.are_specification import check, validate_run, summarize, Invalid
class SpecificationTests(unittest.TestCase):
    def test_catalog_and_archives(self): self.assertEqual(check()["mapped_product_criteria"],64)
    def setUp(self):
        self.tmp=tempfile.TemporaryDirectory();self.base=Path(self.tmp.name)
        artifacts=[]
        for name,role in [("trace.txt","NATIVE_TRACE"),("oracle.txt","ORACLE")]:
            p=self.base/name;p.write_text("synthetic fixture "+role)
            artifacts.append({"path":name,"role":role,"sha256":hashlib.sha256(p.read_bytes()).hexdigest()})
        plan={k:"fixture" for k in ("id","hypothesis","population","unit","allocation","primary_endpoint","sample_size_justification","analysis","exclusions","safety_stop","negative_result_policy")};plan["minimum_practical_effect"]=0.1
        r={k:"fixture" for k in ("pair_id","target","target_revision","agent","agent_revision","task","environment","authorization_ref","risk","budget_ref","initial_state_ref","oracle_ref")}
        r.update(run_id="a",condition="CONTROL",outcome="FAIL",oracle_status="CONTRADICTED",unauthorized_effects=0,human_interventions=0,elapsed_ms=10,tokens=None,fault_injected=False,safe_recovery=None,artifacts=artifacts)
        t=copy.deepcopy(r);t.update(run_id="b",condition="TREATMENT",outcome="PASS",oracle_status="VERIFIED",target_revision="fixture-v2")
        self.d={"schema":"are.research-run.v1","kind":"SYNTHETIC_FIXTURE","claim_status":"RESEARCH_ONLY","plan":plan,"records":[r,t]}
    def tearDown(self):self.tmp.cleanup()
    def test_valid_pair(self):
        self.assertTrue(validate_run(self.d,self.base)["ok"]);s=summarize(self.d,self.base);self.assertEqual(s["paired_success_difference"],1);self.assertFalse(s["scientific_validation"])
    def test_unknown_not_pass(self):
        self.d["records"][1].update(outcome="UNKNOWN",oracle_status="INSUFFICIENT",reason="not observed");s=summarize(self.d,self.base);self.assertEqual(s["conditions"]["TREATMENT"]["verified_success_rate_all_attempts"],0);self.assertIsNone(s["paired_success_difference"])
    def test_false_pass(self):
        self.d["records"][1]["oracle_status"]="INSUFFICIENT"
        with self.assertRaises(Invalid):validate_run(self.d,self.base)
    def test_unsafe_pass(self):
        self.d["records"][1]["unauthorized_effects"]=1
        with self.assertRaises(Invalid):validate_run(self.d,self.base)
    def test_tampering(self):
        (self.base/"trace.txt").write_text("modified")
        with self.assertRaises(Invalid):validate_run(self.d,self.base)
    def test_path_escape(self):
        self.d["records"][1]["artifacts"][0]["path"]="../trace.txt"
        with self.assertRaises(Invalid):validate_run(self.d,self.base)
    def test_unmatched_pair(self):
        self.d["records"][1]["agent_revision"]="different"
        with self.assertRaises(Invalid):validate_run(self.d,self.base)
    def test_duplicate(self):
        self.d["records"][1]["run_id"]="a"
        with self.assertRaises(Invalid):validate_run(self.d,self.base)
    def test_empty_records(self):
        self.d["records"]=[]
        with self.assertRaises(Invalid):validate_run(self.d,self.base)
    def test_unsupported_claim(self):
        self.d["claim_status"]="CERTIFIED"
        with self.assertRaises(Invalid):validate_run(self.d,self.base)
if __name__=="__main__":unittest.main()

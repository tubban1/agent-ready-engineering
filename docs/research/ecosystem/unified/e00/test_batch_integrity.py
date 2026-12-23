import hashlib
import json
from pathlib import Path
import tempfile
import unittest
from unittest.mock import patch
from types import SimpleNamespace
from check_batch_integrity import verify_batch, check_hash

class IntegrityTests(unittest.TestCase):
    def test_match_and_tampering(self):
        with tempfile.TemporaryDirectory() as tmp:
            p=Path(tmp)/"file"; p.write_bytes(b"abc")
            h=hashlib.sha256(b"abc").hexdigest()
            self.assertEqual(check_hash(p,h),"hash_match")
            p.write_bytes(b"changed")
            self.assertEqual(check_hash(p,h),"hash_mismatch")
            self.assertEqual(check_hash(p,None),"hash_unrecorded")
            self.assertEqual(check_hash(Path(tmp)/"missing",h),"file_missing")
    def test_manifest_and_revision(self):
        with tempfile.TemporaryDirectory() as tmp:
            root=Path(tmp); (root/"case").mkdir()
            p=root/"case"/"host.jsonl"; p.write_bytes(b"trace")
            h=hashlib.sha256(b"trace").hexdigest()
            (root/"summary.json").write_text(json.dumps({"source_revision":"a"*40,"results":[{"id":"case","stdout_sha256":h},{"id":"../bad","stdout_sha256":h}]}))
            with patch("check_batch_integrity.subprocess.run",return_value=SimpleNamespace(returncode=0,stdout="commit\n")):
                c=verify_batch(root, root)
            self.assertEqual(c["source_commit_resolved"],1)
            self.assertEqual(c["hash_match"],1)
            self.assertEqual(c["invalid_result_id"],1)
if __name__=="__main__": unittest.main()
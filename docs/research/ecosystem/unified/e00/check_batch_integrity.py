"""Read-only verification of private research batch bytes; never an independent verdict."""
import argparse
from collections import Counter
import hashlib
import json
from pathlib import Path
import re
import subprocess

HEX64 = re.compile(r"[0-9a-f]{64}")
HEX40 = re.compile(r"[0-9a-f]{40}")
SAFE_ID = re.compile(r"[A-Za-z0-9_-]+")

def check_hash(path, expected):
    if expected is None:
        return "hash_unrecorded"
    if not isinstance(expected, str) or not HEX64.fullmatch(expected):
        return "hash_invalid"
    if not path.is_file() or path.is_symlink():
        return "file_missing"
    return "hash_match" if hashlib.sha256(path.read_bytes()).hexdigest() == expected else "hash_mismatch"

def verify_batch(batch, repo):
    counts = Counter()
    manifest = batch / "summary.json"
    if not manifest.is_file():
        audit = batch / "audit.json"
        digest = batch / "audit.sha256"
        if audit.is_file() and digest.is_file():
            counts[check_hash(audit, digest.read_text().strip())] += 1
        else:
            counts["manifest_missing"] += 1
        return counts
    data = json.loads(manifest.read_text(encoding="utf-8-sig"))
    rev = data.get("source_revision", data.get("revision"))
    if not isinstance(rev, str) or not HEX40.fullmatch(rev):
        counts["source_revision_unrecorded"] += 1
    else:
        cmd = ["git", "-C", str(repo), "cat-file", "-t", rev]
        p = subprocess.run(cmd, capture_output=True, text=True)
        counts["source_commit_resolved" if p.returncode == 0 and p.stdout.strip() == "commit" else "source_commit_unresolved"] += 1
    for r in data.get("results", []):
        ident = r.get("id")
        if not isinstance(ident, str) or not SAFE_ID.fullmatch(ident):
            counts["invalid_result_id"] += 1
            continue
        path = batch / ident
        if path.is_symlink():
            counts["invalid_result_id"] += 1
            continue
        for key, name in {"stdout_sha256":"host.jsonl","stderr_sha256":"host.stderr","trace_sha256":"trace.jsonl","state_sha256":"state.json","inbox_sha256":"inbox.json"}.items():
            if key in r:
                counts[check_hash(path/name, r[key])] += 1
        for key, prefix in {"prior":"prior","host":"answer"}.items():
            if isinstance(r.get(key), dict):
                for field, suffix in (("stdout_sha256",".jsonl"),("stderr_sha256",".stderr")):
                    if field in r[key]:
                        counts[check_hash(path/(prefix+suffix), r[key][field])] += 1
    if not data.get("results"):
        counts["no_per_result_hash_manifest"] += 1
    return counts

def main():
    p=argparse.ArgumentParser()
    p.add_argument("--repo", type=Path, required=True)
    p.add_argument("batches", type=Path, nargs="+")
    a=p.parse_args()
    total=Counter()
    for batch in a.batches:
        total.update(verify_batch(batch, a.repo))
    print(json.dumps({"batches":len(a.batches),"checks":dict(total),"scope":"local byte integrity and Git object availability only; not consent, deployed version or independent review"},sort_keys=True))
    return 1 if any(total[k] for k in ("hash_mismatch","hash_invalid","file_missing","invalid_result_id")) else 0

if __name__=="__main__":
    raise SystemExit(main())
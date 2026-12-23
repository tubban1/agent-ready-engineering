"""Validate pinned tracked-path coverage and uniqueness; no writes/network."""
import json, subprocess, sys
from pathlib import Path
m = json.loads(Path(__file__).with_name("manifest.json").read_text(encoding="utf-8"))
root = sys.argv[1] if len(sys.argv) > 1 else "."
total = 0
for source in m["sources"]:
    def git(*args):
        return subprocess.check_output(["git", "-C", root, *args])
    assert git("rev-parse", source["commit"] + "^{tree}").decode().strip() == source["tree"]
    actual = set(git("ls-tree", "-r", "--name-only", "-z", source["commit"]).decode().rstrip("\0").split("\0"))
    entries = source["entries"]
    declared = {path for path, bucket in entries}
    assert len(declared) == len(entries), source["repo"]
    assert all(bucket in m["buckets"] for _, bucket in entries)
    assert actual == declared, (source["repo"], sorted(actual - declared), sorted(declared - actual))
    total += len(entries)
    print(source["repo"], len(entries), "PASS")
assert total == 701
print("Total", total, "PASS")

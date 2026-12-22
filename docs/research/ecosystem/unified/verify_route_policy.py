"""Research-only route selection and audience separation model. No network or actual JWT validation."""
from pathlib import Path
import json
import re
import unittest

POLICY = json.loads(Path(__file__).with_name("route_policy_candidate.json").read_text(encoding="utf-8"))

def select(host, path, method):
    # Strict narrow fixture: exact raw host/path, no decode or implicit redirect.
    if host != POLICY["host"] or not re.fullmatch(r"/[a-z0-9./-]*", path):
        return None
    if "//" in path or any(s in {".", ".."} for s in path.split("/")):
        return None
    for item in POLICY["routes"]:
        if path == item["path"] and method in item["methods"]:
            return item["service"], item["kind"]
    if path in POLICY["public_pages"] and method == "GET":
        return "portal", "public"
    return None

def expected_resource(path):
    return next((r["resource"] for r in POLICY["routes"] if r["path"] == path and r["kind"] == "mcp"), None)

def audience_matches(path, aud):
    # ONLY an equality model for previously verified identity claims. Not authentication.
    resource = expected_resource(path)
    return isinstance(aud, str) and resource is not None and aud == resource

class RoutePolicyTest(unittest.TestCase):
    def test_registered_routes(self):
        for route in POLICY["routes"]:
            for method in route["methods"]:
                with self.subTest(path=route["path"], method=method):
                    self.assertEqual(select(POLICY["host"], route["path"], method), (route["service"], route["kind"]))
    def test_public_pages(self):
        for path in POLICY["public_pages"]:
            self.assertEqual(select(POLICY["host"], path, "GET"), ("portal", "public"))
            self.assertIsNone(select(POLICY["host"], path, "POST"))
    def test_unregistered_aliases_and_ambiguous_paths(self):
        invalid = ["/mcp", "/enterprise/mcp", "/api/mcp", "/domains/education/mcp", "/domains/science/mcp",
                   "/engineering/mcp/", "/engineering/mcp/extra", "/domains/enterpriseevil/mcp",
                   "/domains//enterprise/mcp", "/domains/enterprise/../engineering/mcp",
                   "/domains/enterprise/%2e%2e/mcp", "/domains%2fenterprise/mcp",
                   "/domains/enterprise/mcp?target=engineering", "/domains/enterprise/mcp#fragment",
                   "/domains/enterprise\\mcp", "/domains/Enterprise/mcp",
                   "/.well-known/oauth-protected-resource/mcp", "/engineering/.well-known/oauth-protected-resource/mcp"]
        for path in invalid:
            for method in ("GET","POST","DELETE"):
                with self.subTest(path=path, method=method):
                    self.assertIsNone(select(POLICY["host"],path,method))
    def test_wrong_host_and_method(self):
        for host in ("aent.world2.co","are.world2.co","agentready.world2.co.evil.invalid","agentready.world2.co:443","AGENTREADY.world2.co",""):
            self.assertIsNone(select(host, "/domains/enterprise/mcp", "POST"))
        for method in ("PUT","PATCH","OPTIONS","HEAD","TRACE"):
            self.assertIsNone(select(POLICY["host"], "/domains/enterprise/mcp", method))
        self.assertIsNone(select(POLICY["host"], "/.well-known/oauth-protected-resource/domains/enterprise/mcp", "POST"))
    def test_resource_metadata_mapping(self):
        matches=[r for r in POLICY["routes"] if r["kind"]=="metadata"]
        self.assertEqual(len(matches),1)
        r=matches[0]
        self.assertEqual(r["resource"],expected_resource("/domains/enterprise/mcp"))
        self.assertEqual(r["path"],"/.well-known/oauth-protected-resource/domains/enterprise/mcp")
    def test_audience_model(self):
        a="/engineering/mcp"
        b="/domains/enterprise/mcp"
        self.assertTrue(audience_matches(a,expected_resource(a)))
        self.assertTrue(audience_matches(b,expected_resource(b)))
        for path in (a,b):
            for wrong in (None,"https://aent.world2.co/mcp","https://are.world2.co/mcp","https://agentready.world2.co", [expected_resource(path)], expected_resource(b if path==a else a)):
                self.assertFalse(audience_matches(path,wrong))
        self.assertFalse(audience_matches("/mcp",None))
    def test_no_duplicate_routes(self):
        paths=[r["path"] for r in POLICY["routes"]]
        self.assertEqual(len(paths),len(set(paths)))
        self.assertFalse(set(paths)&set(POLICY["public_pages"]))

if __name__ == "__main__":
    unittest.main(verbosity=2)

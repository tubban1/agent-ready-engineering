# ARE V5.4 — Oracle contract and high-impact action hardening (2026-12-01)

## Trigger

An independently operated Antigravity assessment of Vaaya MCP reported that are_get_evidence_contract's contract.oracle example was rejected by are_validate_assessment with oracle_not_reproducible. Previous behavior provided one opaque message, so the Agent tried numerous undocumented field combinations.

The V5.4 verifier already enforced lineage, coverage, native response pointers, semantic domain values and full time-window completeness. The **published example did not provide lineage or coverage**, even though code-level tests used these fields. This was an ARE documentation/contract consistency bug, not proof that all legitimate Oracles must fail.

## Changes

1. v54EvidenceGuide exposes **hash-valid, mutually consistent trace and oracle examples**. The point example includes lineage.evaluated_upstream, lineage.oracle_upstream, lineage.relation: INDEPENDENT and coverage.kind: POINT with a nontrivial reason.
2. oracle_field_schema provides concrete POINT, COLLECTION and WINDOW shapes, including source snapshot content and its SHA-256. These are *illustrative* reference values, not actual live-source attestations or evidence that any outside service behaves correctly.
3. Failed Oracles now report a **specific oracle_* code and JSON field path** alongside oracle_not_reproducible. Examples: oracle_lineage_invalid, oracle_coverage_invalid, oracle_pointer_unresolvable, oracle_actual_mismatch, oracle_comparison_unconfirmed, oracle_rows_incomplete, oracle_snapshot_invalid and oracle_window_timestamps_misaligned. Inspect the field-level issue before reconstructing an Oracle.
4. The successful-call trusted-consent gate checks the **original request and observed tools/list metadata** as well as name. Explicit financial tool names, descriptions and transaction arguments (including generic use) cannot silently bypass the gate with readOnlyHint: true. Annotation flags are hints, never independently attested user consent.
5. Existing independent-source and complete-window requirements remain strict; valid structural packets still require **owner review** before any certification, scoring or outreach.

## Assessment and provider safety

For Vaaya or other authenticated/paid providers: a successful MCP response **does not prove a semantically correct outcome or human authorization**. The server-origin tools/list proves observed interface shape only, not the deployed repository revision. Preserve the exact authorized ingress and original frames. Do not use a task bearer token in a report or hand it to the provider. OAuth pay scopes, payment tools, account modifications, real customer data and side-effecting operations require a separately proven human authorization path.

This release does not add a trustworthy host authorization service. When the trusted-consent gate identifies a successful high-impact operation, it **stays blocked for review** rather than accepting Agent-authored claims of consent. Non-executed tools may be NOT_TESTED; a truthful PARTIAL report remains valid when its *actual evidence* passes all validation gates.

## Local verifications

Run:
- node --test functions/are-intake/evidence-validation.test.mjs
- node --test functions/are-intake/*.test.mjs functions/cors.test.mjs scripts/are-method-benchmark.test.mjs scripts/verify-are-case-history.test.mjs
- node scripts/are_release_gate.mjs
- node scripts/sync-are-criteria.mjs --check
- python3 -m unittest -q scripts/test_are_assessment_tracks.py scripts/test_are_criteria_pilot.py scripts/test_are_evaluator_workflows.py scripts/test_are_publication.py scripts/test_are_remote_dc_case.py

Fixture tests deliberately use synthetic responses and tool annotations and make **no paid calls** to Vaaya.

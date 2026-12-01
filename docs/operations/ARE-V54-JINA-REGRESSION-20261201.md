# ARE V5.4 Jina regression and repair — 2026-12-01

## Independent Agent report

Antigravity tested `jina-ai/MCP` at `https://mcp.jina.ai/v1`: twelve tools were reported as natively called, with authenticated and anonymous ingress evidence, two multi-step Agent workflows, a 42-minute host timer and a server-issued `tools/list` capture. The report was **not submitted**. It correctly refused to manufacture semantic Oracles or replace genuinely observed calls with a false story of never testing them.

The earlier V5.4 `oracle_not_reproducible` contract/example bug was repaired separately in PR #59. This follow-up fixes three additional general flaws; none of the tests claim a new third-party product score or independently certify Jina.

## Problem 1: provider guide documentation kind and R4 schema

The assessor archived an original provider HTTPS document with `kind: "documentation"`, containing `protocol: "http.document-observation.v1"`, URL, HTTP status, observation time and the original body. ARE originally rejected the artifact kind, while the R4 gate demanded a separate source_binding record with undocumented fields.

V5.4 now accepts `documentation` as supporting evidence, and the public `provider_guide_schema` supplies **two hash-valid example artifacts**:

- Raw `documentation`: `protocol`, `url`, `http_status`, `observed_at`, `body`.
- Normalized `source_binding`: `docs_url`, `tool_index`, `workflow_steps`, `error_recovery`, optionally `document_ref` to the raw document and `read_only_tools` for separately documented read capabilities.

For an R4 `PASS`, set `report.findings[].documentation_ref` to the **normalized `source_binding` artifact ID**. The raw document ID is *not* a stand-in. Source summary validity is checked, and when `document_ref` is given its original URL/status/time/body is cross-checked. R4 still needs original trace-based criterion samples and an auditable measured outcome; merely linking a README cannot turn an unrelated tool result into PASS. New `provider_guide_*` diagnostics identify missing reference, raw-vs-summary confusion, missing guide fields and mismatched source document.

## Problem 2: read-capability applicability when annotations are absent

A provider omitting `readOnlyHint` is **not a claim that no read tool exists**. The prior gate only accepted a positive read-capability fact when at least one native tool declared `readOnlyHint:true`, even though its own error message told assessors to provide semantic evidence.

This release adds an independent evidence route: `test_metadata.applicability_facts.has_read_tools` may contain:

```json
{
  "value": true,
  "evidence_ref": "original-tools-list",
  "read_trace_ref": "native-successful-read-call",
  "documentation_ref": "vendor-guide-summary"
}
```

The verifier requires a genuine successful same-endpoint native `tools/call`, an actually discovered read/get/list/search/query-like tool, a normalized provider guide explicitly listing the tool under `read_only_tools` and `tool_index`, **plus a matching original `documentation` capture that actually names the tool**. The guide metadata remains assessor-supplied and is independently reviewed; this is evidence of a plausible read capability, not a blanket proof of no side effects. Absence of both annotations and this evidence remains UNKNOWN, never automatically false or N/A.

## Problem 3: executed but unverified != never attempted

The semantic V5.4 layer allowed `tool_coverage.status: "UNKNOWN"`, but the submit-time `validateCoverage` rejected it. Assessors were incorrectly cornered into either fabricating PASS or claiming previously executed tools were NOT_TESTED. The submit-time validator now accepts UNKNOWN with a descriptive `reason` and an original matching native `trace_ref`.

`test_completion.tools_executed` now reflects **distinct actually observed native tool names** that are not blocked, regardless of semantic verdict; `test_completion.tools_semantically_scored` separately reports PASS+FAIL. `UNKNOWN` remains unverified, forces `PARTIAL`, and cannot be counted as PASS. A tool with no native call should be NOT_TESTED, not UNKNOWN. `validateCoverage.executed` is still defined as PASS+FAIL and does not independently attest native execution.

An `agent_tasks[]` record with `status:"NOT_TESTED"`, a real `agent_task` artifact `trace_ref`, an actual nonempty `goal` and `agent`, `authorized` boolean, and `oracle_verified:false` can preserve an attempted workflow while its final independent Oracle remains pending. Do **not** remove all `agent_tasks` or invent `blocker_reason`: those fail the existing base schema and may misrepresent the test.

## Safety and limitations

- The original NAS records, raw request/response frames, source SHA, task checkpoint and authentication baseline should be kept unchanged. Any user-owned API key or bearer must stay out of submitted artifacts and logs.
- Existing strict Oracle independence, completeness, expected-vs-actual and response-pointer checks remain in place.
- `UNKNOWN`, `NOT_TESTED` and `PARTIAL` cannot generate a product PASS or automatically become publicly verified.
- The 12-tool Antigravity report remains separate; its prior claim of 12 successes is a **native execution observation** until legitimate semantic Oracles are reviewed.
- Never auto-uninstall a task-owned connection while the report is unsubmitted or PARTIAL. Never delete pre-existing MCP integrations.

## Replay

Use `node --test functions/are-intake/*.test.mjs functions/cors.test.mjs scripts/are-method-benchmark.test.mjs scripts/verify-are-case-history.test.mjs` and `node scripts/are_release_gate.mjs`. The new Jina regression tests are offline fixtures; no Jina API credential, paid call or source-data copying is required.

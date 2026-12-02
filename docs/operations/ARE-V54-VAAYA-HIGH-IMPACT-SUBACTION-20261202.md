# ARE V5.4 — Vaaya historical-action consent gate refinement (2026-12-02)

## Root cause

An independent Antigravity Vaaya MCP report had 12 externally_authorized_side_effect_not_attested errors. ARE had classified entire tools as billable or transactional based on names (use, buy, stocks) and titles rather than individual original subcommands and observed effects. This wrongly blocked nine zero-cost search, discovery, list and validation responses.

## Scoped gate

The current validator inspects the original native tools/call arguments, the resulting structuredContent or encoded JSON response, the tool metadata and charged_cents.

- Zero-charge query: use with plans / discover / company-search / search and charged_cents=0; buy(command=search) with charged_cents=0. These are not treated as completed purchases.
- Inventory-only read: stocks(command=list) with an inventory response and no transaction record. This read can be classified separately from the parent stocks tool's trading capability.
- Readback: result(job_id) can echo a historical job's charge and is only a warning historical_job_charge_requires_review, not proof of a newly charged result lookup.
- Unattested high-impact: positive actual charged_cents, close/logout, account registration, messaging, trade, buy, and unknown paid-capable effects still emit the hard externally_authorized_side_effect_not_attested error. A declared readOnlyHint=true never overrides an actual charge or destructive action.
- Missing billing evidence on an ambiguous payment-capable command: keep the hard block. Neither a successful native response nor OAuth CHALLENGE_RECORDED establishes trusted payment consent.

The validation metric external_effect_review explicitly records high-impact and billing-readback trace IDs plus human_consent_attested_by_are:false. It is an assessment ledger, not an authorization channel.

## Recorded offline replay

Replaying the already saved evidence packet without task credentials or live Vaaya actions reduced 12 effect-gate errors to 2, both still hard blocked:

1. trace-tool-use-exa-search: native result reported charged_cents=1.
2. trace-tool-close-ok: the session was closed and native result reported charged_cents=1.

The trace-tool-result-ok readback reports charged_cents=1 but may reflect a charge on the original job, not on this read. It remains a reviewer warning.

The independent offline replay lacked ARE's server-issued tools/list capture rehydration; unrelated capture-provenance errors remain. It is NOT evidence that formal are_validate_assessment currently returns valid=true.

## Credential exposure

The task token appeared in a user-pasted chat transcript. Treat it as exposed. The private ARE tester interface supports session-owned task token rotation, preserving the task, checkpoint and captures. The owner should rotate it via the authenticated tester session, then securely update the local agent. Do not print or upload replacement credentials. This patch does not automatically rotate or invalidate any task token.

## Human safety

A historical paid trace must stay in the evidence record. A model-authored JSON declaration, OAuth pay scope or post hoc assertion cannot attest user permission for that specific expenditure. If charged/closing traces cannot be independently authorized, do not submit by deleting, renaming or hiding them. Keep the original checkpoint and seek an actual trusted host/user attestation and reviewer decision.

## Regression

Run node --test functions/are-intake/*.test.mjs and the full ARE public release gate. Tests use only synthetic financial and readback frames; no provider secret or paid call is included.

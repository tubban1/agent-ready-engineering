# Agent-Ready Engineering Standard Deliverable Templates
> Document ID: ARE-T00
> v0.9 | 2026-12-04 | Status: engineering guidance / planning aid
> Language: English (canonical).

## Active planning aids
T01 value, T02 capabilities, T03 operation contract, T04 authorization, T05 evaluation evidence, T06 value review, T08 screening, T09 portfolio. Copy into the authorized local workspace; never send client data into the shared repository. Existing machine-readable planning field names remain stable.

## Current evaluation
Use ARE-S05 and the assigned current evidence profile, not T07/T10 or historical L0–L4. Archive snapshots retain old workspace conventions for historical tests only. New reports must bind version, task, agent, permissions, oracle and evidence.

## Use
Keep IDs unchanged in both languages; cite sources, record unknowns, dates and versions. Review risks before any exposure. T09 aggregates scope-conditioned findings, never a universal average.

## Workspace layout
Use an authorized local engagement folder. Active templates:
```
portfolio/ARE-T08-scenario-screening.md
portfolio/ARE-T09-portfolio-report-<round>.md
scenarios/<scenario-slug>/ARE-T01-value-card.md
scenarios/<scenario-slug>/ARE-T02-capability-matrix.md
scenarios/<scenario-slug>/ARE-T03-operation-contract-<operation>.md
scenarios/<scenario-slug>/ARE-T04-authorization-matrix.md
scenarios/<scenario-slug>/ARE-T05-eval-report-<date>.md
scenarios/<scenario-slug>/ARE-T06-value-review-<date>.md
```
Historical fixture names (not new deliverables): ARE-T07-maturity-assessment-<date>.md and ARE-T10-operation-risk-profile.json.

## Active machine-readable planning values
Value decision: go / read-only-first / not-now; screening: shortlist / hand-back / defer; operation type: read / validate / draft / commit; side effects: none / internal-write / outbound / money; undoable: yes / compensable / irreversible / n/a; risk: low / medium / high; capability decision: first-batch / waiting-pool / not-exposed; authorization level: A / B / C; confirmation: claim / pre-authorization / —; required/retryable: yes / no; date: YYYY-MM-DD. These are planning aids, not proof of authorization.

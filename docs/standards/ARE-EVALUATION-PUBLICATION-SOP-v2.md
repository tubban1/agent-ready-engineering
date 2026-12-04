# ARE evaluation lifecycle and release gates
> Version 2.0.0 | 2026-12-04 | Status: OPERATIONAL_GUIDANCE
> English canonical. Chinese reading aid: ARE-EVALUATION-PUBLICATION-SOP-v2.zh.md.

This workflow replaces the historical mixed 39-check procedure for new work. It describes control points; it does not create a new assessment profile, authorization, automatic publication capability, or certification. Implemented service interfaces and their actual evidence contracts govern execution. The working research specification is informative until its claims are validated and adopted by an explicit versioned decision.

## Intake, evidence and review

| Stage | Requirement | Exit evidence |
| --- | --- | --- |
| S0 Discovery | Identify target and provenance; deduplicate target identity. | Candidate record, identity, source. |
| S1 Qualification | Select task, target type, evaluator mode, environment and permitted effects. Public discovery is required only for internal automatic MCP intake. | Versioned scope, authorization boundary, assigned profile. |
| S2 Access | Verify actual authorized native path; do not request unnecessary secrets. | Access trace, transport/version where applicable, or BLOCKED. |
| S3 Contract | Inventory relevant capabilities and declared effects; retain unsafe/untested operations in coverage. | Operation inventory and scope. |
| S4 Source | When authorized and available, inspect version-bound source. Do not infer live deployment from repository presence. | Revision, source reference, binding status. |
| S5 Execution | Perform permitted tests with risk limits and safety holds; native observations, not generated traces. | Actual execution evidence and coverage. |
| S6 Goal evaluation | Run a representative authorized task, compare with a separate or independently justified oracle, preserve unresolved states. | Agent/task/host revision and observed outcome. |
| S7 Assessment | Use only the assigned profile: MCP_V55 32 criteria, NATIVE_PILOT 32 experimental criteria, or separate offline adopter pilot 23 criteria. Validate the assigned evidence contract and submit once where implemented. | Evidence validation receipt, criterion outcomes, limitations, private report state. |
| S8 Review | Check scope, evidence quality, reviewer independence, conflicts, disclosure risk and safety holds. | Review record; unresolved claims remain provisional. |
| S9 Private feedback | Use a verified official contact and authorized communication; provide actionable evidence and safe reproduction. | Actual dispatch receipt; delivery/read/reply are distinct. |

## Publication and retest
S10 PUBLIC_CASE: requires a separate trusted publication process, disclosure review, appropriate owner authorization for new third-party findings, and actual verified publication receipt. Current public-case safety gate pins historical evidence; this document neither bypasses that gate nor implements new publishing.
S11 DISTRIBUTE: only authorized channels and actual live URLs; preserve the canonical report identity.
S12 ENGAGE: record actual feedback without inventing acknowledgment.
S13 RETEST: bind the changed revision, rerun comparable authorized tests, preserve the original result and append evidence; incomplete dependencies remain explicitly unresolved.

For every stage, record scope, revision, actor, time, evidence reference and status. Distinguish technical completion, private feedback, public release, external response and verified retest. Use the unified calendar scheduler for due actions, not per-project recurring jobs; scheduler state is not evidence of actual external effects.

## References
- [Current target scope](ARE-ASSESSMENT-SCOPE-v1.md).
- [Assessment methodology](../../specification/03-assessment/ARE-S05-methodology.md).
- [Specification governance](../../specification/05-governance/ARE-S10-specification-governance.md).
- [Historical procedure](ARE-EVALUATION-PUBLICATION-SOP-v1.md), retained solely for historical citation.

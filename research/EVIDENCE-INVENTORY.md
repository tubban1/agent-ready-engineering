# Agent-Ready Engineering (ARE) — evidence inventory v0.1

Status: RESEARCH_ONLY. References are discovery inputs, not a pooled dataset or confirmatory effect estimate. Historical artifacts remain unchanged.

| Evidence | Frozen source / reported observation | Candidate study |
| --- | --- | --- |
| ARE v0.1 | [12 sessions, historical pilot](https://github.com/tubban1/agent-ready-engineering/blob/46533190c1a5a6ebc052fc21c6a3391cc0ea6a00/benchmark/failure-detection/results/pilot-20261210.json) | ER-001, ER-002 |
| ARE v0.2 | [10 sessions, historical pilot](https://github.com/tubban1/agent-ready-engineering/blob/4ccc0f3dbca52cb2e4266443a6c61c22cf6e8ac3/benchmark/failure-detection/v02/results/pilot-20261211.json) | ER-001, ER-002 |
| ARE v0.3 | [21 planned / 15 eligible finals / 12 oracle-correct](https://github.com/tubban1/agent-ready-engineering/blob/8d8857429104bc2faeb7ec219cad41884be61a19/benchmark/failure-detection/v03/README.md); 18 intent trials and 3 developer-reference tasks, 6 unavailable model alias trials retained as missing | ER-002, ER-003, ER-005 |
| Shared evidence | [Eight deterministic vectors](https://github.com/tubban1/agent-ready-engineering/blob/8d8857429104bc2faeb7ec219cad41884be61a19/evidence/shared/vectors.json) | ER-003 |
| Radiolaria | [Externally reported independent reader and local wrong-answer control](https://github.com/aaif/wg-accuracy-and-reliability/issues/22#issuecomment-7692929890); no new model runs | ER-003 |
| RumoKit | [Externally reported sanitized replay and historical clarification observations](https://github.com/aaif/wg-accuracy-and-reliability/issues/22#issuecomment-7697136281); synthetic host identities/timing, reader not independent | ER-002, ER-003 |
| Local stdio MCP | [Developer feedback #71](https://github.com/tubban1/agent-ready-engineering/issues/71); observational remediation, not a randomized experiment | ER-001, cross-client research |
| Resume/retry | [Proposed synthetic control](https://github.com/aaif/wg-accuracy-and-reliability/issues/22#issuecomment-7726758278) | ER-004 |
| Approval/effects | [Observability WG #82](https://github.com/aaif/wg-observability-and-traceability/issues/82); external reports, independently observable effects distinct from approvals | ER-005 |
| New research controls | [Executable ER-003/004 synthetic controls](fixtures/evidence-recovery-controls.mjs), [expected and observed fixture outcomes](fixtures/evidence-recovery-controls.expected.json); no real agents, no live host, no model quota | ER-003, ER-004 |

## Evidence intake and review

For each source, record exact version, provenance, population, planned and adjudicable denominators, intervention/control, independent oracle, artifact access rights, review status, and limitations. External attachments require license/consent and separate review before incorporation. Existing pilot results motivate hypotheses; do not use their post-hoc patterns as confirmatory evidence. Synthetic fixture outcomes establish only the tested logic under their specified trust assumptions. Actual runtime recovery, host authentication and internal decision use remain unestablished.

Next evidence intake: review authorized assessment records and developer remediation reports, normalize failure hypotheses and preserve original evidence. No database export, new model trials or external data redistribution in this commit.

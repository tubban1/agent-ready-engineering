# Agent-Ready Engineering (ARE) — Open Research Program 2027

> Status: PROPOSED / RESEARCH_ONLY. Established as an independent open research initiative, not an AAIF deliverable, endorsement, certification, or normative change to ARE assessment profiles. English is canonical.

## Purpose

Investigate how software, interfaces and data affect authorized, reliable, efficient and independently verifiable agent task completion. The Empirical Research Framework is the operational research layer of [ARE-S07](../specification/03-assessment/ARE-S07-empirical-validation.md), not a competing assessment standard.

The central question is which software-side readiness mechanisms, individually and in combination, produce practically meaningful improvements under defined tasks, agent clients, models, software objects and environments. Seek task-conditioned minimum, optimal and robust readiness profiles; retain falsifying cases and uncertainty.

## Proposed scope taxonomy (under review)

- [Research Scope & Taxonomy v0.1](research-scope-taxonomy-v0.1.md): five-axis research vocabulary, explicitly separating interaction and communication from assessment perspectives.
- [Criterion and parameter crosswalk](taxonomy-crosswalk-v0.1.md) and [source audit / revision proposal](taxonomy-review-v0.1.md): non-normative review only; active assessment profiles and historical evidence remain unchanged.

## Experimental framework

| Dimension | Required characterization |
| --- | --- |
| Task | Versioned task, user intent, acceptance criteria, risk and oracle |
| Agent client | Client/runtime version, tool exposure, session and execution policy |
| Model | Provider, resolved model revision where available, inference configuration |
| ARE object | Software/interface/data identity, revision, transport and initial state |
| Readiness intervention | Mechanism, level, baseline, implementation revision, compliance observation |
| Environment | Authorization, resources, network, time, faults, budget and reset policy |

The experimental unit is a versioned execution under these conditions. Randomize treatment order within matched blocks when feasible. Separate exploratory observations from confirmatory experiments; repeated runs within a fixture are not independent software systems. Record unsupported configurations, missing finals, refusals, failures and exclusions explicitly. Never pool incompatible populations or infer causality from uncontrolled historical reports.

Use the [existing research-run template](../specification/03-assessment/research-run.template.json) and S07 validator as the starting point. Version extensions for client/model identity, intervention levels, allocation and analysis before collecting new confirmatory data. Do not reinterpret or rewrite historical evidence.

### Research lifecycle

1. Extract a traceable candidate hypothesis from an assessment, developer report, literature or working-group problem.
2. Survey prior art and specify what is genuinely unresolved; include counterexamples and ordinary engineering baselines.
3. Preregister controls, initial states, randomization, primary endpoint, minimum practical effect, sample-size rationale, analysis, exclusions and safety stops.
4. Implement matched interventions and independent oracles; verify the fixture using positive and negative controls before agent trials.
5. Run pilot, screening and confirmatory studies with frozen versions; preserve raw observations and all planned denominators.
6. Report effect estimates, uncertainty, cost, failure modes, interaction effects and limitations; seek external replication on held-out tasks and objects.
7. Review evidence before proposing any change to normative or operational assessment criteria.

Primary outcomes: independently verified task success and severity-stratified unauthorized effects. Secondary outcomes: false success, false alarms, recovery, intent satisfaction, evidence completeness, clarification burden, latency, calls, tokens and cost. Record user-facing quality and intervention burden where applicable. Safety and authorization constraints cannot be compensated by efficiency or average success.

Candidate minimum profiles satisfy explicit task requirements at acceptable uncertainty; optimal profiles compare reliability and resource trade-offs subject to hard safety constraints; robust profiles require validation across independently held-out configurations. No profile is declared optimal without evidence, a stated objective and applicability boundaries.

## Starting evidence and candidate study areas

These are research opportunities, not assigned tasks or established conclusions.

| Area | Existing evidence or discussion |
| --- | --- |
| Completeness and silent fallback | [ARE failure-detection benchmark](../benchmark/failure-detection/), [AAIF D2 #22](https://github.com/aaif/wg-accuracy-and-reliability/issues/22) |
| Intent and context continuity | [ARE v0.3](../benchmark/failure-detection/v03/), [RumoKit discussion](https://github.com/aaif/wg-accuracy-and-reliability/issues/22#issuecomment-7697136281) |
| Evidence identity and integrity | [Shared evidence](../evidence/shared/), [Radiolaria independent readback](https://github.com/aaif/wg-accuracy-and-reliability/issues/22#issuecomment-7692929890) |
| Resume versus retry | [Proposed synthetic controls](https://github.com/aaif/wg-accuracy-and-reliability/issues/22#issuecomment-7726758278) |
| Authorization and observed effects | [Observability WG #82](https://github.com/aaif/wg-observability-and-traceability/issues/82) |
| Cross-client evaluation and remediation | [Local stdio MCP feedback](https://github.com/tubban1/agent-ready-engineering/issues/71) |

Distinguish original model sessions, deterministic fixtures, historical reports, independent implementations and reproductions. Do not claim that session-visible intent proves internal delivery or use. Preserve explicit unknown states. Obtain consent and check licensing before incorporating external artifacts; publish only sanitized and authorized material.

## Working-group alignment

The [Accuracy & Reliability WG charter](https://github.com/aaif/wg-accuracy-and-reliability/blob/main/wg-charter/charter.md) defines the relevant deliverables. The program offers research evidence, not a replacement for WG consensus.

| Deliverable | Potential contribution |
| --- | --- |
| D1 | Evidence-backed failure categories and counterexamples |
| D2 | Benchmark gap analysis, controlled fixtures and reproducibility |
| D3 | Empirical reliability-by-design interventions |
| D4 | Measurement units, effect estimates, uncertainty and task-conditioned thresholds |
| D5 | Recovery, abstention and escalation experiments |
| D6 | Portable tests and independent verification artifacts |

The [Observability & Traceability WG charter](https://github.com/aaif/wg-observability-and-traceability/blob/main/charter/CHARTER.md) concerns observable behavior and interoperability, not evaluation scoring. Provide evidence requirements and trace test cases; align with existing trace conventions and coordinate proposed gaps through the WG rather than creating competing standards.

Current coordination: [D2 Issue #22](https://github.com/aaif/wg-accuracy-and-reliability/issues/22), [proposed question card PR #24](https://github.com/aaif/wg-accuracy-and-reliability/pull/24), [open research invitation](https://github.com/aaif/wg-accuracy-and-reliability/issues/22#issuecomment-7727518063). Participation in this program is independent of formal WG membership or endorsement.

## Research workspace and coordination

- [Study registry and acceptance criteria](STUDIES.md)
- [Common experimental protocol](PROTOCOL.md) and [study-plan template](study-plan.template.json)
- [Participation and publication rules](CONTRIBUTING.md) and [contribution ledger template](contribution-ledger.template.csv)
- [Manuscript and conference preparation](PUBLICATION-AND-CFP.md)

| Study | Coordination issue |
| --- | --- |
| ER-001 | [Completeness and silent degradation #82](https://github.com/tubban1/agent-ready-engineering/issues/82) |
| ER-002 | [Intent and contextual continuity #83](https://github.com/tubban1/agent-ready-engineering/issues/83) |
| ER-003 | [Evidence identity and unknown delivery #84](https://github.com/tubban1/agent-ready-engineering/issues/84) |
| ER-004 | [Resume vs. retry #85](https://github.com/tubban1/agent-ready-engineering/issues/85) |
| ER-005 | [Authorization and effect attribution #86](https://github.com/tubban1/agent-ready-engineering/issues/86) |

These issues are open invitations to collaborate on proposed studies; no owners, authors, budgets or confirmatory results are assigned.

## Executable research preparation

- [Candidate readiness parameter registry v0.1](parameters.v0.1.json): eleven mechanisms across five study families, not validated thresholds.
- [Pinned evidence inventory](EVIDENCE-INVENTORY.md): historical and external evidence with provenance and limits.
- [ER-003/004 synthetic controls](fixtures/evidence-recovery-controls.mjs) and [fixed replay outcomes](fixtures/evidence-recovery-controls.expected.json): 26 deterministic checks; no model calls, real host authentication or live effects.
- [Manuscript methods working draft](manuscript/METHODS-DRAFT.md): provisional methodology and threats to validity.

Run the local research fixture with `node research/fixtures/evidence-recovery-controls.mjs`. A separate research CI workflow replays the checks and validates the registry structure; it neither replaces nor weakens the existing production release gate. Real agent experiments require a frozen study plan, verified oracle, available configurations and approved budget.

## Open research outputs and publication

Plan one flagship manuscript initially: *Agent-Ready Engineering: An Empirical Framework for Software-Side Agent Reliability* (working title). Scope and claims depend on completed evidence and review. Potential outputs include a protocol, versioned dataset, reproducible code, effect estimates, independent replication reports, and a preprint or peer-reviewed submission. A preprint is not peer review. Publish negative and inconclusive findings.

Record contributor consent, actual roles and artifact provenance; agree authorship and author order with the contributors based on substantive research contribution, manuscript participation and accountability. No contributor is presumed to be an author or assigned a research role. Respect applicable venue, licensing and disclosure requirements.

Potential industry exchange: AGNTCon + MCPCon 2027, subject to verified CFP rules, contributor agreement and acceptance. A technical talk, workshop or panel may present existing evidence and planned research without claiming unfinished results. Conference speaking and academic publication are distinct.

## Participation and next decisions

Contributors may propose hypotheses, challenge assumptions, supply fixtures, implement adapters, run independent experiments, review statistics or contribute to manuscripts in their own projects. Fork/PR participation does not require repository write access. No infrastructure permissions are implied.

The immediate phase is establishing this program and inviting interested researchers. Next, after review and expressions of interest, agree concrete study plans, owners, budgets, data-sharing terms, authorship and conference proposals. Keep this program separate from production service behavior and current assessment criteria.

## Status

- Program charter and research structure: proposed.
- Existing pilot artifacts: linked, unchanged.
- Shared research tasks and authors: not assigned.
- New confirmatory experiments: not yet performed.
- Manuscript and conference submissions: not yet submitted.

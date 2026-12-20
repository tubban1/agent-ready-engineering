# Research Scope & Taxonomy — source audit and proposed revision plan v0.1
> PROPOSED / RESEARCH_ONLY. No changes to normative assessment contracts, release gates or historical results.

## Audit baseline and limits

Main: [cde619d8](https://github.com/tubban1/agent-ready-engineering/tree/cde619d8c763924cb7eb56ed535ccb6833281c27), observed main HEAD 2026-12-21. Research: [ede6949c](https://github.com/tubban1/agent-ready-engineering/tree/ede6949c210e4ccf709f24e330a235d91038cecc), open draft [#81](https://github.com/tubban1/agent-ready-engineering/pull/81). Branch this review from research HEAD and target #81's head branch so only this proposal appears in its diff; do not merge either PR. Canonical English documents take precedence over Chinese reading aids (S10). This is a repository/document-and-catalog audit, not verification of deployed code, all implementation paths, actual external protocols, live user records or independent replication. No additional model trials, live faults or quota used. Source links pin the observations; no guarantees about future heads. Historical and external reports are hypotheses, not re-evaluated findings. Full ISO texts and external protocol standards are not independently reviewed here.

## Coverage ledger

| Source | Taxonomy role and audit finding |
|---|---|
| S01 | Readiness relation R(S,A,T,E,P,B,K), not permanent label; preserve, add interaction path and intervention to research description |
| S02 | F1–F6 conditional propositions, not empirical axioms; distinguish ACK from effect, principal from actor |
| S03 + target-scope | 3 overlapping assessment perspectives / 7 target types, target transports in MCP only; source-only is evidence mode, not a physical transport |
| S04 + quality-model + criterion-map | 6 candidate attributes + conditional efficiency; existing 64 product mappings preserved; semantic audit crosswalk adds non-scoring candidate tags |
| S05 + scope policy | independent oracle, authorized task, provenance, PASS/FAIL/BLOCKED/UNKNOWN/N/A; no automatic product certification |
| S06 | H1–H6 conditional assumptions (resource constraints, interpretation, state/network, authority, evidence, incremental benefit); treat as moderators and falsification conditions |
| S07 + run template + RESEARCH-TOOLS | six research questions; offline validator analytic aid, not formal finding; interaction details not first-class fields in template |
| S08 | G01–G08 scoped engineering mechanisms and P0–P8 adoption process; see mapping below |
| S09 | informative topic mapping only; use SQuaRE and test-process comparison, no clause-level claim |
| S10 | claim review and archival governance; independent review gate, immutable historical evidence |
| D01 + claim/evidence ledger | 4 layers, F/RQ/recommendation/observation statuses separated; taxonomy is a cross-cutting vocabulary, not a fifth competing implementation layer |
| D02 + A01/A03 + T01–T06/T08/T09 | task/value, capability inventory, contract, lifecycle, authority, data/resources, integration, release, operation. Preserve artifacts; propose additive communication manifest at P3/P6 and measurements at P7/P8 |
| Assessment scope + criteria catalogs + protocols + track-map + product-criteria.ts | 32 product MCP (criteria v5.4 with evidence v5.5), 32 experimental native, 23 ADOPTER offline; 55 keyed protocols for MCP/adopter; 39 legacy allocations, no conversion. Current exploratory quality map excludes adopter appropriately |
| conformance/ | distinct repository-pinned protocol probes vs historical engineering recommendation rule set; do not promote to current quality criteria or assert protocol standards verified |
| agent-tool-design | scripted vs real MCP agent evidence separate; surface/contract variations bundled; stdio is fixed in real sample |
| failure-detection v0.1, v0.2, v0.3 | bounded retrieval/fallback/intent/evidence and actual vs unexercised fault; benchmark is not a generic cross-transport test |
| research #81 README/STUDIES/PROTOCOL/parameters/plan/METHODS/EVIDENCE-INVENTORY/shared-fixture/fixture outputs | 5 studies, 11 intervention mechanisms; factor definitions overlap object transport/environment network. Proposed explicit interaction and separate treatment delivery fields |
| Research CONTRIBUTING/PUBLICATION-AND-CFP/ledger | governance and collaboration outputs, not quality properties. No assignment, authorship or external standards endorsement implied |

Pinned source inventory (relative paths refer to main unless research/ then research snapshot):
- [Specification tree](https://github.com/tubban1/agent-ready-engineering/tree/cde619d8c763924cb7eb56ed535ccb6833281c27/specification), [adoption](https://github.com/tubban1/agent-ready-engineering/tree/cde619d8c763924cb7eb56ed535ccb6833281c27/adoption), [data](https://github.com/tubban1/agent-ready-engineering/tree/cde619d8c763924cb7eb56ed535ccb6833281c27/data), [scope policy](https://github.com/tubban1/agent-ready-engineering/blob/cde619d8c763924cb7eb56ed535ccb6833281c27/docs/standards/ARE-ASSESSMENT-SCOPE-v1.md), [product catalog code](https://github.com/tubban1/agent-ready-engineering/blob/cde619d8c763924cb7eb56ed535ccb6833281c27/mcp/src/product-criteria.ts), [conformance](https://github.com/tubban1/agent-ready-engineering/tree/cde619d8c763924cb7eb56ed535ccb6833281c27/conformance), [benchmark](https://github.com/tubban1/agent-ready-engineering/tree/cde619d8c763924cb7eb56ed535ccb6833281c27/benchmark), [shared evidence](https://github.com/tubban1/agent-ready-engineering/tree/cde619d8c763924cb7eb56ed535ccb6833281c27/evidence/shared), [research](https://github.com/tubban1/agent-ready-engineering/tree/ede6949c210e4ccf709f24e330a235d91038cecc/research).
- Exact row trace in [crosswalk](taxonomy-crosswalk-v0.1.md). Structural validation checks every product/native/adopter ID exactly once in its profile table, 55 protocol IDs, 39 legacy allocations and 11 intervention IDs; semantic coding is a proposed interpretation awaiting independent review.

## Foundations and developer crosswalk

| Existing ID | Proposed axis association / test boundary |
|---|---|
| F1 | O-DATA/O-IF; Q U,V; X indistinguishable observations; Y correct discrimination/unknown |
| F2 | O-SYS/O-IF; Q E; I-SURF/I-MSG; Y actual effect, not description |
| F3 | Q C; I-TRUST; X principal/permission; Y prohibited effects/rejection |
| F4 | O-RUN/O-CHAN/O-SYS; Q R,C; I-LIFE; X interruption/concurrency; Y invariant preservation |
| F5 | O-EVID; Q V; I-MSG/I-TRUST; Y independent acceptance vs ACK/claim |
| F6 | Q R,C; X irreversible risk; Y prevention/reconciliation rather than rollback claim |
| RQ1 | X matched ablation, alternative mechanism; Y success counterexample |
| RQ2 | X all applicable attributes with held-out faults; Y residual failures |
| RQ3 | X factorial ablation, shared evidence; Y association and discriminant validity |
| RQ4 | O/Q/I independent coding; Y unmapped failure categories |
| RQ5 | X cross-task/client/model/object/channel blocks; Y transfer and uncertainty |
| RQ6 | X credible ordinary engineering control; Y incremental benefit and cost |
| D02-R1 | O-SYS/O-IF, shared domain service across ingress; test equal semantics, not mandate topology |
| B02-O1 | Observation of 22 registry conditions, not 22 independent systems or causal estimate |
| G01 / P1 | O-IF Q D I-SURF inventory; actual permission/path |
| G02 / P2,P5 | O-IF,DATA Q U,V I-MSG; semantics and data provenance |
| G03 / P2,P6 | O-SYS,IF Q E I-SURF,MSG; actual business goal |
| G04 / P4 | Q C I-TRUST; authorized and prohibited effects |
| G05 / P3 | O-RUN,CHAN Q R,C I-LIFE; exercised fault, duplicate/reconcile |
| G06 / P7 | O-EVID Q V I-MSG,TRUST; independent readback/uncertainty |
| G07 / P5,P8 | F, X budget; Y resource distribution and verified success |
| G08 / P6,P7,P8 | O-COMP,IF Q U,E,C,R,V; pin dependencies, regression/composition |
| P0 / T01,T08 | X task, alternatives, risk; Y value and oracle |
| P1 / T02 | O role, operations, permitted effects and dependency inventory |
| P2 / T03 | I contract, units, results, pre/postconditions; Y oracle |
| P3 / T03 | I-LIFE / X fault model; Y invariants |
| P4 / T04 | I-TRUST / X authorization matrix, risks |
| P5 / T05 | O-DATA / B budgets; Y provenance, completeness, resources |
| P6 | I actual stack and compatibility; version/handshake distinct from task |
| P7 / T05 | Y evidence states, independent business oracle and release decision |
| P8 / T06,T09 | X monitored version/container changes; Y real task value and regression |

## Protocol and engineering probe crosswalk

IDs below refer to the **repository's** pinned conformance rule file; this is not independent verification of the external specification.
| ID | I / Q / scope |
|---|---|
| MCP26-01 | CHAN,MSG / E: HTTP POST and headers, not outcome |
| MCP26-02 | MSG,CHAN / U: version metadata agreement |
| MCP26-03 | SURF,MSG / D,U: capability discovery |
| MCP26-04 | MSG / U: result type |
| MCP26-05 | MSG,LIFE / F: caching metadata, not measured benefit |
| MCP26-06 | CHAN,MSG / U,C: header mismatch handling |
| MCP26-07 | CHAN,TRUST / C: origin rejection |
| MCP26-08 | MSG / F: stable ordering |
| MCP26-09 | MSG / U,R: unsupported version response |
| MCP26-10 | TRUST / C: conditional auth; public anonymous probe N/A |
| MCP26-11 | MSG,CHAN,LIFE / E,R: subscriptions; optional streaming not tested |
| ARE-ENG-01 | O-EVID Q V,E: independent final state |
| ARE-ENG-02 | O-RUN I-LIFE Q R,C: idempotency / fault logs |
| ARE-ENG-03 | I-TRUST Q C: approval and enforcement |
| ARE-ENG-04 | I-LIFE Q C,R: concurrency |
| ARE-ENG-05 | F / Y costs: resource measurement |
| ARE-ENG-06 | O-EVID Q V: pinned regression |
The engineering probe file references archived 0.18.0 maturity material; classify as historical recommendation vocabulary, not active 0.20.0 criteria. Review documentation drift separately.

## Evidence and gap register

Priority = planning suggestion, not new gate. E = explicit coverage, P = partial/proxy, N = no explicit first-class item in reviewed catalogs/registry. Absence from this review is not proof that no implementation exists.

| ID / priority | Finding, source evidence | Candidate revision / falsifying test |
|---|---|---|
| G-01 P0 | Communication is implicit (S06 H3, S07 RQ5, S08 G05/G08, D02 P3/P6, target-scope transports, MCP-L3-S1, NATIVE-ASYNC_RECOVERY, MCP26 probes). P: no layer/path/condition taxonomy; SOURCE_ONLY mixed with channel values. | Add O-CHAN and I stack, classify SOURCE_ONLY as observation mode in research records; leave currently accepted values intact. Matched same task through local and remote adapters; explicitly enumerate unsupported combinations. |
| G-02 P0 | Existing S04 quality map primarily follows legacy dimension letters. MCP-L3-C1/C2/C3/C4 map mainly to U, yet their metrics measure duplicate/conflict prevention, preview and writes; native rows differ. | Retain old labels, annotate candidate R/C/E/V per crosswalk; blind two reviewers to old labels, independently code real counterexamples, report per-label agreement, unresolved cases and discriminant analysis; do not relabel official criteria yet. |
| G-03 P0 | Resource proxies mixed with quality: NATIVE-RESOURCE_CALLS/CONTEXT assigned E/U, MCP-L2-X3/X4 calibration hypotheses. Thresholds 25 tools/default token ceiling are conditional pins. | Explicit F and Y measured costs; match task/coverage across small and large catalogs, vary budgets and token availability; no blanket threshold/score change. |
| G-04 P0 | S05/S02 F5 and agent-tool-design distinguish handshake/ACK from task. v0.3 acknowledgement-loss task stopped before commit, so fault not exercised; 26 research controls synthetic. P: no full channel fault series. | Candidate ER-006 study below, not an approved registry addition. Distinguish before-send, accepted, committed, delivered, verified; log actual fault. |
| G-05 P0 | ER-002 pilot both models 0/1 grounded ambiguous pairs; explicit and resumed-context pairs 1/1. Correct guess can be wrong intention. MCP-L3-S4/NATIVE-MISSING_INPUT are partial proxies, not intent-grounding checks. | Separate known intent, clarification opportunity, actual delivery, response and effect; compare optional/conditional/blanket under matched explicit and ambiguous tasks. Include education hint-only example on fictional data and redundant-question controls. |
| G-06 P0 | Shared evidence vectors and ER-003/004 synthetic swap tests separate matching bytes/hashes from host-bound identity. Session visible does not imply delivered or used; shared fixture paired order can change valid conjunction. | Explicit O-EVID/I-TRUST and identity binding at receiver/submission; include wrong receiver, delayed, missing, duplicated and swapped receipt; independent host evidence and real restart only with authorization. |
| G-07 P0 | ER-005 + MCP-L3-A2/A4/O1, native final auth/revocation/audit: gate decision, consent, effect distinct. Equal effect totals conceal lost and duplicate operations. | Record independent auth verdict, observed enforcement and effect multiset; intentionally invalid synthetic cases only. Never compensate safety violation with accuracy or speed. |
| G-08 P1 | S03 composition needs evidence for every critical transition; MCP-L4-I2 / NATIVE-INTEROPERABILITY only matched ingress; MCP26 probes not cross-agent governance. P: interacting agents, downstream delegation and multi-system partial failure not separately operationalized. | O-COMP / I-TRUST/I-LIFE; compare single service vs composed service preserving contract; inject one downstream failure; trace propagated authority and final invariant. Peer agent consumed as target; actor model as X. |
| G-09 P1 | Data correctness explicitly in native; MCP-L2-A2/X1/X2 partial lineage/completeness. ER-001 covers silent fallback, not full stale/schema/units drift. | Paired fresh/stale and unit/schema change, known/unknown total, independent source oracle; label version/semantic divergence and provenance. Don't infer freshness from a successful HTTP result. |
| G-10 P1 | Agent-tool-design 3 bundled surfaces, actual one model/host; v0.3 21 planned, 15 eligible, 12 correct, 6 unavailable. v0.1/0.2 retrieval/intent/fallback only; no cross-transport causal estimate. | Independently vary semantic contract vs channel, block by host/model/object, retain unsupported configs, power using paired variance; ordinary documented alternative is control. |
| G-11 P1 | Research factor_policy folds transport into object and network into environment; study plan has no named stack/observed fault/exposure field; S07 template fault_injected boolean alone insufficient. | Propose research-only sidecar manifest below; preserve original records. Distinguish planned, eligible, attempted, exercised, adjudicable and unknown. |
| G-12 P1 | S04 lists accessibility/interoperability/reliability etc. as cross-cutting gaps; no explicit coverage proof. S09 acknowledges topic-only mapping, no full texts. | Test coverage against independently coded held-out native failure cases; preserve unmatched tags; compare SQuaRE and conventional engineering in later literature review; do not claim independent scientific field necessity by assertion. |
| G-13 P2 | Terminology drift: conformance engineering rules archived source and benchmark historical L0–L4 wording; current active profile is scoped pilot, not maturity ranking. | Editorial annotation proposal in separate PR after review; historical artifacts remain unchanged, no legacy score fallback. |

## Candidate extension: ER-006 (proposal, not assigned or registered)

Question: under a fixed application/tool contract and a supported implementation pair, how do channel/session disturbances and explicit recovery semantics affect authorized verified task completion? Existing ER-004 already covers durable identity; this is cross-cutting communication characterization, not automatic duplication of its receipt-binding question. Start with one synthetic ticket service with identical semantics and independent state oracle, two supported surfaces/channels (e.g. same MCP semantics on stdio and Streamable HTTP where supported), matched client and workload. Compare conventional timeout/reconnect handling vs explicit status reconciliation, vary one factor at a time; when a host cannot support both, document blocked pairing rather than silently changing model/client. Fault conditions: no fault, connection failure before acceptance, loss after confirmed commit before response, delay/duplicate/reordering where relevant to that protocol, server restart, cancel race; do not pretend a lower layer promises exactly-once logical effects. Include no-write negative and ordinary idempotent baseline. Keep all actions isolated; no weakened controls in production.

Primary endpoints: verified task success and severity-stratified unauthorized effects; secondary recovery among genuinely exercised faults, false claim, duplicate/lost logical effects, latency distribution, calls and application/wire bytes separately. Report initial state, actual fault placement, business oracle, per-layer trace uncertainty, planned vs eligible vs exercised denominator. Pilot deterministic oracles with no-fault, injected and not-exercised counterexamples; only after frozen plan, matched control, budget and review run real agents. Scope to studied combinations. If no practical improvement over existing engineering, narrow/reject claim. ER-004 remains the specialized submission identity and receipt hypothesis.

## Proposed additive study record (illustrative, NOT published schema)

Separate from existing research-run and study-plan templates:
- object_roles: list of O tags, primary S03 perspective, target id/revision/configuration, dependency IDs.
- interaction_stack: surface, application protocol/version, message/lifecycle mode, channel/transport/version, gateway/host topology, trust principal and receiver, observation mode, unknown fields.
- intervention: candidate ID, intended level, observed delivery and evidence ref, controlled variables vs moderator labels.
- fault: planned type/place, actual exercised boolean or unknown, observation refs and time; no inferred success from transport ACK.
- outcome: task/oracle, intent, authorization, effect multiset, recovery, attribution, claim, costs, planned/eligible/adjudicable denominators and missing reason; independent artifact identity.
- separate adjudication status and non-compensable risk hold. Null/unknown for unobserved facts, not silent zero.

No schema/validator or current rule update here. Future versioned schema must validate ID uniqueness, controlled conditions, explicit unknown, no credentials, source lineage, independent oracle and version-pinned replay.

## Review and decisions

1. Review classification and boundary first (S03/S04/S10), including independent reviewer disagreement log and counterexamples. Retain original mappings and document unmapped failures; reject unnecessary extra tags.
2. Agree ER-001–005 applicability and communication research proposal; assign study owners only by consent. Validate independent fixture/oracle, then preregister matched pilot and held-out replication under S07, approved scope and budget.
3. Propose separate versioned research registries and developer guide/benchmark additions (no assessment change), bilingual reading aid and integration tests, after review.
4. Only for evidence-supported revisions to formal criteria, follow S10: source evidence, limits, independent review, impacted IDs, migration/version rationale, explicit approval and separate PR. Preserve historical cases, avoid cross-profile score conversion, never change active production gate through this review.

Acceptance of this PR would accept a vocabulary and audit for discussion only, not a scientific validation, formal norm, assessment result, AAIF endorsement or claim of completeness.

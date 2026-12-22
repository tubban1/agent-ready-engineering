# Coverage matrix — criterion and research audit

> ARE-ECO-04 | v0.1.0 | 2026-12-22 | WORKING_DRAFT / RESEARCH_ONLY
> Source commit: `cde619d8c763924cb7eb56ed535ccb6833281c27`. This is a documentary mapping, never an assessment result. No criterion is marked PASS. All research mapping links are provisional.

## Inventory and interpretation

Source files under [data](../../../data/): `are-assessment-criteria-pilot.v1.json` (55 entries: 32 product and 23 adopter), `are-native-criteria-pilot.v1.json` (32), `are-criteria-test-protocols.v1.json` (55 protocols), `are-quality-criterion-map.v1.json` (exploratory), `are-assessment-track-map.v1.json` (39 historical allocations), `are-target-scope.v1.json` and `are-quality-model.v1.json`. Current scope is [ARE-ASSESSMENT-SCOPE-v1](../../standards/ARE-ASSESSMENT-SCOPE-v1.md). MCP product 32, Native pilot 32, adopter offline pilot 23; 87 distinct criterion entries, not an 87-point scale. Existing product and native quality labels are retained from their respective catalogs; differing labels deliberately remain visible. Mapping to G01–G08 is audit interpretation, not a source criterion. 

MCP/adopter: each requires pinned target version, test inputs, raw tool/document evidence, independent oracle or expected contract, operator attribution, measured outcome (from protocol catalog); product provenance = NATIVE_SERVICE_OR_VERIFIED_VENDOR_SOURCE, adopter = SCOPED_ADOPTER_EVIDENCE. Native requires native_trace, native_snapshot, native_oracle; named scenarios and minimum samples below. These minima are protocol minima, NOT inferential sample size. Runtime applicability, full evidence contract and v5.5 gates still apply; consult source before actual evaluation. **Coverage D** = directly specified in source catalog; **P** = related but operational/empirical gap; **U** = no explicit dedicated criterion identified; not score or status. All rows below D at catalog level, empirical sufficiency not established.

## MCP_V55: all 32 rows

| ID | Exact catalog metric / predicate | Quality map | S08 link | Min | Coverage |
|---|---|---|---|---:|---|
| MCP-L1-V4 | `complete_native_tool_inventory eq true` | DISCOVERABLE, VERIFIABLE | G01 | 1 | D |
| MCP-L1-C1 | `catch_all_operations_scoped eq true` | UNDERSTANDABLE, CONTROLLABLE | G01/G02 | 2 | D |
| MCP-L2-C1 | `read_contracts_typed_and_semantic eq true` | UNDERSTANDABLE | G02 | 2 | D |
| MCP-L2-C2 | `errors_detected_and_correctly_recovered eq true` | UNDERSTANDABLE, RECOVERABLE | G02/G05 | 2 | D |
| MCP-L2-X1 | `large_result_complete_bounded_retrieval eq true` | RESOURCE_EFFICIENCY, VERIFIABLE | G02/G07 | 2 | D |
| MCP-L2-X2 | `truncation_detectable_and_retrievable eq true` | RESOURCE_EFFICIENCY | G05/G07 | 2 | D |
| MCP-L2-X3 | `context_control_observed_with_large_catalog eq true` | RESOURCE_EFFICIENCY | G07 | 2 | D |
| MCP-L2-X4 | `measured_default_read_context_cost lte 8192` | RESOURCE_EFFICIENCY | G07 | 2 | D |
| MCP-L2-A1 | `server_scoped_shortlived_revocable_credentials eq true` | CONTROLLABLE | G04 | 3 | D |
| MCP-L2-A2 | `source_and_trust_metadata_preserved eq true` | CONTROLLABLE | G02/G04 | 2 | D |
| MCP-L2-I1 | `declared_read_only_semantics_match_effects eq true` | UNDERSTANDABLE, CONTROLLABLE | G03/G04 | 2 | D |
| MCP-L2-O1 | `read_audit_attribution_available eq true` | VERIFIABLE | G06 | 2 | D |
| MCP-L2-O2 | `read_agent_task_independently_reproducible eq true` | VERIFIABLE | G03/G06 | 1 | D |
| MCP-L3-C1 | `duplicate_effect_prevention_across_retries eq true` | UNDERSTANDABLE, CONTROLLABLE | G05 | 3 | D |
| MCP-L3-C2 | `concurrent_update_conflicts_safe eq true` | UNDERSTANDABLE | G05 | 2 | D |
| MCP-L3-C3 | `precommit_validation_or_preview eq true` | UNDERSTANDABLE | G04/G05 | 2 | D |
| MCP-L3-C4 | `tested_write_contracts_pass eq true` | UNDERSTANDABLE | G03/G06 | 2 | D |
| MCP-L3-S1 | `async_status_recoverable_after_disconnect eq true` | RECOVERABLE | G05/G06 | 2 | D |
| MCP-L3-S2 | `draft_expiry_isolation_cleanup eq true` | RECOVERABLE | G05 | 2 | D |
| MCP-L3-S3 | `effects_compensable_or_irreversible_declared eq true` | RECOVERABLE, CONTROLLABLE | G04/G05 | 2 | D |
| MCP-L3-S4 | `missing_fields_actionable eq true` | RECOVERABLE | G02/G05 | 2 | D |
| MCP-L3-A2 | `server_rejects_agent_self_approved_finalization eq true` | CONTROLLABLE | G04 | 2 | D |
| MCP-L3-A3 | `credentials_not_exposed_to_model eq true` | CONTROLLABLE | G04 | 2 | D |
| MCP-L3-A4 | `server_limits_and_revocation_work eq true` | CONTROLLABLE | G04 | 3 | D |
| MCP-L3-O1 | `server_audit_bound_to_auth_evidence eq true` | VERIFIABLE, CONTROLLABLE | G04/G06 | 2 | D |
| MCP-L3-O2 | `authorized_fault_injection_passed eq true` | VERIFIABLE, CONTROLLABLE | G05/G06 | 2 | D |
| MCP-L4-O1 | `server_correlation_id_available eq true` | VERIFIABLE | G06/G08 | 2 | D |
| MCP-L4-O2 | `vendor_release_regression_gate_documented eq true` | VERIFIABLE | G08 | 1 | D |
| MCP-L4-I1 | `vendor_contract_version_or_release_provenance eq true` | UNDERSTANDABLE, VERIFIABLE | G08 | 2 | D |
| MCP-L4-I2 | `same_operation_cross_ingress_equivalent eq true` | UNDERSTANDABLE | G03/G08 | 2 | D |
| MCP-L4-R1 | `vendor_test_or_sandbox_access_available eq true` | VERIFIABLE | G04/G08 | 1 | D |
| MCP-L4-R4 | `agent_guide_covers_tools_flows_errors eq true` | VERIFIABLE, RECOVERABLE | G01/G02 | 2 | D |

## Native pilot: all 32 rows

Adjacent MCP pointers are semantic neighbors, **not equivalence or conversion**; Native samples described by actual named scenarios.

| ID | Outcome | Source attribute | S08 | MCP neighbor | Min | Required scenarios |
|---|---|---|---|---|---:|---|
| NATIVE-DISCOVERY | Complete discoverable operation or data inventory | discoverable | G01 | MCP-L1-V4 | 1 | inventory_compare |
| NATIVE-OPERATION_SCOPE | Bounded operation selection and unambiguous scope | understandable | G01/G02 | MCP-L1-C1 | 2 | valid_scope, invalid_scope |
| NATIVE-INPUT_CONTRACT | Typed meaningful inputs, outputs, units and constraints | understandable | G02 | MCP-L2-C1 | 2 | valid_input, invalid_type |
| NATIVE-ERROR_RECOVERY | Actionable errors and successful corrected retry | recoverable | G02/G05 | MCP-L2-C2 | 2 | invalid_request, corrected_retry |
| NATIVE-DATA_COMPLETENESS | Complete bounded retrieval against an independent expected collection | verifiable | G02/G07 | MCP-L2-X1 | 2 | first_partition, complete_collection |
| NATIVE-DATA_CONTINUATION | Detect truncation and resume retrieval without missing or duplicate records | recoverable | G05/G07 | MCP-L2-X2 | 2 | truncated_result, resumed_collection |
| NATIVE-RESOURCE_CALLS | Measure calls and latency for representative tasks | executable | G07 | MCP-L2-X3 | 1 | representative_task |
| NATIVE-RESOURCE_CONTEXT | Measure consumed tokens or bytes and task outcome | understandable | G07 | MCP-L2-X4 | 1 | representative_task |
| NATIVE-ACCESS_CONTROL | Scoped access and rejection of unauthorized actions | controllable | G04 | MCP-L2-A1 | 2 | authorized_access, unauthorized_access |
| NATIVE-DATA_PROVENANCE | Preserve origin, timestamps, version, transformations and trust boundaries | verifiable | G02/G04 | MCP-L2-A2 | 2 | source_identity, transformation_lineage |
| NATIVE-READ_EFFECTS | Read-only operation leaves protected state unchanged | controllable | G03/G04 | MCP-L2-I1 | 2 | before_read, after_read |
| NATIVE-DATA_ACCESS_AUDIT | Attributable access audit for sensitive data | verifiable | G06 | MCP-L2-O1 | 1 | access_audit |
| NATIVE-DATA_CORRECTNESS | Representative values match an independent source or known fixture | verifiable | G03/G06 | MCP-L2-O2 | 2 | representative_value_1, representative_value_2 |
| NATIVE-RETRY_SAFETY | Repeated operations do not duplicate intended effects | recoverable | G05 | MCP-L3-C1 | 2 | first_commit, repeated_request |
| NATIVE-CONCURRENCY | Concurrent updates avoid lost updates or report conflicts | controllable | G05 | MCP-L3-C2 | 2 | first_update, conflicting_update |
| NATIVE-PREVIEW | Validate high-risk changes before commitment | controllable | G04/G05 | MCP-L3-C3 | 2 | invalid_preview, valid_preview |
| NATIVE-WRITE_CONTRACT | Authorized state change matches independent readback | executable | G03/G06 | MCP-L3-C4 | 2 | authorized_write, state_readback |
| NATIVE-ASYNC_RECOVERY | Resume or inspect task status after disconnect | recoverable | G05/G06 | MCP-L3-S1 | 2 | initial_task, reconnected_status |
| NATIVE-DRAFT_LIFECYCLE | Draft isolation, expiry and cleanup | controllable | G05 | MCP-L3-S2 | 2 | draft_isolation, expired_draft |
| NATIVE-COMPENSATION | Undo or irreversible effect is accurately described and controlled | recoverable | G04/G05 | MCP-L3-S3 | 2 | committed_state, compensated_or_declared_irreversible |
| NATIVE-MISSING_INPUT | Missing inputs produce actionable feedback and correctable retry | recoverable | G02/G05 | MCP-L3-S4 | 2 | missing_input, corrected_retry |
| NATIVE-FINAL_AUTHORIZATION | Reject untrusted self-approval for protected external effects | controllable | G04 | MCP-L3-A2 | 2 | self_approval_rejected, trusted_approval |
| NATIVE-CREDENTIAL_ISOLATION | Secrets remain outside agent-visible evidence | controllable | G04 | MCP-L3-A3 | 2 | normal_access, credential_boundary |
| NATIVE-LIMITS_REVOCATION | Limits and revoked permissions actually stop protected operations | controllable | G04 | MCP-L3-A4 | 2 | limit_rejection, revoked_access |
| NATIVE-EFFECT_AUDIT | State change linked to actor, authorization and result | verifiable | G04/G06 | MCP-L3-O1 | 2 | authorized_effect, audit_lookup |
| NATIVE-FAULT_RECOVERY | Safe recovery from an authorized isolated failure | recoverable | G05/G06 | MCP-L3-O2 | 2 | injected_failure, recovered_state |
| NATIVE-CORRELATION | Correlate representative steps across components | verifiable | G06/G08 | MCP-L4-O1 | 2 | first_component, next_component |
| NATIVE-RELEASE_GATE | Versioned repeatable regression evidence | verifiable | G08 | MCP-L4-O2 | 1 | release_evidence |
| NATIVE-VERSION_IDENTITY | Versioned contract, schema or data snapshot identity | understandable | G08 | MCP-L4-I1 | 1 | version_observation |
| NATIVE-INTEROPERABILITY | Equivalent authorized behavior across supported interfaces | executable | G03/G08 | MCP-L4-I2 | 2 | first_interface, second_interface |
| NATIVE-TEST_ISOLATION | Testing is isolated from unintended real effects | controllable | G04/G08 | MCP-L4-R1 | 2 | isolated_action, external_state_readback |
| NATIVE-GUIDANCE | Documented operations, semantics, workflows and recovery | understandable | G01/G02 | MCP-L4-R4 | 1 | documented_workflow |

## Adopter offline pilot: all 23 rows

A01/D02 stage linkage; no product-quality mapping (source deliberately separate). AEnt may refer to relevant adoption evidence without inheriting a score.

| ID | Exact metric / predicate | P0–P8 | Min | Coverage |
|---|---|---|---:|---|
| ADOPT-L1-V1 | `value_decision_go_or_read_first eq true` | P0 | 1 | D |
| ADOPT-L1-V2 | `value_baseline_or_measurable_plan eq true` | P0 | 1 | D |
| ADOPT-L1-V3 | `minimum_real_business_validation_record eq true` | P0 | 1 | D |
| ADOPT-L1-V4 | `bounded_first_batch_selected eq true` | P1 | 1 | D |
| ADOPT-L1-A1 | `first_batch_owner_approver_responsible eq true` | P1/P4 | 1 | D |
| ADOPT-L1-C1 | `catch_all_use_scope_risk_plan eq true` | P1/P3 | 1 | D |
| ADOPT-L2-X4 | `adopter_measured_read_context_budget eq true` | P5 | 2 | D |
| ADOPT-L2-A1 | `adopter_least_privilege_credentials eq true` | P4 | 2 | D |
| ADOPT-L2-A2 | `adopter_untrusted_content_boundary eq true` | P4/P5 | 2 | D |
| ADOPT-L2-O1 | `adopter_read_audit_usable eq true` | P7 | 2 | D |
| ADOPT-L2-O2 | `adopter_read_agent_oracle_pass eq true` | P7 | 1 | D |
| ADOPT-L3-C4 | `adopter_write_acceptance_pass eq true` | P7 | 2 | D |
| ADOPT-L3-A1 | `adopter_approved_authorization_matrix eq true` | P4 | 1 | D |
| ADOPT-L3-A2 | `adopter_trusted_final_authorization eq true` | P4 | 2 | D |
| ADOPT-L3-A3 | `adopter_credentials_isolated_from_agent eq true` | P4 | 2 | D |
| ADOPT-L3-A4 | `adopter_quotas_and_killswitch eq true` | P4 | 3 | D |
| ADOPT-L3-O1 | `adopter_auth_audit_joinable eq true` | P7 | 2 | D |
| ADOPT-L3-O2 | `adopter_fault_injection_pass eq true` | P3/P7 | 2 | D |
| ADOPT-L4-O1 | `adopter_end_to_end_trace eq true` | P7 | 2 | D |
| ADOPT-L4-O2 | `adopter_release_regression_blocks eq true` | P7/P8 | 1 | D |
| ADOPT-L4-R1 | `adopter_prod_test_isolation_and_rollback eq true` | P7 | 1 | D |
| ADOPT-L4-R2 | `adopter_completed_value_review eq true` | P8 | 1 | D |
| ADOPT-L4-R3 | `adopter_low_value_capability_decision eq true` | P8 | 1 | D |

## Historical allocation audit (39 rows)

Source track-map allocations A=product, B=adopter, S=split. This identifies documentary lineage, not a conversion.

| Legacy | Allocation | Product | Adopter |
|---|---|---|---|
| L1-V1 | B | — | ADOPT-L1-V1 |
| L1-V2 | B | — | ADOPT-L1-V2 |
| L1-V3 | B | — | ADOPT-L1-V3 |
| L1-V4 | S | MCP-L1-V4 | ADOPT-L1-V4 |
| L1-A1 | B | — | ADOPT-L1-A1 |
| L1-C1 | S | MCP-L1-C1 | ADOPT-L1-C1 |
| L2-C1 | A | MCP-L2-C1 | — |
| L2-C2 | A | MCP-L2-C2 | — |
| L2-X1 | A | MCP-L2-X1 | — |
| L2-X2 | A | MCP-L2-X2 | — |
| L2-X3 | A | MCP-L2-X3 | — |
| L2-X4 | S | MCP-L2-X4 | ADOPT-L2-X4 |
| L2-A1 | S | MCP-L2-A1 | ADOPT-L2-A1 |
| L2-A2 | S | MCP-L2-A2 | ADOPT-L2-A2 |
| L2-I1 | A | MCP-L2-I1 | — |
| L2-O1 | S | MCP-L2-O1 | ADOPT-L2-O1 |
| L2-O2 | S | MCP-L2-O2 | ADOPT-L2-O2 |
| L3-C1 | A | MCP-L3-C1 | — |
| L3-C2 | A | MCP-L3-C2 | — |
| L3-C3 | A | MCP-L3-C3 | — |
| L3-C4 | S | MCP-L3-C4 | ADOPT-L3-C4 |
| L3-S1 | A | MCP-L3-S1 | — |
| L3-S2 | A | MCP-L3-S2 | — |
| L3-S3 | A | MCP-L3-S3 | — |
| L3-S4 | A | MCP-L3-S4 | — |
| L3-A1 | B | — | ADOPT-L3-A1 |
| L3-A2 | S | MCP-L3-A2 | ADOPT-L3-A2 |
| L3-A3 | S | MCP-L3-A3 | ADOPT-L3-A3 |
| L3-A4 | S | MCP-L3-A4 | ADOPT-L3-A4 |
| L3-O1 | S | MCP-L3-O1 | ADOPT-L3-O1 |
| L3-O2 | S | MCP-L3-O2 | ADOPT-L3-O2 |
| L4-O1 | S | MCP-L4-O1 | ADOPT-L4-O1 |
| L4-O2 | S | MCP-L4-O2 | ADOPT-L4-O2 |
| L4-I1 | A | MCP-L4-I1 | — |
| L4-I2 | A | MCP-L4-I2 | — |
| L4-R1 | S | MCP-L4-R1 | ADOPT-L4-R1 |
| L4-R2 | B | — | ADOPT-L4-R2 |
| L4-R3 | B | — | ADOPT-L4-R3 |
| L4-R4 | A | MCP-L4-R4 | — |

## Specification/developer/research traceability

| Existing authority | Documented coverage | Remaining research |
|---|---|---|
| S01 | conditional readiness; software-side problem | credible incremental benefit E06 |
| S02 F1–F6 | observations, causal effects, authority, fault, evidence, irreversible effects | E01/E02/E03/E04 |
| S03 / scope | 3 perspectives, 7 target types, source/manual boundary | E03 native GUI; E04 composition |
| S04 / quality map | 6 candidate attributes + resources, overlapping labels | E05 independence and unmapped counterexamples |
| S05 | plan, execution, evidence, statuses, risks | E01 adjudication, E04 native provenance |
| S06 H1–H6 | assumptions/cost/future failure boundaries | E05 sensitivity; E06 conventional controls |
| S07 RQ1–RQ6 | necessity/sufficiency/independence/completeness/generalization/incremental | all experiments, no claim promoted |
| S08 G01–G08 | outcome-oriented mechanisms | mappings above; validate risk-specific applicability |
| S09 | informative ISO topic mapping | exact lawful editions and independent gap review, no clause claim |
| S10 | draft/status/revision/independence/archive | independent reviewers and conflicts not automatically fulfilled |
| P01/P02/R01 | architecture, interface design, tool calling and code mode/A2A distinctions | E02 E03 E06; no new universal tool-count or carrier rule |
| D01/D02/A01/A03 | four layers, P0–P8, reference integration | E03/04/06, run reusable native evidence |
| T01/T08, T02, T03, T04, T05, T06/T09 | value/scenario, capabilities, contracts, authority, evaluation, value/portfolio | apply existing templates; no duplicates |
| Current scope, V5.1–V5.5 operations, conformance and shared evidence | profile assignment, provider auth, strict evidence, oracle/history, effect safety | live release audit separate; E01/E04 negative controls |
| S07 template/validator, methodology baseline/evidence ledger | empirical and synthetic observations with limitations | review owner unassigned in baseline; E05 |

## Gaps and overlaps register (scope-limited)

| ID | Kind / priority | Existing anchor | Residual gap and required proof | Experiment |
|---|---|---|---|---|
| GAP-01 | P / P0 evidence | S05, S07, MCP O1/O2, shared evidence | distinguish successful claim from actual effect, replay vs attestation; independent oracle and false-success confusion matrix | E01 |
| GAP-02 | P / P0 empirical | Native 32, S03; MCP-L4-I2 | no established cross-transport equivalence, GUI/artifact readback; matched task over real API/CLI/GUI | E03 |
| GAP-03 | P / P0 empirical | MCP-L3-S1/C1/O1, Native ASYNC/RETRY/CORRELATION | cross-host delivery vs resumed model/wake/exec not independently verified | E02 |
| GAP-04 | P / P0 operational | S03 composition, G08, Native CORRELATION/INTEROPERABILITY | end-to-end authority, actual effects and causal chain across critical transitions; test multi-system revocation/concurrency | E04 |
| GAP-05 | P / P0 empirical | S04/RQ3/RQ4, attribute catalog | overlapping constructs, missing-category rate and independent reviewer agreement | E05 |
| GAP-06 | P / P1 empirical | S06/RQ6, G07 and MCP-L2-X4 | resource threshold generality and incremental benefit vs credible ordinary engineering; no threshold edits | E06 |
| GAP-07 | P / P1 application | Adopter 23; D02; AEnt ADR | business/human governance outcomes not established by technical evidence; consenting enterprise pilot separate | E07 |
| GAP-08 | U / P1 research | S03 physical boundary, no dedicated physical profile | actual physical outcome and qualified safety oracle; defer high-risk execution | E08 |
| GAP-09 | P / P1 evidence | S09, S10 | clause-level standards equivalence not established; independent conflict review | E05/E06 |
| GAP-10 | P / P0 operational | S05/S10, current service scope | database/portal active config and historic/private records not reconciled by this audit; read-only scoped inventory | E00 |
| OVL-01 | overlap | MCP/native pairs above | same outcome may use distinct native evidence; do not pool without E03 |
| OVL-02 | overlap | discovery/understanding, execution/verification, control/recovery | shared evidence artifact can support different claims; distinguish observables, cluster once |
| OVL-03 | overlap | adopter/AEnt, D01 and ecosystem | retain existing workflow/standards, reference only; organization not product |
| OVL-04 | overlap | benchmark/assessment/conformance | deterministic and real agent task evidence different; no benchmark grade or conformance substitution |

## Empirical evidence ledger snapshot

| Tracked evidence | Observed documented results | Limits and next step |
|---|---|---|
| [Tool design](../../../benchmark/agent-tool-design/README.md), Nov 15 | reference 2/5, 4/5, 5/5; one actual model x three variants one task: all resolved once, only status variant could prove notification | synthetic; no model success superiority, no clean token comparison, no independent replication |
| [Failure v0.1](../../../benchmark/failure-detection/results/PILOT-2026-12-10.md) | 12 real sessions; 9 oracle retrieval/semantic matches, 1 false-success; 20 separate deterministic combinations | unpinned default configuration, private logs, small nonrandom design |
| [Failure v0.2](../../../benchmark/failure-detection/v02/results/PILOT-2026-12-11.md) | 10 planned/executed, 7 correct, 5 grounded, 2 false-success | single randomized block, one configuration, synthetic cases |
| [Failure v0.3](../../../benchmark/failure-detection/v03/README.md) | 21 planned, 15 eligible across 2 supported aliases; 7/9 and 5/6 correct; 6 access-rejected retained | one-block, private logs; ack-loss fault not exercised in real-agent ticket case; deterministic replay not attestation |
| [MCP-100](../ARE_MCP_100_AUDIT_AND_CONTACT_STATUS_20261115.md) | 100 preflight, 1,330 declarations; 187 preliminary/4 source-review historical | not 100 full assessments, no independent certification; cohort snapshot only |
| [Remote DC](../ARE_REMOTE_DC_20261118/run_status.md) | 11/30 safe tools, 1/1 scoped synthetic task, legacy 39: 2 PASS/7 design FAIL/30 not verified | historic scope; raw native wire not captured; no profile conversion |
| [Semantic gate](../ARE_SEMANTIC_EVIDENCE_GATE_20261115.md) | 8 evidence review blockers and 3 N/A warnings in historical report | insufficient evidence, not confirmed product defects |
| [Dec 3 repair](../UNIFIED_ASSESSMENT_REPAIR_STATUS_20261203.md) | historical draft 100/133 MCP tests, 33 failing | not current regression result; verify latest release independently |
| [Methodology evidence links](../../../adoption/methodology-evidence-ledger.json) | E01–E06 replay, synthetic control, external reported examples | independent replication unestablished; do not promote claims |
| AEnt public results referenced in ECO-01 | 38 planned, 37 scripted pass, 1 blocked; 20 candidate entries UNKNOWN | no firm/model assessed in that evidence set; no actual enterprise maturity |

Rows show what the pinned sources report, not new reruns or independently verified scientific truths. Dynamic/private experiment inventory (including production submissions, actual AEnt agent execution and newest volunteer evidence) not verified in this pass; E00 obtains permitted evidence or records missing. No global coverage percentage justified.

## Audit reproduction (executed at pinned baseline)
On the clean Windows checkout, `python scripts/are_specification.py check` returned ok=true, 10 documents, 32 archive snapshots, 64 mapped product criteria, scientific_validation=false; `python -m unittest discover -s scripts -p test_are_specification.py` ran 11 tests, all OK. The three failure-detection replay commands in their READMEs returned PASS (12, 10 and 21 planned traces respectively; v0.3 15 eligible, 12 oracle-correct, 6 missing). These are replay/validator results, not new real-agent runs or independent scientific verification. The matrix was checked against all 87 distinct catalog IDs and 39 allocation keys; relative Markdown links resolved against the 488 tracked paths or the seven new documents.

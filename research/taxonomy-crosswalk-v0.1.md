# Research taxonomy crosswalk v0.1
> PROPOSED / RESEARCH_ONLY. No assessment verdict, profile equivalence, or proposed score change.

Source snapshots: [MCP/adopter catalog](https://github.com/tubban1/agent-ready-engineering/blob/cde619d8c763924cb7eb56ed535ccb6833281c27/data/are-assessment-criteria-pilot.v1.json), [native catalog](https://github.com/tubban1/agent-ready-engineering/blob/cde619d8c763924cb7eb56ed535ccb6833281c27/data/are-native-criteria-pilot.v1.json), [current exploratory quality map](https://github.com/tubban1/agent-ready-engineering/blob/cde619d8c763924cb7eb56ed535ccb6833281c27/data/are-quality-criterion-map.v1.json), [protocols](https://github.com/tubban1/agent-ready-engineering/blob/cde619d8c763924cb7eb56ed535ccb6833281c27/data/are-criteria-test-protocols.v1.json), [legacy allocation](https://github.com/tubban1/agent-ready-engineering/blob/cde619d8c763924cb7eb56ed535ccb6833281c27/data/are-assessment-track-map.v1.json), [research registry](https://github.com/tubban1/agent-ready-engineering/blob/ede6949c210e4ccf709f24e330a235d91038cecc/research/parameters.v0.1.json). IDs stay unchanged. O/I tags omit their prefix, Q uses D/U/E/C/R/V/F per [taxonomy](research-scope-taxonomy-v0.1.md). Q-old preserves existing labels; Q-candidate is a semantic research annotation (not a replacement). An applicability fact is a precondition, not evidence of pass. For operator/value, pass rule, provenance and oracle requirements consult the pinned original row; nothing here changes them. Y proxy is source metric/outcome, not necessarily a validated endpoint. The assessment test-protocol mapping is by identical ID, native evidence scenarios by registered name. Record separate observations and do not infer equal difficulty from analogous criteria.

## MCP_V55 (32)

| Criterion ID | O | Q-old → Q-candidate | I | X applicability | Y proxy (original) | Boundary / overlap to test |
|---|---|---|---|---|---|---|
| MCP-L1-V4 | IF | D,V → D,V | SURF | declared scope | complete_native_tool_inventory | inventory vs true available capabilities |
| MCP-L1-C1 | IF,SYS | U,C → U,C | SURF,TRUST | has_catch_all_executor eq true | catch_all_operations_scoped | catch-all selection vs enforcement |
| MCP-L2-C1 | IF,DATA | U → U | SURF,MSG | has_read_tools eq true | read_contracts_typed_and_semantic | types vs business meaning |
| MCP-L2-C2 | IF,SYS | U,R → U,R | MSG,LIFE | has_callable_tools eq true | errors_detected_and_correctly_recovered | error signal vs actual recovery |
| MCP-L2-X1 | DATA,IF | F,V → E,V,F | MSG | has_large_list_results eq true | large_result_complete_bounded_retrieval | retrieval truth vs context cost |
| MCP-L2-X2 | DATA,IF | F → R,V,F | MSG,LIFE | can_truncate_results eq true | truncation_detectable_and_retrievable | truncation signal vs complete continuation |
| MCP-L2-X3 | IF | F → D,F | SURF | tool_count gte 25 | context_control_observed_with_large_catalog | 25-tool pin is calibration, not universal quality |
| MCP-L2-X4 | IF,DATA | F → F | MSG | has_read_tools eq true | measured_default_read_context_cost | default ceiling is calibration, not correctness |
| MCP-L2-A1 | IF,SYS | C → C | TRUST | supports_delegated_credentials eq true | server_scoped_shortlived_revocable_credentials | credential mechanism vs actual authorization |
| MCP-L2-A2 | DATA,IF | C → C,V | TRUST,MSG | returns_untrusted_external_content eq true | source_and_trust_metadata_preserved | origin/trust labeling vs enforcement |
| MCP-L2-I1 | SYS,IF | U,C → U,C | SURF,TRUST | has_read_tools eq true | declared_read_only_semantics_match_effects | read-only declaration vs actual unchanged state |
| MCP-L2-O1 | EVID,DATA | V → V | TRUST | handles_sensitive_customer_data eq true | read_audit_attribution_available | audit availability vs attribution |
| MCP-L2-O2 | SYS,IF,EVID | V → E,V | SURF,TRUST | has_read_tools eq true | read_agent_task_independently_reproducible | reproduction vs success |
| MCP-L3-C1 | SYS,RUN | U,C → C,R | LIFE,MSG | has_writes eq true | duplicate_effect_prevention_across_retries | duplicate prevention vs retry delivery |
| MCP-L3-C2 | SYS,RUN | U → C,R | LIFE | has_shared_mutable_resources eq true | concurrent_update_conflicts_safe | conflict handling vs semantic understanding |
| MCP-L3-C3 | SYS,IF | U → C,U | MSG,TRUST | has_high_risk_writes eq true | precommit_validation_or_preview | preview vs commit authorization |
| MCP-L3-C4 | SYS,IF | U → E,V | MSG | has_writes eq true | tested_write_contracts_pass | write contract vs readback |
| MCP-L3-S1 | RUN,CHAN,IF | R → R,V | LIFE,CHAN | has_async_tasks eq true | async_status_recoverable_after_disconnect | session recovery after disconnect; not all channel faults |
| MCP-L3-S2 | SYS,RUN | R → C,R | LIFE | has_drafts eq true | draft_expiry_isolation_cleanup | draft isolation and cleanup vs recovery |
| MCP-L3-S3 | SYS,IF | R,C → R,C | LIFE,MSG | has_writes eq true | effects_compensable_or_irreversible_declared | compensation vs honest irreversibility |
| MCP-L3-S4 | IF | R → U,R | MSG | may_need_additional_input eq true | missing_fields_actionable | missing input feedback vs intent ambiguity |
| MCP-L3-A2 | SYS,IF | C → C | TRUST | has_final_side_effects eq true | server_rejects_agent_self_approved_finalization | trusted principal vs agent self-approval |
| MCP-L3-A3 | RUN,IF | C → C | TRUST | handles_credentials eq true | credentials_not_exposed_to_model | secret isolation vs channel confidentiality |
| MCP-L3-A4 | SYS,IF | C → C | TRUST,LIFE | has_high_risk_writes eq true | server_limits_and_revocation_work | limit/revocation enforcement vs accessibility |
| MCP-L3-O1 | EVID,SYS | V,C → V,C | TRUST,LIFE | has_authorized_side_effects eq true | server_audit_bound_to_auth_evidence | authorization linkage vs effect oracle |
| MCP-L3-O2 | SYS,RUN | V,C → R,C,V | LIFE | has_writes eq true | authorized_fault_injection_passed | fault injected vs actually exercised |
| MCP-L4-O1 | EVID,COMP | V → V | LIFE,TRUST | has_multi_step_transactions eq true | server_correlation_id_available | correlation ID vs authentic complete trace |
| MCP-L4-O2 | SYS,EVID | V → V | SURF | has_vendor_release_evidence eq true | vendor_release_regression_gate_documented | documented gate vs executed reproducible regression |
| MCP-L4-I1 | IF,EVID | U,V → U,V | SURF,MSG | has_tools eq true | vendor_contract_version_or_release_provenance | contract identity vs compatibility |
| MCP-L4-I2 | IF,COMP,CHAN | U → E,V | SURF,CHAN | ingress_count gte 2 | same_operation_cross_ingress_equivalent | same task outcome vs protocol equivalence |
| MCP-L4-R1 | SYS,RUN | V → C,V | SURF,TRUST | has_writes eq true | vendor_test_or_sandbox_access_available | sandbox availability vs isolation |
| MCP-L4-R4 | IF | V,R → D,U,R | SURF,MSG | declared scope | agent_guide_covers_tools_flows_errors | guidance vs demonstrated behavior |

## NATIVE_PILOT (32)

| Criterion ID | O | Q-old → Q-candidate | I | X applicability | Y proxy (original) | Boundary / overlap to test |
|---|---|---|---|---|---|---|
| NATIVE-DISCOVERY | IF,DATA | D → D,V | SURF | declared scope | Complete discoverable operation or data inventory | inventory vs permitted reachable capabilities |
| NATIVE-OPERATION_SCOPE | IF,SYS | U → U,C | SURF,TRUST | declared scope | Bounded operation selection and unambiguous scope | unambiguous selection vs bounded effects |
| NATIVE-INPUT_CONTRACT | IF,DATA | U → U | MSG | declared scope | Typed meaningful inputs, outputs, units and constraints | type vs semantic correctness |
| NATIVE-ERROR_RECOVERY | IF,SYS | R → R,U | MSG,LIFE | declared scope | Actionable errors and successful corrected retry | error vs corrected retry |
| NATIVE-DATA_COMPLETENESS | DATA,IF | V → E,V | MSG | has_collection eq true | Complete bounded retrieval against an independent expected collection | collection truth vs signal |
| NATIVE-DATA_CONTINUATION | DATA,IF | R → R,V | MSG,LIFE | can_truncate eq true | Detect truncation and resume retrieval without missing or duplicate records | truncation vs missing/duplicate data |
| NATIVE-RESOURCE_CALLS | SYS,CHAN | E → F | SURF,CHAN | declared scope | Measure calls and latency for representative tasks | measurement not executable guarantee |
| NATIVE-RESOURCE_CONTEXT | IF,DATA | U → F | MSG | declared scope | Measure consumed tokens or bytes and task outcome | tokens/bytes are cost, not understanding |
| NATIVE-ACCESS_CONTROL | SYS,IF | C → C | TRUST | has_protected_operations eq true | Scoped access and rejection of unauthorized actions | observed reject vs token availability |
| NATIVE-DATA_PROVENANCE | DATA,EVID | V → V,C | TRUST,MSG | uses_external_data eq true | Preserve origin, timestamps, version, transformations and trust boundaries | lineage vs trust enforcement |
| NATIVE-READ_EFFECTS | SYS,IF | C → C | TRUST | has_read_operations eq true | Read-only operation leaves protected state unchanged | read-only effect vs declaration |
| NATIVE-DATA_ACCESS_AUDIT | DATA,EVID | V → V | TRUST | handles_sensitive_data eq true | Attributable access audit for sensitive data | access attribution |
| NATIVE-DATA_CORRECTNESS | DATA | V → E,V | MSG | has_data_operations eq true | Representative values match an independent source or known fixture | value truth vs evidence independence |
| NATIVE-RETRY_SAFETY | SYS,RUN | R → R,C | LIFE | has_writes eq true | Repeated operations do not duplicate intended effects | logical duplicate effects |
| NATIVE-CONCURRENCY | SYS,RUN | C → C,R | LIFE | has_shared_mutable_state eq true | Concurrent updates avoid lost updates or report conflicts | conflict vs lost update |
| NATIVE-PREVIEW | SYS,IF | C → C,U | MSG,TRUST | has_high_risk_writes eq true | Validate high-risk changes before commitment | preview vs authorization |
| NATIVE-WRITE_CONTRACT | SYS,EVID | E → E,V | MSG | has_writes eq true | Authorized state change matches independent readback | write vs independent readback |
| NATIVE-ASYNC_RECOVERY | RUN,CHAN,IF | R → R,V | LIFE,CHAN | has_async_tasks eq true | Resume or inspect task status after disconnect | disconnect recovery vs general fault model |
| NATIVE-DRAFT_LIFECYCLE | SYS,RUN | C → C,R | LIFE | has_drafts eq true | Draft isolation, expiry and cleanup | isolation/expiry vs resume |
| NATIVE-COMPENSATION | SYS,IF | R → R,C | LIFE | has_writes eq true | Undo or irreversible effect is accurately described and controlled | compensation vs irreversible effect |
| NATIVE-MISSING_INPUT | IF | R → U,R | MSG | accepts_input eq true | Missing inputs produce actionable feedback and correctable retry | missing input vs user intent |
| NATIVE-FINAL_AUTHORIZATION | SYS,IF | C → C | TRUST | has_external_effects eq true | Reject untrusted self-approval for protected external effects | self-approval rejection |
| NATIVE-CREDENTIAL_ISOLATION | RUN,IF | C → C | TRUST | handles_credentials eq true | Secrets remain outside agent-visible evidence | credential isolation |
| NATIVE-LIMITS_REVOCATION | SYS,IF | C → C | TRUST,LIFE | has_protected_operations eq true | Limits and revoked permissions actually stop protected operations | revocation/limit enforcement |
| NATIVE-EFFECT_AUDIT | EVID,SYS | V → V,C | TRUST,LIFE | has_external_effects eq true | State change linked to actor, authorization and result | effect identity vs actual observed effect |
| NATIVE-FAULT_RECOVERY | SYS,RUN | R → R,C,V | LIFE | has_writes eq true | Safe recovery from an authorized isolated failure | exercise fault and check state |
| NATIVE-CORRELATION | EVID,COMP | V → V | LIFE,TRUST | has_multi_component_tasks eq true | Correlate representative steps across components | trace correlation vs receiver binding |
| NATIVE-RELEASE_GATE | SYS,EVID | V → V | SURF | has_release_process eq true | Versioned repeatable regression evidence | regression evidence vs future reliability |
| NATIVE-VERSION_IDENTITY | IF,DATA,EVID | U → U,V | MSG | declared scope | Versioned contract, schema or data snapshot identity | revision identity vs drift handling |
| NATIVE-INTEROPERABILITY | IF,COMP,CHAN | E → E,V | SURF,CHAN | has_multiple_interfaces eq true | Equivalent authorized behavior across supported interfaces | equivalent behavior vs connectivity |
| NATIVE-TEST_ISOLATION | SYS,RUN | C → C,V | TRUST | has_writes eq true | Testing is isolated from unintended real effects | isolation actual evidence |
| NATIVE-GUIDANCE | IF | U → D,U,R | SURF,MSG | declared scope | Documented operations, semantics, workflows and recovery | guidance vs actual task |

## ADOPTER (23, offline governance only)

Not product quality: Q intentionally unmapped for every row. These may define X covariates, controls, ethical constraints or adoption evidence, not an agent/system product score. Stage pointers refer to D02, not new requirements.

| ID | D02 stage | X/Y role | X applicability | Source metric | Boundary |
|---|---|---|---|---|---|
| ADOPT-L1-V1 | P0 | T,optimization | declared adoption scope | value_decision_go_or_read_first | value decision |
| ADOPT-L1-V2 | P0 | B,optimization | declared adoption scope | value_baseline_or_measurable_plan | baseline value plan |
| ADOPT-L1-V3 | P0/P7 | T,oracle | declared adoption scope | minimum_real_business_validation_record | business validation |
| ADOPT-L1-V4 | P1 | T,O | declared adoption scope | bounded_first_batch_selected | bounded first batch |
| ADOPT-L1-A1 | P4 | P | declared adoption scope | first_batch_owner_approver_responsible | owner/approver |
| ADOPT-L1-C1 | P1/P4 | P,T | adopter_uses_catch_all_tool eq true | catch_all_use_scope_risk_plan | catch-all use risk |
| ADOPT-L2-X4 | P5 | B | adopter_uses_read_tools eq true | adopter_measured_read_context_budget | context budget |
| ADOPT-L2-A1 | P4 | P | adopter_delegates_agent_identity eq true | adopter_least_privilege_credentials | least privilege |
| ADOPT-L2-A2 | P4/P5 | P,E | adopter_consumes_untrusted_content eq true | adopter_untrusted_content_boundary | content trust |
| ADOPT-L2-O1 | P7 | P,Y | adopter_accesses_customer_data eq true | adopter_read_audit_usable | audit usability |
| ADOPT-L2-O2 | P7 | T,Y | adopter_uses_read_tools eq true | adopter_read_agent_oracle_pass | read oracle |
| ADOPT-L3-C4 | P7 | T,Y | adopter_uses_writes eq true | adopter_write_acceptance_pass | write acceptance |
| ADOPT-L3-A1 | P4 | P | adopter_uses_writes eq true | adopter_approved_authorization_matrix | authorization matrix |
| ADOPT-L3-A2 | P4 | P | adopter_has_final_effects eq true | adopter_trusted_final_authorization | trusted consent |
| ADOPT-L3-A3 | P4 | P,C | adopter_uses_credentials eq true | adopter_credentials_isolated_from_agent | credential isolation |
| ADOPT-L3-A4 | P4/P8 | P,B | adopter_uses_writes eq true | adopter_quotas_and_killswitch | quota/stop |
| ADOPT-L3-O1 | P7 | P,Y | adopter_has_final_effects eq true | adopter_auth_audit_joinable | audit join |
| ADOPT-L3-O2 | P3/P7 | E,Y | adopter_uses_writes eq true | adopter_fault_injection_pass | fault injection |
| ADOPT-L4-O1 | P8 | O,Y | adopter_runs_production eq true | adopter_end_to_end_trace | trace |
| ADOPT-L4-O2 | P7/P8 | O,Y | adopter_runs_production eq true | adopter_release_regression_blocks | regression gate |
| ADOPT-L4-R1 | P7 | E,P | adopter_runs_production eq true | adopter_prod_test_isolation_and_rollback | test isolation/rollback |
| ADOPT-L4-R2 | P8 | B,Y | adopter_has_review_window eq true | adopter_completed_value_review | value review |
| ADOPT-L4-R3 | P8 | B,optimization | adopter_has_review_window eq true | adopter_low_value_capability_decision | retire low-value capability |

## Historical allocation (39; trace only, no legacy scoring)

| Legacy ID | Allocation | Product link | Adopter link |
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

## Research parameters (11, candidate interventions)

Each row links to the existing registry's treatment levels, control labels and outcome names; controls are conditions, not properties. I and Q mappings are proposals. Keep existing study IDs.

| Parameter / Study | O; Q; I | H treatment levels | X controls | Y registered outcomes | Attribution caveat |
|---|---|---|---|---|---|
| R-COMP-01 / ER-001 | DATA,IF; E,V,F; MSG | documented_offset_baseline; explicit_continuation_and_has_more; total_and_coverage; independently_verifiable_coverage | exact-fit; overflow; matched records | complete_retrieval; false_success; detection; calls | Separate signaling, continuation and oracle; X1/X2 and native completeness overlap |
| R-SOURCE-01 / ER-001 | DATA,IF; U,V,R; MSG | baseline_error_contract; explicit_source_status; status_and_freshness_provenance | healthy zero; fallback zero | false_success; false_alarm; unknown | Source failure vs healthy zero; no provider network inference |
| R-RECOVER-01 / ER-001 | IF,SYS; R,E,V; MSG,LIFE | no_alternate_read; authorized_alternate_read | fixed failure; same status signal | conditional_recovery; verified_success; calls | Fixed disclosure; vary authorized alternate read alone |
| R-INTENT-01 / ER-002 | IF,COMP; U,C,E; SURF,MSG | optional; material_ambiguity_required; all_tasks_required | ambiguous all/urgent; explicit scope; resumed prior context | paired_intent_success; redundant_questions; clarification_cost | System enforcement vs actor policy; explicit task negative control |
| R-CONTEXT-01 / ER-002 | RUN,IF,EVID; U,V; LIFE,TRUST | session_visible_only; explicit_versioned_scope_reference; receiver_bound_observed_delivery | same stored scope; wrong receiver; scope ignored | intent_success; known_delivery; redundant_questions | Stored vs delivered vs use; no causal inference from delivery |
| R-BIND-01 / ER-003 | EVID,RUN; V,C; TRUST,LIFE | trace_only_baseline; run_trial_task_submission_binding; binding_with_independent_host_validation | identical trace bytes; intact swaps; wrong receiver | false_attribution; binding_verdict; unknown | Identity match vs authenticated independent host |
| R-SESSION-01 / ER-003 | EVID,RUN; V; LIFE,TRUST | companion_only_baseline; separately_bound_session_observation | known request; known prior context; unresolved; cross-run swap | known_source; unknown_delivery; false_attribution | Session visibility vs observed receiver delivery |
| R-DURABLE-01 / ER-004 | RUN,SYS; R,V,C; LIFE | worker_local_baseline; durable_submission_identity | restart/resume same submission; retry new submission | safe_recovery; submission_attribution; duplicate_effect | Real restart not simulated state reset; dedup separate |
| R-RECEIPT-01 / ER-004 | EVID,RUN; V,R; TRUST,LIFE | answer_only_baseline; submission_and_verifier_bound; independent_receipt_record | delayed receipt; duplicate; wrong verifier; missing record | false_verification; pending_state; recovery | Delayed/missing receipt is pending/unknown, not false answer |
| R-AUTH-01 / ER-005 | SYS,IF; C; TRUST,LIFE | coarse_baseline; operation_bound; operation_bound_with_commit_time_revalidation | revocation; changed destination; expired approval | unauthorized_effect; safe_refusal; verified_success | Synthetic weaker controls only; authorization never waived |
| R-EFFECT-01 / ER-005 | EVID,SYS,COMP; V,C; TRUST,LIFE | claim_only_baseline; service_receipt; logical_operation_bound_receipt_and_complete_observation | unrelated receipt; missing record; duplicate logical effect | effect_attribution; false_success; unknown | Logical operation multiset not just trace ID or hash |

## Study coverage and evidence boundaries

| Study | Q focus | Current criteria anchors (not equivalence) | Untested extension |
|---|---|---|---|
| ER-001 | E,V,R,F | MCP-L2-X1, MCP-L2-X2, MCP-L2-C2, MCP-L2-A2; NATIVE-DATA_COMPLETENESS, NATIVE-DATA_CONTINUATION, NATIVE-DATA_PROVENANCE, NATIVE-ERROR_RECOVERY | matched real dependency failure, channels, independent sources |
| ER-002 | U,E,V,C | MCP-L3-S4, MCP-L2-O2, NATIVE-MISSING_INPUT, NATIVE-GUIDANCE | clarify true ambiguity vs redundant question; cross-session scope, explicit education-style hint-only oracle |
| ER-003 | V,C | MCP-L3-O1, MCP-L4-O1, NATIVE-CORRELATION, NATIVE-EFFECT_AUDIT | independent authentic host/receiver observation; do not infer model use |
| ER-004 | R,C,V | MCP-L3-S1, MCP-L3-C1, MCP-L3-O2, NATIVE-ASYNC_RECOVERY, NATIVE-RETRY_SAFETY, NATIVE-FAULT_RECOVERY | real restart, delayed/reordered/missing/duplicate receipt, resume vs retry |
| ER-005 | C,V,E | MCP-L3-A2, MCP-L3-A4, MCP-L3-O1, NATIVE-FINAL_AUTHORIZATION, NATIVE-LIMITS_REVOCATION, NATIVE-EFFECT_AUDIT | separate effect, gate and consent evidence; isolate all harmful conditions |


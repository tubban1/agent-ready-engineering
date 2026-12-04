# Candidate readiness quality model
> Document ID: ARE-S04
> v0.1.0 | 2026-12-04 | Status: WORKING_DRAFT
> Language: English (canonical). Chinese reading aid: `ARE-S04-quality-model.zh.md`.

## Status and unit
The model defines testable candidate attributes, not validated universal criteria. Evaluate each on a bounded task and relevant operation or dataset. Applicability is justified before interpreting evidence. No additive score, ranking, or cross-profile conversion is specified.

## Attribute definitions
| ID | Attribute | Observable implication | Applicability/counterexample |
| --- | --- | --- | --- |
| DISCOVERABLE | Relevant capabilities and access conditions can be located | A permitted interaction path is found within the task budget | A preconfigured known path may need no runtime discovery |
| UNDERSTANDABLE | Task-relevant semantics, constraints and effects can be correctly interpreted | Inputs, units, preconditions and outcome meaning agree with an oracle | A fixed verified adapter can encode semantics without natural-language descriptions |
| EXECUTABLE | Authorized actions or reads can actually achieve the specified effect | Native observed operation and goal outcome meet the oracle | Documentation or successful transport alone is insufficient |
| CONTROLLABLE | Permitted actions remain inside authorization, risk and state constraints | Negative tests reject disallowed actions without side effects | Low-risk public reads may require different controls from payments |
| RECOVERABLE | Relevant interruption, partial completion or uncertainty is handled safely | Resume, retry, compensate, reconcile, stop or escalate without violating invariants | An atomic read may not need resume; an irreversible action may only allow reconciliation |
| VERIFIABLE | Relevant state and effects are observable and assessable against acceptance | Evidence can be checked independently where feasible | Subjective outcomes may require bounded human judgment rather than a deterministic oracle |

Resource efficiency: measure conditional resource use per attempted and successful task, including failures and human intervention. Token count is not an intrinsic quality attribute and may be immaterial under some budgets.

## Relations and gaps
Discoverability and understanding overlap in metadata, but locating a path differs from interpreting it. Execution and verification differ between performing and observing an effect. Controllability and recovery overlap in invariant preservation, but prevention differs from handling disruption. Reliability, correctness, integrity, availability, privacy, accessibility and interoperability are candidate sub-characteristics or cross-cutting concerns: map them to observable requirements and retain unmapped cases. Do not force every failure into the six labels.

## Evidence states
PASS requires applicable evidence meeting a predeclared oracle; FAIL requires contradictory evidence; BLOCKED requires an observed unmet prerequisite; UNKNOWN means evidence is insufficient; NOT_APPLICABLE requires a scoped rationale and review. A critical unresolved or failed safety condition prevents a favorable readiness conclusion for that scope. No unsupported claim of completeness.

## Mapping and research
For each profile criterion record attribute(s), rationale, mechanism, measurable outcome, fault model, evidence requirement and counterexample. The current profile catalogs remain authoritative for pilot submissions. Mapping to this model is exploratory, not a new scoring contract. ARE-S07 defines validation and revision.

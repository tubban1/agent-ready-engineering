# Assumptions, failure conditions and future scenarios
> Document ID: ARE-S06
> v0.1.0 | 2026-12-04 | Status: WORKING_DRAFT
> Language: English (canonical). Chinese reading aid: `ARE-S06-assumptions-limitations.zh.md`.

## Conditional assumptions register
| ID | Assumption | If false | Consequence |
| --- | --- | --- | --- |
| H1 | Context/compute is scarce | Unlimited memory and negligible inference cost | Compression and progressive discovery lose intrinsic value |
| H2 | Agent interpretation is imperfect | Reliable interpretation of arbitrary interfaces | Descriptive schemas and agent-specific UX may be less useful |
| H3 | Network/state can fail or change | Atomic reliable single-state environment | Some retry/reconciliation mechanisms become inapplicable |
| H4 | Authority is separate from capability | No independent protected interests or external constraints | Delegation-specific controls may not apply to that task |
| H5 | Evidence is needed for accountability | Fully trusted oracle available by construction | Verification may be supplied by the oracle rather than extra logs |
| H6 | Software adaptation yields benefit | No incremental benefit relative to existing engineering | Narrow or retire the affected guideline |

## Extreme scenarios
Zero token cost and unbounded context do not by themselves eliminate latency, energy, quotas, data provenance, concurrent effects or legal authorization. Perfect GUI use can remove the preference for agent-only APIs; it does not imply a GUI cannot have ambiguous state or missing controls. A self-modifying agent might implement missing mechanisms, but doing so remains an authorized change requiring validation. An omniscient, perfectly authorized actor in a deterministic closed world can make several readiness checks vacuous: the task must explicitly meet those premises.

## Failure of the framework
ARE loses independent value if existing standards fully subsume its claims, or controlled tests show no practically important incremental benefit across intended domains. If digital system and agent cease to be distinct, redefine the unit of assessment or retire the framework. If autonomous external tasks disappear, the research domain disappears. The framework does not promise permanence.

## Review triggers
Reassess whenever model class, protocol, cost structure, laws, system boundary or observed failure taxonomy changes materially. Each guideline should carry applicability and an alternative mechanism; retire fixed efficiency thresholds without measurable justification. Record a negative result, replication or counterexample before changing a claim status.

# Long-lived engineering guidelines
> Document ID: ARE-S08
> v0.1.0 | 2026-12-04 | Status: WORKING_DRAFT
> Language: English (canonical). Chinese reading aid: `ARE-S08-engineering-guidelines.zh.md`.

## Applicability
Apply requirements at the risk-bearing boundary, regardless of client or transport. Select a mechanism using task evidence; do not mandate a particular implementation when an equivalent mechanism satisfies the same invariant. The current protocols are implementation profiles.

## Engineering requirements and acceptance
| ID | Requirement within declared scope | Candidate mechanisms | Acceptance evidence |
| --- | --- | --- | --- |
| G01 | Relevant capability and constraints are accessible | Catalog, UI, configuration, schema | Task discovers or is provided a valid path |
| G02 | Meaning and data fitness are demonstrable | Units, schema, provenance, freshness, examples | Oracle confirms correct interpretation |
| G03 | Authorized task effects are achievable | Bounded operations, domain service, workflow | Native goal verified, not just HTTP success |
| G04 | Prohibited effects are prevented | Policy enforcement, scoped credentials, least privilege, data minimization | Negative authorization and state tests |
| G05 | Task invariants survive relevant faults | Atomicity, deduplication, CAS, compensation, reconcile, stop | Fault injection with actual state/effect checks |
| G06 | Results and uncertainty are observable | Status, receipts, authoritative read-back, independent oracle | Result/evidence linkage and failure reporting |
| G07 | Resource constraints are respected when material | Budgets, limits, pagination, batching, summaries | Measured outcome/resource tradeoff |
| G08 | Changes and composition are controlled | Versioned contracts, regression and dependency tests | Reproducible matched evaluation |

## Profiles, not absolutes
A GUI with accessible semantics and safe operations may be a valid solution; an MCP endpoint can be unsafe. Idempotency keys, CAS and draft/commit are useful where duplicate or concurrent effects are possible; they are not required for every read or equivalent atomic mechanism. Provide cancellation only where meaningful; never promise rollback of irreversible effects. Use human approval where risk and authority require it; bounded preauthorization may be appropriate. Do not confuse discoverability with authorization.

## Adoption process
P0 value and alternatives; P1 scope and effect inventory; P2 domain contract; P3 lifecycle and failure handling; P4 authorization; P5 resources and data quality; P6 interface integration; P7 task evidence and release review; P8 measured value and revision. Read-only access can still expose sensitive data; apply authorization before exposure at any risk level. No automatic release by maturity number.

## Lifecycle
Measure and reevaluate as models, usage and costs change. Where improvements do not justify cost, retain the existing interface or use a non-agent solution. Link every accepted change to a real task, applicable requirement, baseline, evidence and rollback/stop plan.

# Domain registry and admission framework

> ARE-ECO-REG-01 | 0.2.0 | 2026-12-22 | PROPOSED / RESEARCH_ONLY / NOT_DEPLOYED
> Baseline ARE `92e8bda76b9e49f6833aea5046bc778a29e4e812`; AEnt `5e2b40e6579c8ef850efa75864584e5634f75611`. Follow-up to [#92](https://github.com/tubban1/agent-ready-engineering/issues/92) and the [seven-document audit](../ECOSYSTEM_ARCHITECTURE.md). English canonical planning, no changes to formal criteria or production.

## Taxonomy and IDs

Applications are multi-axis tags, not mutually exclusive branches or profile names. Organization/environment = where readiness applies; function = what work; industry = sector and risk constraints. One primary overlay owns the research question; secondary tags add context without duplicate findings. All slugs are full English lowercase hyphen-separated, stable ID `dom:<slug>`. No reserved slug becomes an active service without a gate. Engineering is a system, not an application domain; technology capability IDs are separate.

| ID suffix / slug | Axis | Candidate scope | Stage | Next evidence / owner role |
|---|---|---|---|---|
| enterprise | organization | strategy, organization, operations, workforce, knowledge; engineering reference | existing prototype D1 | AEnt owner + independent reviewer; authorized RFQ pilot and real model evidence |
| government | organization | public administration institutional procedures, public data, delegated actions | proposed D0 | authorized public-service workflow, risk owner |
| household | organization | home tasks, preferences, consent | proposed D0 | isolated household task fixture |
| community | organization | community coordination, identities and social consent | proposed D0 | synthetic roles, consent policy |
| city | organization/environment | municipal and spatial systems, digital boundary | proposed D0 | digital twin oracle, not physical safety |
| institutions | organization | nonprofit/public institution governance, not government duplicate | proposed D0 | distinct task case or merge |
| education | function | learning workflow, teaching materials, accessible interfaces | proposed D0 priority 2 | two synthetic tasks and educator review; no student records |
| science | function | reproducibility, hypotheses, experiment/data provenance | proposed D0 priority 2 | reproducible computation and counterexample; no fabricated discoveries |
| commerce | function | discovery, inquiry, transaction lifecycle, fulfillment | proposed D0 | safe synthetic basket/quote; intersects enterprise |
| collaboration | function | humans/agents working on shared goals | proposed D0 | independent task handoff; underlying communication is technology |
| culture | function | cultural information and heritage access | proposed D0 | source-grounded retrieval review |
| creative | function | editable artifacts, human acceptance, provenance | proposed D0 | independent geometry/artifact checks, human quality review |
| manufacturing | industry | RFQ, planning, traceability, quality control | proposed overlay under enterprise pilot | AEnt pilot conditional on written consent |
| healthcare | industry | authorized clinical workflow support, nonclinical fixtures first | deferred D0 | qualified oversight, clinical safety exclusion |
| finance | industry | reconciliation and controlled financial workflow | deferred D0 | synthetic ledger, no actual money |
| energy | industry | asset and resource systems | deferred D0 | simulator, no actuator |
| logistics | industry | shipment and inventory state | proposed D0 | event/readback oracle |
| tourism | industry | itinerary, source-grounded service information | proposed D0 | provenance and consent |
| agriculture | industry | data/monitoring and decisions | deferred D0 | simulator and domain review |
| construction | industry | geometry, BIM, quantity and workflow | proposed D0 | independent artifact and professional signoff |

Society is an umbrella research question across community/collaboration; Living across household/city, not duplicate independent domains. Industry is an axis, not a domain called industry; institution subclasses may be merged when evidence duplicates. Manufacturing is not an exception to a uniform framework. The initial priority is enterprise and experimental education/science only after core research gates. No other domain is described as existing.

## Common domain dossier (apply to AEnt and all future)
Each domain entry references its own versioned **Foundations / Research / Implementation Framework / Assessment / Benchmark / Implementation Tasks / Case Studies / Solutions and commercial services**; inventory current content, reuse shared engineering profile and evidence templates. Required keys: id, primary/secondary axes, problem and exclusions, scope/owners, existing references, task bank and oracle, authority and risk, evaluation version and limitations, evidence access class, review and conflicts, commercialization separation, lifecycle, actual and candidate URL, release status. Domain-specific metrics require distinct definition and independent validation; never score a shared readiness aggregate.

| Existing AEnt content | Dossier mapping / action |
|---|---|
| Framework v0.1 and 35 five-domain docs | Foundations, research, specification drafts, implementation framework, assessment, benchmark, cases, product; cross-link rather than duplicate |
| 20 candidate entries and synthetic RFQ suite | Domain pilot candidates, not ARE criteria; evidence remains scoped and noncertifiable |
| Six dimensions incl Engineering | Strategy, Organization, Operations, Workforce, Knowledge owned by AEnt; Engineering references ARE |
| Independent governance ADR and workbench | implementation and solutions; private tenant and review obligations; follow same D0–D5 gates |
| AEnt live MCP public/synthetic/OAuth | service status separate from scientific maturity, onboarding gated |

D0 proposal; D1 fixture; D2 native evidence; D3 real agent comparison; D4 independent replication; D5 governance decision. Use existing overlay framework definitions. No maturity uplift based on DNS, tool count, passing CI or purchase. D0 admits scope, D1 two task families + oracle and negative tests, D2 permission and actual native trace, D3 controls and independent reviewer, D4 independent replication, D5 governance review. If evidence or independent demand absent, remain D0/D1 or consolidate/retire; separate app repository only after ownership, access or release independence requires it.

## Cross-dimensional example
Manufacturing RFQ: primary enterprise:operations, secondary manufacturing and commerce, object integrated workflow/data/interface, tech authorization/data/verification, profile selected current ARE only for technical task. Separate commercial process oracle, buyer consent, quote draft no external send. One scoped task/evidence bundle; separate scientific claims; no customer/employee scoring. Domain owners can submit counterexamples without adopting World2 or OWL.

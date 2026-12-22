# ARE Ecosystem Architecture

> ARE-ECO-01 | v0.1.0 | 2026-12-22 | WORKING_DRAFT / RESEARCH_ONLY / NON-NORMATIVE
> Audit baseline: [ARE main cde619d8c763](https://github.com/tubban1/agent-ready-engineering/tree/cde619d8c763924cb7eb56ed535ccb6833281c27). English canonical planning document; no profile, score, certification or release changes.

## Decision and architecture

Retain the four-layer architecture of [ARE-D01](../../../adoption/ARE-D01-strategic-architecture.md) and the P0–P8 workflow of [D02](../../../adoption/ARE-D02-developer-guide.md). The ecosystem is a federation of research methods, reference implementations and independent delivery, not a new super-standard.

```mermaid
flowchart TD
 F["ARE foundations S01–S10"] --> D["Developer Framework P0–P8"]
 F --> A["Assessment: MCP / Native / Adopter"]
 F --> B["Benchmark: mechanism experiments"]
 D --> E["Evidence and independent review"]
 A --> E
 B --> E
 E --> F
 D --> P["Candidate domain overlays"]
 P --> R["Reference implementations and consenting external pilots"]
 R --> E
```

| Layer / owner | Owns | Does not own |
|---|---|---|
| ARE research maintainers | S01–S10, claims ledger, falsification, definitions | Enterprise policies, agent intelligence, universal certification |
| ARE developer / assessment maintainers | D01/D02, A01/A03, templates, conformance, profiles and existing service | Business decisions or permission to execute |
| Benchmark maintainers + independent reviewers | Preregistered comparisons, oracle, negative results, evidence review | Automatic product grades or sales |
| AEnt (separate repository) | Strategy, Organization, Operations, Workforce, Knowledge; Engineering references ARE | ARE rules, assessment authority, client data publication |
| World2 application / infrastructure owners | Interaction, domain workflows, agent-facing services, application state | Scientific adjudication |
| OWL LAB owners | Execution host, durable task lifecycle, provider actions, authority boundary | Agent cognitive performance or ARE scoring |
| External projects | Independent replication and counterexamples | Required adoption of our products |

AEnt, World2 and OWL are possible subjects and collaborators, not authorities. ARE can run without them. Dependency arrows for implementation are **consumer → pinned ARE interfaces**; no ARE runtime/build dependency on any of these. The evidence arrow is submission for review, not trust delegation. Keep the canonical service https://are.world2.co/mcp and AEnt https://aent.world2.co/mcp separate. Do not add domain endpoints or new repositories until the demand gate in ECO-07.

## Interfaces and ownership
Use the existing research-run template, P0–P8 artifacts and shared evidence candidate. Each cross-system evidence bundle carries target revision, profile/version or research-only ID, scoped task and agent/host, authorization reference (not secret), starting state, permitted effects, correlated native observation and independent oracle, disposition, consent, reviewer/conflicts, artifact hash and access class. A hash is not an attestation. A product can import a reference to a reviewed ARE finding only as scoped/versioned evidence (never a translated score). Revoke access and respect retention; append corrections, never edit historical evidence. No shared production tokens, database coupling or public publication by default.

## Reference inspection (documentary observations, not execution)
Public references are identified by observed Git blob SHA (not a release/deployment attestation). Private sources were inspected for scope only; their contents, identifiers and details are excluded from this public audit.

| Project | Observed public file / blob | Reuse candidate | Limit |
|---|---|---|---|
| AEnt | [ADR-001](https://github.com/tubban1/agent-ready-enterprise/blob/main/architecture/ADR-001-repository-boundary.md), `10f34a3a85ae56d04e8579aa8f84f35d8304625e`; [results](https://github.com/tubban1/agent-ready-enterprise/blob/main/results/README.md), `f8e36563a230f7a3cf356e525bd5b5c89b5579c0` | Authorized RFQ, roles, data trust, candidate evidence | 38 planned, 37 scripted pass, 1 blocked; no enterprise validation. Real trial evidence and authorization must be checked separately. |
| OWL Runtime | [README](https://github.com/tubban1/owl-runtime/blob/main/README.md), `925a9b6faa327eae066b79cff3c00714d6208d8e`; [architecture](https://github.com/tubban1/owl-runtime/blob/main/docs/architecture/overview.md), `6086b4f129c984525db86a0086871dfcdb7b8510` | Durable tasks, recovery, primitives, provider verification | Documented design, not independent runtime validation. |
| OWL Desktop | README blob `d99703b961c7b1dda5d65c3df9851382bd0f948e` | Host/UI adapter, boundary of approval | Runtime remains authority; no duplicated semantics. |
| World2 public simulation | [README](https://github.com/tubban1/world2/blob/main/README.md), `1b317fb545974e5f0369655b933b9226e4418ed0` | Synthetic state, decisions, event traces | The public simulation is not evidence about the production World2 infrastructure or cross-host wake. |
| World2 Event Design | [README](https://github.com/tubban1/world2-event-design/blob/main/README.md), `e9207287eb3ab4f22f875f76e3cd9cbcb55cedf0` | Layout → quote → saved revision → artifact oracle | Demo shared anonymous storage is unsuitable for confidential data; physical quality requires human acceptance. |

External implementations need independent review, permission, and separately pinned reproducible versions before execution. Internal ownership is a conflict to declare, not disqualification from exploratory testing.

## Reading order
1. [Scope](RESEARCH_SCOPE.md), [taxonomy](RESEARCH_TAXONOMY.md)
2. [Coverage matrix](COVERAGE_MATRIX.md), [profile framework](DOMAIN_PROFILE_FRAMEWORK.md)
3. [Experiment roadmap](EXPERIMENT_ROADMAP.md), [ecosystem roadmap](ECOSYSTEM_ROADMAP.md)

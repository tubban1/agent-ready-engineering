# ADR-002 — Logical ecosystem vs physical repositories

Status: **PROPOSED**, 2026-12-23. Supplements, does not supersede [ADR-001](../ADR-001-UNIFIED-ECOSYSTEM.md).

## Decision proposal

Agent-Ready is the umbrella; Research, Engineering, Technology, Applications are four public systems, not necessarily four deployment units. Five logical ownership buckets map to a potential five-repository topology:

| Candidate repository | Responsibility | Gate |
|---|---|---|
| agent-ready | Portal, governance, registry, cross-system ADRs | independent release and owner; portal validated |
| agent-ready-research | cross-domain methods, experiment registry, evidence policies | independent scientific governance; pinned evidence/harness portability verified |
| agent-ready-engineering (existing) | normative specification, developer framework, assessment, benchmark, engineering tools and evidence | preserve formal authority and current endpoint |
| agent-ready-technology | reusable interfaces, adapters, routing and test harnesses | at least two independently demonstrated consumers, stable interface and isolation |
| agent-ready-applications | domain registry, shared profiles and cross-domain pilots; optional actual application modules | second real domain and shared release/ownership demonstrated; provider boundaries stable |

Today, keep the two existing repositories. AEnt is a domain-specific service with independent API/runtime, OAuth resource, database, CI and release. A rename to agent-ready-applications before a second operational domain would misrepresent its scope and couple unrelated deployments. Prefer keeping AEnt as a leaf service under Applications and creating a thin application catalog only when justified. If an approved decision instead evolves the existing AEnt repo into the applications umbrella, preserve its Git history, place enterprise code within an explicit enterprise module after testing build roots, and retain distinct tenant/data/auth/deploy boundaries. Do not require shared runtime or shared database. A sixth physical repo is acceptable if service isolation requires it; five is not a quota.

## Invariants

Research cannot be subordinated to a paid implementation outcome; assessment criteria change only through their established process. Commercial delivery and independent scientific review are separate roles; disclose conflicts, retain negatives and missing evidence, never promote controls or synthetic runs to live evidence. Shared schemas are versioned with pinned exports; applications consume approved ARE releases read-only. World2 and OWL LAB are external reference implementations, not automatic submodules or core runtime dependencies. No private enterprise data in public Git.

Use the umbrella name Agent-Ready; keep ARE and AEnt as existing component/product identifiers. Canonical public sites are the custom domains, never hosting-provider URLs. Candidate portal navigation: /research, /engineering, /technology, /domains; Applications is the navigation label for registered domains. Existing candidate /domains/enterprise/mcp is a sandbox route, not a production alias. Preserve the independently named OAuth resource until explicit approval, even if public navigation redirects later.

## Alternatives

Immediate five-repo split: rejected for now (unnecessary CI, release, provenance and dependency churn). Rename AEnt now: rejected for now (service identity and external consumers). Monorepo all components: rejected (science/commercial authorization boundary, release and evidence isolation). Logical registry plus gated extraction: recommended. Reassess after real Education/Science evidence and ownership are available.

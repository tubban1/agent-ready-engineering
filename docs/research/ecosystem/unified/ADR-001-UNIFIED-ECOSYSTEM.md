# Agent-Ready ecosystem: four systems, one public architecture

> ARE-ECO-ADR-001 | 0.2.0 | 2026-12-22 | PROPOSED / RESEARCH_ONLY / NOT_DEPLOYED
> Baseline ARE `92e8bda76b9e49f6833aea5046bc778a29e4e812`; AEnt `5e2b40e6579c8ef850efa75864584e5634f75611`. Follow-up to [#92](https://github.com/tubban1/agent-ready-engineering/issues/92) and the [seven-document audit](../ECOSYSTEM_ARCHITECTURE.md). English canonical planning, no changes to formal criteria or production.

## Decision proposal

Use **Agent-Ready** as the umbrella brand, with `agentready.world2.co` as candidate public namespace. ARE is the independent engineering discipline, not the parent organization of every domain. AEnt is the first application domain and is subject to exactly the same domain admission, naming, document, evidence, and release conditions as every future domain. Historical names ARE and AEnt remain valid project identifiers. AECO is retired as a proposed separate brand, not as a historical issue reference.

| System | Owns | Does not own | Existing authority |
|---|---|---|---|
| Research | shared method, falsifiable claims, cross-domain hypotheses, peer review, evidence exchange | certification, commercial decisions, all scientific domains | ARE-S01–S10 for engineering only; domain-specific research stays with respective owners |
| Engineering | software/interface/data quality, developer guidance, product assessment, technical benchmark, conformance | organization-wide maturity, worker performance, medical/legal/physical certification | ARE as-is; D01 four layers and D02 P0–P8 |
| Technology | reusable mechanisms, reference implementations, mechanism research | universal quality score or monopoly of any vendor | Technology matrix, S08, existing systems; not twelve new standards |
| Applications | scoped organizational context, function, industry; domain policies, tasks, implementation and domain outcomes | changes to ARE criteria, forced technology choices | independent AEnt and future admitted domains |

```mermaid
flowchart TD
 R[Research and shared evidence methods] <--> E[Engineering: ARE]
 R <--> A[Applications: domain-specific research]
 E --> T[Technology mechanisms and references]
 T --> A
 A --> V[Independent evidence review]
 T --> V
 V --> R
 V --> E
```

Research is a cross-cutting function, not a replacement for ARE Research. The umbrella does not own or approve scientific claims solely because they appear on its portal. Existing E01–E08 roadmap, S07, S10, profile assignment and invariants remain authoritative; replace no catalog. References are version-pinned and one-way: consumer depends on published interface, ARE has no runtime dependency on AEnt, World2 or OWL. Domain results never convert to technical scores. Treat adoption context, industry, function, engineering object, property, mechanism, condition and outcome as distinct dimensions.

## Domain uniformity and repository policy
Use [domain registry](DOMAIN_REGISTRY.md) and the existing [profile framework](../DOMAIN_PROFILE_FRAMEWORK.md). Every domain has an ID, slug, ownership, research question, boundary, task bank/oracle, evidence maturity, admission gate, decision and service status. Existing AEnt five subject domains plus Engineering reference map to this template without copying criteria or changing scientific status. All future domains follow it; a new name is not a repository, deployment or MCP. Retain two existing repositories. A portal-only repository may be created after routing/security design review and demonstrable need; no code repos for unadmitted domains. No monorepo migration. Each independent release uses its own CI, data access, credential, risk owner and reviewer.

## Uniform access, distinct trust
Use one public information architecture (Research, Engineering, Technology, Applications). Canonical candidate service paths are explicit in the service registry. Independent origins remain behind the routing boundary, not new public brand identities. A shared browser origin is a shared security principal: path and cookie Path are not sufficient isolation against same-origin script access. Privileged browser consoles must use consistently named isolated origins for every domain or remain on existing origins until reviewed. Prefer portal-only links before gateway cutover. MCP authorization is resource-specific, not host-wide. Gate private access before service exposure; separate issuer/audience and membership, no cross-service token forwarding, no shared database credentials. Data is not consolidated.

## Alternatives
A: umbrella portal links to existing services (lowest risk; initial phase). B: shared public host with explicit path routing plus independent service authorization and isolated privileged browser origins (target conditional on gate). C: all apps in one monolith or same-origin privileged dashboards (reject: violates autonomy/isolation). D: service subdomains on a consistent pattern for all if exact MCP path routing / client interoperability cannot be demonstrated (fallback, not special treatment of Enterprise).

## Governance and funding
Research maintainers own methods and evidence disposition; domain maintainers own domain findings; service operators own release/safety; paid implementation provider never approves own result. Maintain conflict declarations, independent review/appeal, versioned corrections and retention. Public methods and synthetic fixtures; private customer data and model transcripts; release-approved aggregated findings only. Commercial services independently contracted: technical integration, domain diagnostics and delivery, training, ongoing regression; no paid PASS, no unsupported certificate, no implementation vendor exclusivity. Licenses and attribution are repository-specific. Portal only indexes reviewed public material. Review the architecture decision through issue #92; no production DNS, OAuth, plugin, DB or assessment change is approved by this document.

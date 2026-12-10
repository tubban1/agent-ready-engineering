# ADR-001 — World2 as the Unified Agent Service Platform
> v1.2 | 2026-12-10 | English canonical

**Status:** Accepted architecture decision; current public ARE identity is the canonical domain. Dated observations are historical, not a current health assertion.
**Chinese reading aid:** [ADR-001](ADR-001-world2-are-publishing.zh.md).

World2 is the management control plane for independently executed first-party agent services, not merely a link directory. Its responsibilities include service identity, registration, publishing, canonical domains, version inventory, routing configuration, health, audit references, access policy and lifecycle governance. The underlying hosting infrastructure is an implementation detail; users and agents use the canonical service identity.

| Service | Canonical service identity |
| --- | --- |
| World2 | https://world2.co/mcp |
| ARE | https://are.world2.co/mcp |
| Interior | https://interior.world2.co/mcp |
| Future services | Per-service registration; no availability claim before verification |

ARE's public entry is https://are.world2.co/. The evaluation workspace is https://are.world2.co/evaluations/. Manual and local assessments follow the [current scope](ARE-ASSESSMENT-SCOPE-v1.md); only automatic internal batch intake requires verified public discovery. The old domain is not a supported assessment endpoint.

## Isolation and publication
World2 owns the registry and management plane; each service owns business state, authorization, consent, scopes, resource limits, idempotency, audit and error semantics. Registration does not imply execution proxying, operational attestation or permission inheritance. ARE's affiliation with World2 must be transparent; self-evaluation is not independent third-party certification.

## Release and operational acceptance
Use the current [release verification contract](ARE-CI-CD-v1.md). Verify the canonical site's content and actual MCP protocol calls, authorization boundaries, read paths, streaming behavior and published case links at the intended revision. Record actual measurements, failed gates and rollback decisions in restricted operational records. A management-plane descriptor or a successful homepage alone does not prove execution reliability.

Public pages, user guidance, knowledge documents and service errors use ARE / World2 identities, not deployment-provider names or preview URLs. This does not alter historical evidence or the underlying infrastructure.

Historical domain migration evidence remains dated and must not be interpreted as present-day compatibility or support. See [operational index](README.md) and [evaluation lifecycle](ARE-EVALUATION-PUBLICATION-SOP-v2.md).

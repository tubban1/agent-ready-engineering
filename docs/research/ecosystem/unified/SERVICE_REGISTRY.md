# Service registry and uniform namespace

> ARE-ECO-REG-03 | 0.2.0 | 2026-12-22 | PROPOSED / RESEARCH_ONLY / NOT_DEPLOYED
> Baseline ARE `92e8bda76b9e49f6833aea5046bc778a29e4e812`; AEnt `5e2b40e6579c8ef850efa75864584e5634f75611`. Follow-up to [#92](https://github.com/tubban1/agent-ready-engineering/issues/92), no production changes.

## Observed current state (2026-12-22)
Read-only GitHub, Windows OWL CLI, Cloudflare, Vercel and Neon connector inspection. No credentials, project IDs, database endpoints, issuer URLs or private row-level metadata included. Provider-generated deployment hostnames are operational internals, never repository website/homepage or public canonical URLs.

| Service | Public current website | Current canonical MCP | Deployment/data | Verified facts / limits |
|---|---|---|---|---|
| engineering / ARE | https://are.world2.co | https://are.world2.co/mcp | independent Vercel and independent Neon EU-central | custom hostname verified in deployment; DNS-only CNAME; existing alternate historical host in Vercel; root and selected paths redirect to canonical. Public HTTP initialize/tools/list returned 200; output parser did not adjudicate ARE response semantics. Auth uses private scoped task tokens and external provider handoffs, not AEnt OAuth. |
| domains/enterprise / AEnt | https://aent.world2.co | https://aent.world2.co/mcp | independent Vercel and independent Neon EU-central incl Auth | custom domain verified, DNS-only CNAME; HTTP initialize 200, server reported 0.1.2; list 200 with 20 declarations; no-token list_projects 401 with challenge; alien Origin 403; former /enterprise/mcp and /api/mcp 404. OAuth metadata at /.well-known/oauth-protected-resource/mcp returns 200 and resource exactly current URL. Source declares signature/issuer/exact audience, role & consent guard; onboarding gated; no end-to-end interactive verification. |
| umbrella | not deployed | none | none required | DNS zone world2.co active, 34 returned records in one page; no exact or wildcard matching proposed agentready.world2.co or prior aeco.world2.co in response. Vercel agent-ready search returned two existing projects only. Candidate availability is not registration, TLS or route authorization. |
| World2, OWL LAB, references | own service identities | own declared contracts | independent | reference implementations, no production routing changes or mandatory adoption. |

Neon read-only schema inventory observed separate ARE evaluation/research tables and separate AEnt tenant/trial/auth schema. Aggregate counts were checked privately, not published or interpreted as reviewed findings. No cross-service grants or identical credential verification performed. No raw client logs read. No new database or auth provider. Existing seven-document baseline is source; #92 controls next tasks.

## Destination registry (candidate, no live URL claim)
Origin: https://agentready.world2.co. All public website paths are consistent and named in full. No short aliases or catch-all MCP.

| Service ID | Candidate Web path | Candidate MCP resource | Mode |
|---|---|---|---|
| portal | / | none | static portal |
| research | /research | none | public index, links to claims/experiments |
| engineering | /engineering | /engineering/mcp | ARE independent origin |
| technology | /technology | none | public catalog |
| dom:enterprise | /domains/enterprise | /domains/enterprise/mcp | AEnt independent origin |
| dom:education | /domains/education | not allocated | draft domain only |
| dom:science | /domains/science | not allocated | draft domain only |
| other registered domains | /domains/{slug} | not allocated | only after reviewed public content |
| ecosystem | /ecosystem | none | public contributors/partners |

Uniform future rules: website `/domains/<full-slug>`, service MCP `/domains/<full-slug>/mcp` only on launch; engineering is a system, not a domain, so `/engineering/mcp`. Domain subareas e.g. enterprise/strategy are docs, not endpoints. API routes under corresponding base with explicit allowlist. No `/mcp` global multiplexor, no tool name collisions or generic execution router. For private browser workspace where same-origin isolation is unacceptable, consistent origin pattern `<service-slug>.agentready.world2.co` for all services (e.g. engineering and enterprise), only after security test; no service-specific naming exemption. If host path MCP cannot safely pass client gates, the same consistent subdomain pattern may be used for MCP instead; decision must apply uniformly, not add two canonical endpoints.

## Exact OAuth metadata mapping 
Per [RFC9728](https://www.rfc-editor.org/rfc/rfc9728.html) path-based protected resource discovery, `/domains/enterprise/mcp` corresponds to `/.well-known/oauth-protected-resource/domains/enterprise/mcp` **on the public host**, not under the enterprise prefix. Its resource value must equal the full canonical resource URL. ARE currently has no protected-resource metadata at /mcp (404); only add if supported and needed, never invent OAuth for existing task tokens. For AEnt, old resource, challenge and origin are hard-coded in `api/oauth_metadata.py`, `api/mcp.py` and `runtime/workbench/enterprise.py`; migration requires coordinated backend release, new resource registration and supported issuer flow. Do not rewrite the public metadata alone. Check [MCP authorization](https://modelcontextprotocol.io/specification/2025-11-25/basic/authorization), RFC8707/9728, issuer capabilities, client registration, PKCE, audience and scopes; do not use a generic issuer token or an old token for a new resource. Preserve distinct grant types (public, scoped synthetic/assessment, enterprise OAuth). No fallback from failed OAuth to trial token. 

## Origin and routing options
Vercel supports external rewrites and microfrontends ([routing docs](https://vercel.com/docs/routing/rewrites)), Cloudflare edge router is another option ([Workers routes](https://developers.cloudflare.com/workers/configuration/routing/routes/)). DNS resolves hosts, not paths. Start static portal; compare Vercel rewrite/microfrontend and minimal allowlisted Cloudflare Worker in isolated environment. Select based on measured streaming, header, isolation, timeout, caching and rollback; not assumed production compatible. No need for a model API or new DB for portal. Public route policy candidate is a non-production executable fixture; not a proxy or proof of deployed isolation.

GitHub repository homepage readback: ARE `https://are.world2.co`, AEnt `https://aent.world2.co`; both correctly use current actual public domains. No homepage changes in this increment. Plugin registrations/callback lists and currently installed client configuration were not available in this audit; M4 requires a separately authorized inventory and test (no assumptions from Git or service probes).

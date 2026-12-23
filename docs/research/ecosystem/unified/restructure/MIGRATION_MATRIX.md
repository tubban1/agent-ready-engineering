# Migration matrix — pinned baseline

| Source | Snapshot | Tracked paths |
|---|---|---:|
| ARE | `3d1c2981cbdf769a1916f18169da3f48382e1f43` | 543 |
| AEnt | `5e2b40e6579c8ef850efa75864584e5634f75611` | 158 |

All 701 paths are assigned exactly once in manifest.json. Counts: engineering=430; engineering_research=79; ecosystem=14; domain_pilots=4; portal=11; technology=5; enterprise=158. Each entry resolves to the named candidate repository and path rule under its bucket. HOLD_CANDIDATE is planning only; all current files remain in place. Shared governance and experiments retain source URLs and commit provenance.

| Area | Verified baseline / dependency | Action now | Conditions for later migration |
|---|---|---|---|
| Engineering | ARE public site, functions, MCP, API, assessment data, migrations, normative documents and CI | keep original ownership and paths | no extraction of formal criteria; tests and pinned release identity mandatory |
| Research | ARE benchmark/evidence and E00 utilities; evidence and harness coupled; prior execution receipt contains actual, blocked, delivery-only and synthetic outcomes | keep; catalog immutable source SHA; distinguish independent review status | export manifest, oracle, hashes and review workflow; reproducibility and custodian sign-off |
| Governance | seven ecosystem audit documents, unified ADR, registries and Issue #92 | add navigation and proposed topology | umbrella owner, history and inbound link preservation |
| Portal | candidate portal-preview independently deployed; canonical agentready.world2.co not configured in DNS audit | keep preview; no DNS edits | verify source SHA, TLS, link checks, production approval |
| Technology | sandbox gateway, route policy and verification tools under ARE | retain tests and scope | portable package with two actual consumers; negative audience/tenant tests |
| Education/Science | shared domain-pilots tasks and runners | keep shared experimental provenance | separate domain owners, datasets and evidence; no synthetic-to-real claim |
| Enterprise | AEnt docs, public product, api, runtime, web, results, lock & migration provenance | keep independent service; reciprocal boundary review | actual second domain, approved rename decision, release-root/dependency test |
| References | World2 and OWL LAB reference implementations; external runtime contracts | no code import by implication | versioned interfaces and independent validation |
| Database | separate ARE evaluation and AEnt application/auth projects verified by read-only schema inspection | no DB writes or consolidation | backup/restore drill, independent access, explicit data owner approval |
| Deployment | ARE, AEnt and portal-preview separate project metadata; latest states READY; production ARE/AEnt deployment metadata matches their respective pinned main SHA | retain all bindings | verify portal provenance and rollback on exact artifact; no provider URL in public metadata |
| DNS | world2.co active; are and aent custom records; no agentready candidate record at audit | retain | owner approval, verified TLS/DNS, no unapproved switch |
| OAuth | AEnt api/mcp.py, api/oauth_metadata.py, runtime/workbench/enterprise.py, web/auth.js tie resource/origin to https://aent.world2.co/mcp | do not substitute or alias | test audience, issuer, redirect URI, PKCE, token rejection, tenant isolation and real client re-consent; rollback |
| External references | tracked-repo exact string search (excluding archive): ARE 1 AEnt repo-name match, 39 ARE name matches, 77 ARE host matches, 6 AEnt host matches; AEnt 5 own repo-name, 6 ARE repo-name, 10 own host | preserve stable URLs; no bulk replacement | inventory external client registrations, manifests, publications, bookmarks and indexed references; unknowns block breaking migration |

## Approval and acceptance gates

1. **P0** Freeze source SHAs, validate path inventory, preserve all evidence (including failures) and verify public case safety. No formal assessment changes. Independent scientific adjudication is not implied by technical CI.
2. **P0** For all proposed extracts, build and test from candidate root without cross-repo relative imports; compare baseline tests; record artifact hashes, immutable commit links and rollback commands. Reject if evidence or oracle is lost.
3. **P1** Owner approves separate repo/rename plan only after exact external reference and client inventory, GitHub integrations/webhooks/packages/CI/secrets ownership and authorization audit. Rename via GitHub, never reinitialize history; clone/fetch and update remotes; verify branch protection and repo homepage uses canonical custom domain. Rollback rename and remotes if necessary. No action without approval.
4. **P1** Domain/route migration is separate approval: verify canonical DNS/TLS, reverse proxy, metadata and audience, redirect URI, scope/token isolation, real clients (at least two), no stale callbacks; test rollback with prior artifact and records. Use dedicated domain resource until approved. Do not silently retain removed enterprise route or change client contract.
5. **P2** Only admit new production domain after real authorized pilot, data boundary, implementation owner, evidence quality, support and commercial model. Publish methods and redacted evidence only.

Audit limits: Git tracked-path coverage is complete for the two pinned trees, not a full semantic proof of every code path. No private rows or credentials exported. Third-party client inventory and portal deployed source SHA binding require additional verification. Current production change approvals remain outstanding.

## Follow-up checks — same audit date

- HTTPS GET to the two canonical homepages: HTTP 200 each. AEnt retired /enterprise/mcp: HTTP 404. Candidate agentready.world2.co did not resolve to an HTTP response from Windows; DNS audit showed no configured record. These are reachability checks, not full MCP execution tests.
- The path-specific AEnt protected-resource metadata returned resource https://aent.world2.co/mcp and an authorization server with openid scope. Root metadata returned 404 on both sites; ARE path-specific metadata was unavailable at the probed URL. This does not establish ARE's authorization contract; inventory it separately before migration. No access token, tenant row or issuer credential was recorded here.
- Hosting deployment metadata confirmed ARE and AEnt production Git commit SHA equals the pinned main SHA above. Portal preview source SHA was not exposed; do not equate READY with reproducible provenance.
- GitHub metadata showed zero forks for both repositories at audit time. A broad indexed search produced lexical false positives for the repository name; not proof of actual third-party dependents or their absence. Client registrations and mentions outside searchable source remain unknown.

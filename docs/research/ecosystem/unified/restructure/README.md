# Agent-Ready global architecture audit — 2026-12-23

**Status: research/governance proposal, not an accepted migration decision.** Scope: pinned ARE and AEnt main trees, unified ADR and Issue #92, tracked files, reference dependencies, public deployment/DB boundaries. The prior seven ecosystem audit documents and execution receipt remain canonical for their respective historical scope.

- [ADR-002: repository topology](ADR-002-REPOSITORY-TOPOLOGY.md)
- [Migration matrix and release gates](MIGRATION_MATRIX.md)
- [Exact tracked-path manifest](manifest.json) (701 paths, snapshot only)
- [Validator](verify_manifest.py) — run from a checkout with both pinned commits fetched: `python docs/research/ecosystem/unified/restructure/verify_manifest.py .`.

No originals relocated. No production alias, OAuth audience, repository name, assessment criterion, database or evidence rewritten. The inventory covers tracked paths, not untracked private artifacts, external clones or every third-party client. Independent scientific review remains a separate obligation.

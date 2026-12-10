# CI/CD release verification
> v1.0.0 | 2026-12-05 | English canonical

## Contract
GitHub Actions and the production service build execute the same fail-closed script, `scripts/are-ci.sh`, with dependencies installed from the MCP lockfile using npm ci without lifecycle scripts. The shared gate includes specification, publication, history, catalog, evidence, intake, typecheck, build and MCP regression checks. Any nonzero exit blocks a successful build. The publication gate is checked again after tests. Tests run with a restricted environment, without application credentials or production write access. GitHub pins the checkout and Node setup actions by commit SHA; the test runtime uses the project's Node 26 major version. Python 3 is required in both Linux build environments.

The existing main protection requires the GitHub Actions job `public-case-safety`, requires an up-to-date branch and applies to administrators. Preserve the check name. The hosting platform may build a preview before GitHub finishes; a preview is not production authorization. A successful production Git build itself must pass the full shared gate. Never force-promote failed builds. Provider administrator changes can still alter these controls; this is not a tamper-proof attestation or an independent scientific review.

## Production read-back
After the production alias resolves to the intended Git commit, run `node scripts/are-production-smoke.mjs <verified-40-character-commit>` from that exact checkout. This is a read-only test of the canonical site and MCP endpoint: metadata, both protocol eras, tool catalog, scope, bilingual specification documents, retired IDs, every profile criterion page, local/manual admission and rejected untrusted Origin. It compares MCP response commit metadata with the expected SHA. No assessment tokens, task submissions, third-party effects or publication actions are used. A pass is scoped to those public read paths, not proof that private intake or all third-party assessments work in production.

If a gate fails, inspect its logs, fix the source, run the gate again and verify the new commit. For a live regression, use the authorized rollback process to a known-good production deployment; do not weaken the gate.

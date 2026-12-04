# Specification governance, claims and archival policy
> Document ID: ARE-S10
> v0.1.0 | 2026-12-04 | Status: WORKING_DRAFT
> Language: English (canonical). Chinese reading aid: `ARE-S10-specification-governance.zh.md`.

## Authority and language
English is the sole canonical specification language; Chinese sidecars are informative reading aids, with explicit tracked English version. IDs and machine values are stable and untranslated. Use SHALL/SHOULD/MAY only within a declared requirement scope. Every document has an immutable ID, semantic version, date and status. Drafts do not override active evidence profiles. No publication of confidential artifacts.

## Hierarchy
Foundations define conditional propositions; the candidate quality model defines constructs; assessment documents define methodology; engineering guidance recommends mechanisms; technical profiles contain version-pinned executable criteria; governance manages change. Existing profile contracts remain independent of speculative research. The public service must distinguish active pilot profiles from historical materials.

## Lifecycle
States: WORKING_DRAFT, CANDIDATE, VALIDATED_WITH_SCOPE, SUPERSEDED, RETIRED. Advancement requires a review record, scoped evidence, counterexamples, conflict declaration and approval. A semantic breaking change increases major version; additive compatible change increases minor; editorial correction increases patch. Never change a historical finding silently. A revision records predecessor, rationale, evidence and migration implications.

## Archival
Keep superseded versions as exact snapshots with original path, SHA-256 and base Git commit. Historical test fixtures and published evidence remain immutable. Archived documents are excluded from active MCP knowledge and reading paths; no legacy scoring fallback. Do not delete unrecovered local drafts or untracked user work. Where runtime requires historical fixtures, update references explicitly and test them. Historic links can be resolved at the pinned source commit.

## Review and release
Check bilingual pairing, registry paths, source references, scope/profile consistency, claims status, archive integrity, safety gates, tests and read-back. Require independent scientific review before promoting a candidate claim, and a separate authorized release process for production/public cases. CI passing proves only tested assertions, not universal validity. No unsupported ISO or accreditation claims.

## Change requests and appeals
Record issue, proposed text, impacted IDs, assumptions, evidence, counterexamples, reviewer independence and decision. Allow correction and retest; preserve the original report and append a new version. If translation drifts, mark it outdated until corrected. Review periodically and after material technical or regulatory change.

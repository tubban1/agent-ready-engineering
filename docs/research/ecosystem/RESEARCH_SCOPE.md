# Research Scope and Boundary Audit

> ARE-ECO-02 | v0.1.0 | 2026-12-22 | WORKING_DRAFT / RESEARCH_ONLY / NON-NORMATIVE
> Audit baseline: [ARE main cde619d8c763](https://github.com/tubban1/agent-ready-engineering/tree/cde619d8c763924cb7eb56ed535ccb6833281c27). English canonical planning document; no profile, score, certification or release changes.

## Research question
What software-side mechanisms make a specified authorized agent task reliably achievable, observable, safe under relevant disruption and economically worthwhile, relative to credible ordinary engineering? Preserve the relation R(S,A,T,E,P,B,K) from S01–S03; a system is not globally agent-ready. S04's six attributes and resource efficiency are constructs, not proved universal. [S06](../../../specification/01-foundations/ARE-S06-assumptions-limitations.md) defines failure of the research programme.

| In current scope | Boundary / exclusions |
|---|---|
| Software, interfaces, data; seven existing target types | Objects overlap; record primary and secondary, don't multiply observations. |
| Interaction and communication mechanisms: API/CLI/GUI/SDK/SQL/MCP; messaging, event delivery, orchestration, session recovery as candidate mechanisms | Protocol is neither a fourth object nor proof of business success; evaluate communication implementations inside scoped systems, not protocol adoption or standards compliance in general. |
| Infrastructure, integrated systems, business workflows | Task-level critical transitions, protected authority and oracle; component-level passes don't compose automatically. |
| Human/agent coordination at digital boundary | Human decisions remain external acceptance/authority; do not grade individual workers or agent consciousness. |
| Physical systems at digital interface | Actual physical effect requires separate qualified oracle/authorization; no physical safety certification. |
| Adopter governance and AEnt | Adopter pilot assesses bounded adoption, no product quality score. AEnt organizational readiness is complementary and separate. |
| Agent/model capability, prompt, host and budgets | Controlled factors and interactions, not intrinsic product quality. |

## Confirmed document coverage and residual boundaries
See [matrix](COVERAGE_MATRIX.md). Existing sources already address discoverability, typed inputs, authorization, effect verification, recovery, versioning, resource use, adoption value and governance. Actual gaps therefore concern **operationalization or evidence**, not automatically missing concepts. Specific cases: source-only cannot imply runtime; MCP handshake cannot imply semantics; local GUI screenshots cannot attest stored artifact; message delivery cannot imply resumed reasoning; acknowledgment cannot imply an external effect; publicly discoverable cannot imply permission.

## Audit limits
Baseline is GitHub tracked materials at pinned commit, including active machine catalogs, research records and selected reference documentation; archived historical evidence is contextual, not governing. No private production database/evidence was re-queried, no raw private host log or authorized company data inspected, no new live benchmark executed. No claim of line-by-line review of every source file, issue, external standard or dynamic portal. Open review of remaining source/operational evidence is a P0 milestone. No new profile activation or public case. Historical descriptions can be superseded by current scope; check live assigned profile before any actual assessment.

## Research questions (existing S07)
RQ1 necessity, RQ2 sufficiency, RQ3 independence, RQ4 completeness, RQ5 generalization, RQ6 incremental validity. Preserve [claim ledger](../../../adoption/methodology-baseline.json) statuses. A hypothesis is falsified/narrowed by appropriate counterexamples, not by volume of reports. If ordinary software engineering is sufficient, use it; avoid MCP-only or technology-dependent claims.

## Admission and priority
Score no candidate here. Prioritize sites with meaningful externally observable task, available safe oracle, reversible effects or isolated sandbox, consenting owner, credible control and transferable learning. Exclude cases lacking legal permission; mark BLOCKED not failed. Use evidence readiness before commercial value. Domain admission requires independent systems, not clones of the same fixture. See ECO-05.

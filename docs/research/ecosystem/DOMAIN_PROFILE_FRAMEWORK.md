# Domain Profile Framework

> ARE-ECO-05 | v0.1.0 | 2026-12-22 | WORKING_DRAFT / RESEARCH_ONLY / NON-NORMATIVE
> Baseline: `cde619d8c763924cb7eb56ed535ccb6833281c27`. No new approved profile or criteria.

## Two axes, not a new standard
An **assessment profile** is an existing authority/version: MCP_V55, NATIVE_PILOT, ADOPTER offline pilot. A **domain overlay** is a research task bank, hazard set, oracle strategy and evidence mapping indexed by domain. An overlay does not override applicability, change checks, or issue a score. Engineering is not a seventh domain overlay; it is ARE's research scope across all overlays.

| Candidate overlay | Scope / reference | Existing profile and priority | Example task and oracle |
|---|---|---|---|
| DPR-01 Digital services and data | APIs, catalogs, software, knowledge retrieval | MCP or Native; P0 | retrieve complete, versioned item set; independent known dataset, permission and lineage |
| DPR-02 Agent execution runtime / desktop | local GUI/CLI, durable job, files; OWL | Native or MCP adapter separately; P0 | save artifact across interruption; independent format/hash/readback, no duplicate writes |
| DPR-03 Communication and integrated systems | delivery, authorization chain, wake/resume, inter-system effects | Native/MCP components and integrated-system scoped task; P0 | deliver request, establish execution in same resumed session, receive correlated authoritative effect; host and recipient oracle |
| DPR-04 Enterprise workflow | RFQ, service desk, constrained ERP draft; AEnt | Native/MCP technical and adopter separate; P0/P1 | authorized quote draft matches pricing/stock/approval; never send automatically |
| DPR-05 Creative/design/education/research | event design or learning artifacts, scientific tools | Native/MCP; P1 | editable plan + price consistency; reference calculation; human design/research evaluation separately |
| DPR-06 Public services, commerce and cyber-physical | scoped public info, booking/payment simulation, physical-digital boundary | Native/MCP; P2 only | synthetic booking or read-only digital twin; real transactions need authorized risk-specific oracle |
| DPR-07 Enterprise organizational adoption | strategy, organization, operations, workforce, knowledge | adopter offline pilot and separate AEnt candidates; P1 | consented organizational workflow and documented adoption decision; never infer employee competence or enterprise maturity from software results |

## Required overlay dossier
Use existing T01/T08 value card, T02 capabilities, T03 operation contract, T04 authorization, T05 evaluation, T06/T09 value review and S07 research run. Record overlay ID/version/status; research boundary; intended users/tasks/exclusions; primary/secondary object; explicit target/profile/version; candidate Q/M tags; source criterion IDs and mapping rationale; permitted effect and independent oracle; failure/negative control bank; conditions including model/host/budget; coverage numerator/denominator; evidence provenance/retention and consent; review owner with conflict statement; safety stop/rollback; remaining unknown; hypotheses and exit disposition. Do not copy criteria text or create a scoring validator. A new target can use existing profiles before an overlay exists.

## Evidence maturity gates (for research dossier, not product maturity)
| Gate | Required artifacts | Advancement |
|---|---|---|
| D0 Proposed | bounded problem, source links, candidate tasks & gaps | maintainers confirm no duplication |
| D1 Reproducible fixture | deterministic oracle, negatives, versioned replay, authorized scope | separate reviewer checks actual state and false success |
| D2 Actual native | pinned supported targets, native traces, oracle, missingness | gate for scoped actual observations; source-only insufficient |
| D3 Real agent + comparison | credible control, randomized matched trials, full denominators, independent reviewer | only scoped descriptive/inferential conclusion supported by design |
| D4 Independent replication | independent system/host and evaluator, uncertainty plus negative results, conflicts reviewed | candidate for governance review, not automatic standard |
| D5 Governance decision | S10 change request, rationale, approval, version/retest plan | only separate authorized process could change a formal profile |

## Admission and stopping
Require two independent task families, meaningful software intervention, safe reproducible oracle, owner permission, ordinary baseline, reuse of current profile if applicable, and assigned independent review before D2/D3. If impossible, mark BLOCKED and retain design at D0/D1. If no incremental practical value or duplicates existing scope, retire overlay or combine with existing one. No new repository, endpoint or commercial package merely because an overlay exists.

## Example acceptance record (planned, not passed)
DPR-02 / scenario GUI-SAVE: A permitted agent creates a synthetic local file, disconnects after write, returns and verifies byte content using an independent readback; compare to conventional GUI workflow. Source mapping Native WRITE_CONTRACT, ASYNC_RECOVERY, RETRY_SAFETY, EFFECT_AUDIT. Expected exact state, correct final artifact, no duplicate effect; image only is insufficient. Persist native original plus oracle/hash, fault-injected flag, attempted and completed records. Deviations: BLOCKED for missing permission, UNKNOWN for unsupported readback, FAIL only with observed contradictory evidence. This acceptance record is not a finding.

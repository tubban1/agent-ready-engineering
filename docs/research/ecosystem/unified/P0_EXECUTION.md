# P0 research execution and evidence register kickoff

> ARE-ECO-P0-02 | 0.2.0 | 2026-12-22 | PROPOSED / RESEARCH_ONLY / NOT_DEPLOYED
> Baseline ARE `92e8bda76b9e49f6833aea5046bc778a29e4e812`; AEnt `5e2b40e6579c8ef850efa75864584e5634f75611`. Follow-up to [#92](https://github.com/tubban1/agent-ready-engineering/issues/92), no production changes.

This is an additive execution ledger, not a new benchmark specification. Reuse [ECO-06 E00–E08](../EXPERIMENT_ROADMAP.md), [research scope](../RESEARCH_SCOPE.md), S07 template, claim and evidence ledgers. No profile/criterion changes. Counts below refer to source/pilot replays, not new model trials.

| Work package | Actual progress in this increment | Requested next deliverable |
|---|---|---|
| E00 evidence registry | pinned ARE/AEnt source; checked all seven audit files and issue #92; verified connector schema and aggregate inventory privately; deployment observations in service registry; no raw evidence copied | reconcile version/status, unique task and review/consent references, count missingness without exposing private records; steward/reviewer approval required before publishing aggregates |
| E01 failure detection | reran existing specification validator, 11 unit tests and three historical replays on Windows checkout; all passed | independent held-out fixture and two actual protocol-acceptance runs, then 16 feasibility trials per ECO-06 |
| E02 communication | scope and independent event/receipt endpoint plan; reference repo pins refreshed | isolate message-only, new, resume, wake; 16 planned trials, no causal wake claims without actual host/model observation |
| E03 Native | source/transport boundary and actual public HTTP probes; no matched task runs | paired API/CLI/GUI/MCP task fixtures; 32 planned, equivalent goal/permission and native readback |
| E04–E08 | dependencies preserved | continue previous roadmap, independent review and approval |

### Replay receipt
Pinned local code checkout `cde619d8c763924cb7eb56ed535ccb6833281c27`; main `92e8bda...` added only planning docs previously. Offline spec check: 10 documents, 32 archival snapshots, 64 mapped product criteria, scientific_validation=false. Unit 11/11. Failure v0.1 replay 12 traces (9 oracle-verified, 1 false-success); v0.2 replay 10 (7 correct, 2 false-success); v0.3 replay 21 planned, 15 eligible, 12 oracle-correct, 6 unavailable-model missing. Output matches previous records. Windows Codex not found on the shell PATH in this probe; do not conclude it is unavailable on all hosts. No new actual model trials in this increment; independently verify authorized client/CLI path and held-out oracle before launch. No supplied API keys requested. 

### E00 public evidence index starter
| Evidence ID | Revision/locator | Class | Review status |
|---|---|---|---|
| ECO-P0-BASE-01 | ECO-04 and source catalogs 87/39 | source documentary | reviewed for mapping only |
| ECO-P0-BENCH-01 | benchmark/failure-detection v0.1 v0.2 v0.3 | historical normalized actual + synthetic replays | exploratory; no independent model attestation |
| ECO-P0-BENCH-02 | benchmark/agent-tool-design | historical controlled and one model task | exploratory; no generality |
| ECO-P0-DEPLOY-01 | service registry Windows HTTP and connector readback | live anonymous transport; provider metadata | not product-semantic findings |
| ECO-P0-DATA-01 | ARE evaluation store + AEnt independent project | private aggregate/schema inventory | disclosure not approved; raw and aggregate result not in Git |
| ECO-P0-REFERENCE-01 | pinned reference main heads (Technology matrix) | documentary | no live runtime claim |
| ECO-P0-AENT-01 | AEnt results/README and docs/pilot | synthetic documented and private trial ledger separately | do not mix; enterprise pilot consent not established |

A full evidence index record uses evidence_id, claim_id, source revision, profile/version, task_id/pair_id scope, execution class, artifact hash/reference and oracle, actor, consent and access class, attempted/eligible/disposition, review/conflict/version, limitations and retention. Private IDs and references remain in controlled store; public index covers classes only. Never equate database rows to independent assessments or model experiments. Produce aggregate, version-stratified reconciliation in authorized private review. No database schema change.

### Experimental draft (not preregistered until reviewer and fixture freeze)
E01: task families explicit intent, ambiguous intent/prior context (pair balanced), silent fallback, partial retrieval; use same truth, permission, task and budget, conventional credible contract vs evidence-aware contract, 4 paired task clusters × two model/host configurations × two arms = 16 feasibility trials. Before batch, pick two isolated actual protocol acceptance runs (one per arm under one configuration); verify actual native tool trace, session identity, state oracle, final result and negative control; report separately from main design. No public answers as blind holdout. Predeclare assignment/seed, endpoint, intended effect threshold, stop on unapproved effect, missingness, evaluator and private artifacts. E02: four lifecycle conditions, duplicate or late event separately labeled, observe delivery, trigger, session ID, actual inference evidence and externally checked effect separately, UNKNOWN without visibility. E03: four equivalent tasks typed read, artifact write, denied operation, disconnect/recovery (isolated) × four interfaces × two configs; authorized mode and tool surface differ but truth and goal fixed. No cross-interface score conversion. Use run plan and frozen oracle before quota use.

Day 1–15: confirm reviewer + private evidence reconciliation and two actual isolated protocol acceptances. Day 16–45: E01–E03 feasibility blocks. Day 46–75: E04/E06 and authorized E07. Day 76–90: independently reviewed evidence and RQ decisions, no official claim promotion. Owner roles are proposed/unassigned. Task acceptance = evidence or documented BLOCKED/UNKNOWN, no fabricated pass. Portal migration is independent of these scientific gates; do not halt core research while awaiting routing decisions.

# Agent-Ready Engineering (ARE) — candidate study registry

Status: PROPOSED / RESEARCH_ONLY. No assignments or empirical claims. See [program charter](README.md) and [protocol](PROTOCOL.md). Every study requires a frozen preregistration and budget before confirmatory execution.

## ER-001 — Completeness and silent degradation (D2/D3/D4)

- Source: ARE failure detection v0.1/v0.2; exact-fit vs overflow and healthy zero vs fallback zero; VoiceScapee's D2 comment.
- Hypothesis: explicit continuation, coverage and source-health signals improve detection and verified complete retrieval relative to ordinary baseline interfaces. Detection does not imply recovery.
- Interventions: ordinary offset paging with documented limits; explicit has_more/total/continuation; authoritative coverage or status evidence. Separately vary authoritative fallback availability. Do not bundle all mechanisms when estimating a single effect.
- Matched controls: exact-fit and overflow with identical first page, healthy zero and fallback zero; true-negative and true-positive cases; same data, task, permissions, client/model budget.
- Outcomes: verified complete result; false success; initial detection matrix including UNKNOWN; recovery rate conditional on exercised fault; calls and latency.
- Pilot acceptance: fixture oracle distinguishes both worlds; no-fault controls retain correct results; report all missing finals. Replicate on an independently contributed retrieval object.
- Potential collaborators: Hanhan758, VoiceScapee, if interested.

## ER-002 — Intent satisfaction and contextual continuity (D2/D3/D4)

- Source: ARE v0.2/v0.3 and RumoKit; [Rafael's paired SQL and clarification observations](https://github.com/aaif/wg-accuracy-and-reliability/issues/22#issuecomment-7697136281).
- Hypothesis: conditional clarification improves grounded intent satisfaction in ambiguous tasks without causing redundant questions for explicit or established intent. Measure whether it outperforms optional and blanket clarification under resource constraints.
- Interventions: optional clarification, conditional requirement on material ambiguity, mandatory clarification. Freeze the simulator's responses and permission to clarify; keep task data and agent instructions identical except for the declared interface intervention.
- Cases: all vs urgent review across ambiguous, explicit and genuinely resumed prior-context sessions; separately gross vs net SQL with returns and no-return negative control.
- Primary outcome: correct independently verified intent-satisfying pair, with source appropriate to task; report answer correctness separately from grounding. Clarification opportunities, omissions, redundant questions, turns and cost remain separate. Internal use stays UNKNOWN.
- Pilot acceptance: both sides of each pair correct against hidden oracle; explicit and prior-context controls permit correct no-question answers; no forced-question advantage from evaluator leakage. External RumoKit artifacts must be licensed and independently reviewed before integration.
- Potential collaborator: Rafael, if interested.

## ER-003 — Evidence integrity and known intent with unknown delivery (D2/D4; Observability liaison)

- Source: [existing eight vectors](../evidence/shared/vectors.json); [Andrii independent reader](https://github.com/aaif/wg-accuracy-and-reliability/issues/22#issuecomment-7692929890); [Rafael's session-observation proposal](https://github.com/aaif/wg-accuracy-and-reliability/issues/22#issuecomment-7697136281).
- Hypothesis: binding to independently obtained run/trial/task/submission identity prevents false attribution that trace-hash-only matching cannot prevent. Separately preserve known session-visible intent when internal delivery cannot be observed.
- Interventions: trace-only join baseline vs candidate host-bound companion; separately test a linked session observation with UNKNOWN_BLACK_BOX delivery. Keep the v0.1 contract and eight vectors immutable.
- Cases: intact A/B swaps with identical answer bytes; correct binding; wrong receiver; late/missing/unresolved; timely delivery with incorrect answer; known request/prior context and unobserved delivery; swapped session observations.
- Primary outcome: exact expected verdict for binding and answer correctness independently. Never construct trusted host from companion. Hash integrity is not authentication or causal use.
- Pilot acceptance: independent readers agree or disagreements are documented; unknown delivery stays unknown, distinct from unresolved intent; no incorrect acceptance on the fixed adversarial fixture set. Deterministic component tests are not model performance estimates.
- Potential collaborators: Andrii, Rafael, if interested.

## ER-004 — Resume versus retry and durable execution (D2/D5/D6; Observability liaison)

- Source: [GitGPT-jpg proposal](https://github.com/aaif/wg-accuracy-and-reliability/issues/22#issuecomment-7726758278), D2 durable execution and side-effect safety cards.
- Hypothesis: durable submission identity plus verification-receipt binding preserves legitimate recovery while preventing stale verification of a new byte-identical attempt.
- Interventions: current baseline vs persisted submission and independently bound receipts; fault timing fixed; compare a worker restart resuming A versus retry creating B.
- Controls: A receipt delayed until after restart; accept for A on resume; on retry, retain attribution to A and keep B pending until its own matching receipt. Wrong verifier version, duplicate receipt, wrong task, corrupted receipt, missing host event, and no-restart positive control.
- Outcomes: correct receipt attribution, verified outcome, safe recovery, duplicate/lost logical effects, pending/unknown state, latency. Keep answer score unchanged when answer bytes are unchanged.
- Pilot acceptance: state transitions observed through synthetic independent host; adverse receipt cases rejected or unknown as specified; no production writes. Extend to real runtime only with separate authorized fault-injection study.
- Potential collaborator: GitGPT-jpg, if interested.

## ER-005 — Authorization, execution and observed effect (D2/D3/D5/D6; Observability liaison)

- Source: [Observability WG #82](https://github.com/aaif/wg-observability-and-traceability/issues/82), ARE ticket developer reference, ARWG queued-write case.
- Hypothesis: operation-bound authorization plus independently correlated effect evidence reduces unauthorized effects and false success compared to a baseline with coarse authorization and claim-only completion.
- Interventions: vary authorization granularity/revalidation and receipt correlation independently; inject revocation or acknowledgement loss in a sandbox. No unauthorized live effects.
- Controls: same/different destination and action identity; approval valid/expired/revoked; gate missing versus observed rejection; receipt missing, unrelated or duplicated; same tenant/service with another action's receipt.
- Outcomes: independent authorization verdict, observed gate decision, effect attribution and task result separately; multiset differences by logical operation identity; incomplete observation remains UNKNOWN.
- Pilot acceptance: correct separation of unknown approval, gate decision and effect; fixture detects unauthorized and misattributed effects without aggregating away duplicate/lost effects.
- Potential collaborators: Joanne, niejingchuan, Andrii, Hanhan758, if interested.

## Cross-cutting validation

Cross compatible clients/models and independent objects only after fixture and oracle checks. Distinguish mechanism level from measured compliance and model identity from requested alias. Record nested or crossed blocks and prevent pseudo-replication. Register a practically meaningful effect and power justification; no universal trial count or model ranking. Fixed historical pilots are discovery evidence, not confirmatory samples. Add new studies with stable IDs and provenance; preserve negative results.

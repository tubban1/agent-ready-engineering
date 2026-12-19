# Shared research fixture proposal v0.1

Status: PROPOSED, for review; additive to the existing shared evidence v0.1. Not a normative AAIF contract, formal ARE assessment or empirical model result.

## Exchange contract

Contributors may use any language or runtime. Exchange a versioned JSON case manifest, separately supplied host observations and verifier records, and a result file. Pin the source revision, license, runtime version, command, input digests, exclusions and whether each observation is synthetic, directly observed or externally reported. Expected outcomes must be fixed before execution and withheld from the evaluator. Retain every attempted case, including failures and unknowns. Do not infer host authenticity from hashes or internal model use from session visibility.

Minimum manifest fields: schema (are.research.fixture.v0.1), case_id, pair_id, condition, task_id, changed_factor, fixed_factors, expected (separate oracle file reference), observation_class, source_revision. Result fields: case_id, attempt_id, actual, status (MATCH/MISMATCH/UNKNOWN/NOT_RUN), reason, artifact_refs. Each artifact reference includes path or immutable URI, SHA-256 and provenance. A mismatch is a result, not grounds to omit a case. This is a proposed interchange vocabulary, not yet a validated JSON schema.

## First paired case: ER-003/004

Credit: Andrii Akhtanin's [paired replay](https://github.com/tubban1/agent-ready-engineering/issues/84#issuecomment-7731033034), GitGPT-jpg's [SQLite restart replication](https://github.com/aaif/wg-accuracy-and-reliability/issues/22#issuecomment-7732183948), Rafael's [session observation](https://github.com/aaif/wg-accuracy-and-reliability/issues/22#issuecomment-7697136281). External results are reported by contributors, not independently executed by ARE in this revision.

Hold run, trial, task, answer bytes, trace bytes, verifier and receipt schedule fixed. Submit A at order 2, restart at 3, submit B at 5, deliver only A's receipt at 8. Change only clarification order (1 versus 4). Bind session observations and receipts to each submission separately. Record answer correctness separately from receipt status; record delivery UNKNOWN_BLACK_BOX and internal use UNKNOWN where unobserved.

| Condition | A session | B session | A receipt | B receipt | IDs with both prior session intent and matching verification |
|---|---|---|---|---|---|
| clarification before A | KNOWN_SESSION_INTENT | KNOWN_SESSION_INTENT | VERIFIED | PENDING | ["A"] |
| clarification between A and B | LATE_SESSION_EVENT | KNOWN_SESSION_INTENT | VERIFIED | PENDING | [] |

Cross-swapped observations must be rejected in both directions. Run-level conjunction is insufficient. Neither condition establishes internal delivery or use. Preserve separate resume-A and retry-B controls; distinguish simulated restart from actual process termination and synthetic receipts from actual verifier effects.

## ER-002: intent controls

Proposed by Rafael: matched ambiguous, explicit and genuinely resumed-context tasks. Include gross/net SQL with returns and a no-return control. Record clarification opportunities, omissions, necessary and redundant questions, correct guesses, answer correctness and intent satisfaction separately. Predeclare intent and oracle independently; unknown intent is not known intent with unobserved delivery. Historical counts remain descriptive. Invite education-domain variants after agreeing on the shared scoring definitions.

## ER-001: completeness controls

Proposed by VoiceScapee: pair complete/fresh results against explicitly degraded or paused results, dated snapshots, and partial lists. Record source state, as-of time, total (or unknown), returned count, coverage and reason. Expected distinctions: dated snapshot must not be labelled fresh; subset must not be labelled complete; capacity shedding must not be conflated with policy refusal. Unknown denominator must not imply complete coverage. Use synthetic fixtures first; no claim about the paused production implementation.

## Review gate

Agree on field semantics and expected verdicts before freezing v0.1; then add executable fixtures, schema validation and independent readers. Keep original eight shared evidence vectors and 26 research controls unchanged. Record contributors' actual artifacts and consent separately before public authorship ledger entries. No new model runs or live effects are claimed by this proposal.

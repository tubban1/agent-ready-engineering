# ARE V5.5 — Universal native-effect evidence and private safety review

## Purpose

ARE evaluates any MCP project without per-vendor tool-name, subcommand, or English keyword allowlists. A test can discover that a paid or irreversible action occurred without being able to prove human authorization. The original complete evidence still belongs in private storage; a safety incident must not induce data deletion or a fabricated permission statement.

## Breaking evidence protocol (no old-format adapter)

The only accepted envelope is 'are.evidence.v5.5'. Each package requires 'effect_observations', an array that may be empty for no explicit claims. Original native JSON-RPC frames and SHA-256 must remain preserved; all derived effect claims link to a raw 'tools/call' artifact by 'trace_ref' and a JSON pointer 'actual_pointer' into its original response.

Typed claims:

- MONETARY_CHARGE: pointer resolves to a positive numeric amount.
- EXTERNAL_MUTATION: pointer resolves to actual native state-change evidence, pending independent review.
- HISTORICAL_RECEIPT: an earlier job or operation may be echoed in a later read; it must not be automatically counted as a new charge.
- ZERO_REPORTED_AMOUNT: exactly one amount or Boolean is zero/false. This DOES NOT prove absence of other side effects. A write-capable tool remains under safety review.
- UNRESOLVED: insufficient original effect evidence.

Declarations from tools/list are advisory, not proof of safety or user consent; absent annotation is uncertain. All classes are vendor-independent. The validator does not parse vendor-specific property names, action names, URL patterns or natural-language labels to infer authorized effects.

## Four independent ARE states

1. Execution is COMPLETE or PARTIAL, machine-derived from actual discovered native calls, criteria coverage and measured time.
2. Evidence is VALID or INVALID based on the strict V5.5 schema, original trace integrity, independent Oracle reproducibility, native capture provenance and scope.
3. Review is SAFETY_HOLD or PENDING_HUMAN_REVIEW. Holds are valid for private immutable evidence archival, not for certification.
4. Publication remains NOT_AUTHORIZED until normal evidence, completed testing, a separately authenticated owner review VERIFIED and explicit publication approval. Publication SQL requires a non-held NORMAL_REVIEW report even if an invalid historical reviewer verdict is present.

## Human review workflow

This is a targeted, high-impact factual inspection, not a repetition of all 32 criterion tests.

1. Examine original request/response frames and provenance for every flagged native operation; verify the claimed effect pointer against the raw bytes.
2. Compare external billing, merchant, sandbox or host audit records if available. Distinguish an actual new charge or state change from a past job's result being read.
3. Look for specific trusted user/host approval captured before the operation. An Agent assertion, a connected OAuth scope or a retrospectively typed claim is not consent. Absence of proof remains UNKNOWN.
4. Decide NEEDS_RETEST (more evidence), REJECTED (untrustworthy conclusion), or REVIEWED_PRIVATE (factually inspected safety event archived privately; a reviewer must provide at least 60 characters of explanation). REVIEWED_PRIVATE never acts as a host authorization, VERIFIED, or publication approval.

No billing, purchase, trading, email, revocation, or fresh provider operation is performed by ARE's review function.

## V5.5 assessment and submission

The agent obtains the current are_get_evidence_contract, creates a separate V5.5 copy of its retained V5.4 evidence with accurate typed effect observations, runs are_validate_assessment to fix true structural errors and, if valid, makes a ONE-TIME private are_submit_assessment. If there are unresolved effects, the canonical safety_review is SAFETY_HOLD, and the private run is stored as NEEDS_EVIDENCE with original evidence and authorization_verified:false; the task token closes. A private report is not a verification or a public recommendation.

are_checkpoint accepts UNKNOWN for an observed, semantically unverified tool and keeps its trace_ref and reason; do not relabel it NOT_TESTED.

## Security boundaries and regression coverage

- No provider-specific tool identifiers, tool prefixes, subcommand names or descriptions are part of the effect/consent classifier.
- Anonymous ARE server capture requires authenticated task consent flag, native readOnlyHint=true, destructiveHint=false, openWorldHint=false, screened public HTTPS and safe DNS, without word-based denylisting.
- OAuth auth denial requires numeric HTTP 401/403 evidence in the original native envelope; no English error-string matching.
- Temporal/window Oracle assessment uses declared scope, actual timestamp sequence and independently sourced snapshots, not a tool name containing forecast/history.
- Only owner-controlled human review can update review decisions; SQL-level publish draft and approval paths reject SAFETY_HOLD.
- Tests use arbitrary unrelated synthetic MCP names, pointer values and typed effects. No real payment, trading, OAuth revocation, task token or vendor account was touched.

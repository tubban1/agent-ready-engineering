-- New review outcome only; NOT an authorization or certification decision.
-- No legacy review adapter. Idempotent migration in one transaction.
BEGIN;
ALTER TABLE are_eval.private_review_verdicts
  DROP CONSTRAINT private_review_verdicts_decision_check;
ALTER TABLE are_eval.private_review_verdicts
  ADD CONSTRAINT private_review_verdicts_decision_check
  CHECK (decision IN ('NEEDS_RETEST','VERIFIED','REJECTED','REVIEWED_PRIVATE'));
COMMIT;

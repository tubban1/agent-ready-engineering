-- E00 public aggregate only; no private identifiers or payloads.
SELECT state, count(*) AS runs,
 count(*) FILTER (WHERE nullif(btrim(observed_version::text),'') IS NULL) AS missing_version,
 count(*) FILTER (WHERE nullif(btrim(source_revision::text),'') IS NULL) AS missing_source_revision,
 count(*) FILTER (WHERE source_revision::text ~ '^[0-9a-f]{40}$') AS full_git_sha,
 count(*) FILTER (WHERE EXISTS (SELECT 1 FROM are_eval.private_task_submissions s WHERE s.run_id=r.id)) AS with_submission,
 count(*) FILTER (WHERE EXISTS (SELECT 1 FROM are_eval.private_review_verdicts v WHERE v.run_id=r.id)) AS with_verdict
FROM are_eval.private_evaluation_runs r GROUP BY state ORDER BY state;

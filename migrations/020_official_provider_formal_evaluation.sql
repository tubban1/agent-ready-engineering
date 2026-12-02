-- 020: Source-agnostic ARE assessment target identity for official hosted MCPs.
-- No fabricated GitHub repository, World2 service identifier, or deployed source SHA.
-- Preserves the existing formal 32-criterion pipeline and all existing historical rows.
CREATE TABLE IF NOT EXISTS are_eval.private_evaluation_target_catalog (
 cohort_id text NOT NULL,
 target_key text NOT NULL,
 source_kind text NOT NULL CHECK(source_kind IN ('GITHUB_REPOSITORY','OFFICIAL_PROVIDER')),
 source_url text NOT NULL CHECK(source_url ~ '^https://'),
 repository_url text,
 documented_endpoint text,
 identity_review_state text NOT NULL DEFAULT 'UNVERIFIED',
 identity_evidence jsonb NOT NULL DEFAULT '{}'::jsonb,
 created_at timestamptz NOT NULL DEFAULT now(),
 PRIMARY KEY (cohort_id,target_key),
 CHECK (
  (source_kind='GITHUB_REPOSITORY' AND repository_url ~ '^https://github.com/')
  OR (source_kind='OFFICIAL_PROVIDER' AND repository_url IS NULL)
 )
);
INSERT INTO are_eval.private_evaluation_target_catalog
 (cohort_id,target_key,source_kind,source_url,repository_url,identity_review_state,identity_evidence)
 SELECT cohort_id,repository_key,'GITHUB_REPOSITORY',
 'https://github.com/'||repository_key,'https://github.com/'||repository_key,
 CASE WHEN repository_match_verified THEN 'REPOSITORY_SOURCE_REVIEWED' ELSE 'UNVERIFIED' END,
 repository_match_evidence
 FROM are_eval.benchmark_study_candidates
ON CONFLICT(cohort_id,target_key) DO NOTHING;
INSERT INTO are_eval.private_evaluation_target_catalog
 (cohort_id,target_key,source_kind,source_url,documented_endpoint,identity_review_state,identity_evidence)
 SELECT 'ARE-OFFICIAL-20261202','official/'||slug,'OFFICIAL_PROVIDER',
 official_source_url,documented_endpoint,'OFFICIAL_DOC_LINK_ONLY',
 jsonb_build_object('official_slug',slug,'display_name',display_name,
 'transport_hint',transport_hint,'auth_hint',auth_hint,'risk_level',risk_level,
 'source_repo_declared',repository_key,'provenance','curated_official_docs_not_live_attestation')
 FROM are_eval.private_official_pilot_targets
ON CONFLICT(cohort_id,target_key) DO NOTHING;
-- A single declarative catalog FK now works for both source types.
ALTER TABLE are_eval.private_assessment_tasks
 DROP CONSTRAINT IF EXISTS private_task_catalog_fk;
ALTER TABLE are_eval.private_assessment_tasks
 ADD CONSTRAINT private_task_target_catalog_fk
 FOREIGN KEY (cohort_id,repository_key)
 REFERENCES are_eval.private_evaluation_target_catalog(cohort_id,target_key);
ALTER TABLE are_eval.private_evaluation_runs
 DROP CONSTRAINT IF EXISTS private_evaluation_catalog_fk;
ALTER TABLE are_eval.private_evaluation_runs
 ADD CONSTRAINT private_evaluation_target_catalog_fk
 FOREIGN KEY (cohort_id,repository_key)
 REFERENCES are_eval.private_evaluation_target_catalog(cohort_id,target_key);
-- Explicit non-source sentinel only for private official-provider assessments.
-- Never substitute a hash of documentation for a deployed source revision.
ALTER TABLE are_eval.private_evaluation_runs
 DROP CONSTRAINT IF EXISTS private_evaluation_runs_source_revision_check;
ALTER TABLE are_eval.private_evaluation_runs
 ADD CONSTRAINT private_evaluation_runs_source_revision_check
 CHECK (source_revision ~ '^[0-9a-f]{40}$'
  OR (cohort_id='ARE-OFFICIAL-20261202' AND source_revision='HOSTED_SOURCE_NOT_ATTESTED'));
ALTER TABLE are_eval.private_official_pilot_targets
 ADD COLUMN IF NOT EXISTS formal_task_id uuid
 REFERENCES are_eval.private_assessment_tasks(id);
CREATE INDEX IF NOT EXISTS official_pilot_formal_task_idx
 ON are_eval.private_official_pilot_targets(formal_task_id)
 WHERE formal_task_id IS NOT NULL;

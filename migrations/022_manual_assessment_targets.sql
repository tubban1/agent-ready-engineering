-- Manual target identity is not a public endpoint or a fabricated GitHub repository.
ALTER TABLE are_eval.private_evaluation_target_catalog ADD COLUMN IF NOT EXISTS target_type text NOT NULL DEFAULT 'MCP_SERVER';
ALTER TABLE are_eval.private_evaluation_target_catalog ADD COLUMN IF NOT EXISTS display_name text;
ALTER TABLE are_eval.private_evaluation_target_catalog ALTER COLUMN source_url DROP NOT NULL;
ALTER TABLE are_eval.private_evaluation_target_catalog DROP CONSTRAINT IF EXISTS private_evaluation_target_catalog_source_kind_check;
ALTER TABLE are_eval.private_evaluation_target_catalog DROP CONSTRAINT IF EXISTS private_evaluation_target_catalog_source_url_check;
ALTER TABLE are_eval.private_evaluation_target_catalog DROP CONSTRAINT IF EXISTS private_evaluation_target_catalog_check;
ALTER TABLE are_eval.private_evaluation_target_catalog ADD CONSTRAINT private_evaluation_target_catalog_source_kind_check CHECK(source_kind IN ('GITHUB_REPOSITORY','OFFICIAL_PROVIDER','MANUAL_TARGET'));
ALTER TABLE are_eval.private_evaluation_target_catalog ADD CONSTRAINT private_evaluation_target_catalog_source_url_check CHECK(source_url IS NULL OR source_url ~ '^https://');
ALTER TABLE are_eval.private_evaluation_target_catalog ADD CONSTRAINT private_evaluation_target_catalog_check CHECK(
 (source_kind='GITHUB_REPOSITORY' AND source_url IS NOT NULL AND repository_url ~ '^https://github.com/')
 OR (source_kind='OFFICIAL_PROVIDER' AND source_url IS NOT NULL AND repository_url IS NULL)
 OR (source_kind='MANUAL_TARGET' AND repository_url IS NULL AND cohort_id='ARE-MANUAL-20261203' AND target_key ~ '^manual/[0-9a-f-]{36}$'));
ALTER TABLE are_eval.private_evaluation_target_catalog ADD CONSTRAINT private_evaluation_target_type_check CHECK(target_type IN ('MCP_SERVER','SOFTWARE','INTERFACE','DATA','IT_INFRASTRUCTURE','INTEGRATED_SYSTEM','BUSINESS_WORKFLOW'));
ALTER TABLE are_eval.private_evaluation_runs DROP CONSTRAINT IF EXISTS private_evaluation_runs_source_revision_check;
ALTER TABLE are_eval.private_evaluation_runs ADD CONSTRAINT private_evaluation_runs_source_revision_check CHECK (
 source_revision ~ '^[0-9a-f]{40}$' OR
 (cohort_id='ARE-OFFICIAL-20261202' AND source_revision='HOSTED_SOURCE_NOT_ATTESTED') OR
 (cohort_id='ARE-MANUAL-20261203' AND source_revision='SOURCE_NOT_ATTESTED'));

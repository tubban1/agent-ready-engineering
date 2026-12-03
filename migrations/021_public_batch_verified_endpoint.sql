-- Internal automatic batch selection only. Existing targets and immutable reports remain.
ALTER TABLE are_eval.private_project_pool ADD COLUMN IF NOT EXISTS public_endpoint_probe jsonb;
COMMENT ON COLUMN are_eval.private_project_pool.public_endpoint_probe IS 'Server-origin native HTTPS initialize + tools/list, exact endpoint bound; not business quality or deployment certification';

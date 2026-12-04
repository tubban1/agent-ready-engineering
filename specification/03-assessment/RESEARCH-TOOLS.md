# Offline research tools
> v0.1.0 | 2026-12-04 | Working research infrastructure

Copy research-run.template.json to an authorized local evidence folder. Fill the preregistration and actual observations; store redacted artifacts beside the JSON and compute SHA-256. Run `python scripts/are_specification.py validate-run <file>`, then `python scripts/are_specification.py summarize-run <file>`. The validator checks format, file hashes, matching declared pair conditions and rejects unsafe or unsupported PASS. It does not prove source truth, authorization, independence or scientific validity. The summary is descriptive; use preregistered statistical methods for inference. The template intentionally fails until completed.

Synthetic fixtures are only infrastructure checks. Keep real research data private until a separate publication review.

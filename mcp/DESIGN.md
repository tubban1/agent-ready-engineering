# ARE MCP Server — current design
> v0.9 | 2026-12-04 | Development design, not production acceptance.
> English canonical. Historical v0.8 and older designs remain in Git history.

ARE evaluates software-side agent readiness under a concrete version, task, authorization boundary and execution surface. See [scope and profiles](../docs/standards/ARE-ASSESSMENT-SCOPE-v1.md).

## Current capability boundaries
- Public discovery: are_get_assessment_scope, are_get_criteria, are_get_evidence_contract; MCP-specific compact list via are_list_checks/are_get_check.
- Product assessment: are_assessment_guide and are_begin_assessment; use are_get_task, collect actual evidence within authorized host, are_validate_assessment, and one are_submit_assessment. Submission revokes the task token. No automatic release.
- Internal automatic MCP batch: only verified public HTTPS discovery; not a restriction on manual evaluation.
- Native product pilot: experimental 32 candidates, actual native traces and independent reference snapshots, private provisional results; not equivalent to the MCP profile.
- Adopter governance: 23 rules, offline pilot, distinct from product and evaluator mode.
- Planning: read current documents and templates and role-specific prompts; optional local workspace validation of planning deliverables. Historical maturity templates and old score calculation are not active capabilities.
- ARE server stores private task evidence only as defined by the assigned contract. It never receives provider credentials, grants authority, or automatically contacts maintainers or publishes results.

The official SDK supports modern and 2025 MCP protocol clients. This is protocol interoperability, not compatibility with the obsolete assessment standard. Deployment acceptance must verify the actual canonical host, the current profile catalog, and coordinated backend versions.

# ARE Self Evaluate — Copy-paste prompt for MCP maintainers
> v1.1 | 2026-11-17 | English canonical

**Status:** Developer self-assessment; not an ARE independent audit, MCP certification, or security approval. You are responsible for granting a safe scope. See the [Chinese version](SELF_EVALUATE_MCP.zh.md).

For a machine-readable PRIVATE pilot self-assessment record (PROJECT_SELF mode, product or adopter track), see [ARE Evaluator Modes](../standards/ARE-EVALUATOR-MODES-v1.md). The offline CLI does not perform the Agent audit or grant an official grade.

## Copy this prompt into your real Agent host

<!-- ARE_PROMPT_AUTOGEN_START: run node scripts/sync-are-evaluation-prompts.mjs -->
> Assess the authorized target: <TARGET>, version: <OBSERVED_VERSION>, task: <REPRESENTATIVE_TASK>, independent oracle: <REFERENCE>. Evaluator mode: PROJECT_SELF. No public endpoint required for local/source-only targets.
>
> Connect to ARE at https://are.world2.co/mcp. Call are_get_assessment_scope first. Specify target type, native transport, observed version, representative task, authorization scope and evaluated dimensions (software, interface, data). A public endpoint is required only for actual remote MCP connection, and verified public discovery is a separate internal batch policy.
> Profiles: MCP_V55 uses 32 product criteria and are.evidence.v5.5; NATIVE_PILOT uses a separate experimental transport-neutral profile and native observations; ADOPTER uses 23 organizational scenario criteria in the offline pilot. Read are_get_criteria with the relevant profile and follow next. Never translate historical assessments to current verdicts or claim certification.
> Evidence: record original observed results, exact versions, independent reference material, applicability and attribution. UNKNOWN, NOT_TESTED and BLOCKED_AUTH are not FAIL. NOT_APPLICABLE requires proven applicability conditions. Never simulate MCP JSON-RPC for native software, interface, data or infrastructure.
> Start a private product assessment with are_begin_assessment; then are_get_task, are_get_evidence_contract, are_validate_assessment and once valid, are_submit_assessment. No credentials, unauthorized effects, automatic public release or third-party contact. In native pilot, machine-checked observations are provisional; human review and calibration remain necessary.
>
> 1. Select the appropriate object type, task scope, evidence profile, dimensions and evaluator mode. Distinguish product readiness, adopter governance and model/host capability.
> 2. Inspect the actual native operation or data inventory. For MCP use the original paginated tools/list; for ordinary software, interfaces, data and infrastructure use actual native contracts and outputs.
> 3. Run only authorized isolated tests and preserve original input/output and independent reference snapshots. Record unknowns, blocked access, real coverage and resource usage.
> 4. Create the assigned private evidence package. Use exact profile-specific criteria; do not apply MCP-only implementation requirements to other targets.
> 5. Validate the entire package and repair unsupported claims, then make one private submission. Preserve its receipt; no automatic publication.
> 6. Report the top three supported improvements, actual outcome, uncertainty, untested scope and proposed retests.
>
> Evidence-backed provisional findings only. No general readiness grade, certification or independently attested result without the appropriate review.
<!-- ARE_PROMPT_AUTOGEN_END -->

For a retest after changes use [Maintainer Retest](MAINTAINER_RETEST_MCP.md); for a public outside review use [Independent Evaluation](INDEPENDENT_MCP_EVALUATION.md).

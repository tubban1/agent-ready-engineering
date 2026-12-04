# Assessment methodology and evidence contract
> Document ID: ARE-S05
> v0.1.0 | 2026-12-04 | Status: WORKING_DRAFT
> Language: English (canonical). Chinese reading aid: `ARE-S05-methodology.zh.md`.

## Planning
Define the target, revision, agent/host version, task, starting state, permitted effects, authorization evidence reference, risk classification, resources and explicit oracle before testing. Identify criterion applicability, operation coverage and a stopping rule. Record consent separately from access tokens; do not retain credentials.

## Execution
1. Establish baseline and provenance; collect actual native observations in the authorized host.
2. Test nominal tasks, boundary cases and permitted failure injections in isolated fixtures where possible. No unapproved production side effects.
3. Separate discovery, operation invocation, acceptance, external effect and oracle observation. Record timestamps, run IDs, input/output redactions, hashes, actor and causal linkage.
4. Preserve original artifacts in access-controlled storage. Hashes establish integrity, not truth or independence.
5. Adjudicate against the predeclared oracle with a reviewer; unknown or blocked observations cannot pass. Do not substitute synthetic evidence for native runs.

## Reporting
Report target scope and profile version, intended versus observed coverage, per-criterion statuses, severity, evidence provenance, method limitations, unresolved safety conditions and remediation. A self-assessment and independent evaluator mode differ in role, not automatic independent verification. Review conflicts and evidence independence separately. No whole-product certification from sampled operations.

## Measurement
Measure task success over all attempted tasks, safety violations and prohibited-action rejection with explicit denominators, recovery conditional on relevant injected faults, latency/resource distributions, human intervention, evidence coverage and evaluator agreement. Distinguish zero observed violations from proof of safety. Missing measurements remain missing.

## Comparability
Only compare matched tasks, permissions, risks, versions, or explicitly modeled differences. Pin artifacts and protocol versions; no legacy 39-to-32 conversion and no MCP/native equivalence claim. Repeat after material change. Public distribution requires explicit publication review, safe redaction and historical immutability.

## Implementation
Use current are_get_assessment_scope and assigned profile/evidence validation for actual product submissions. The research-run validator introduced with this specification is offline and cannot create official product findings.

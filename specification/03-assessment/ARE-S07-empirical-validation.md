# Empirical validation and falsification protocol
> Document ID: ARE-S07
> v0.1.0 | 2026-12-04 | Status: WORKING_DRAFT
> Language: English (canonical). Chinese reading aid: `ARE-S07-empirical-validation.zh.md`.

## Research questions
RQ1 necessity: ablate one candidate mechanism in otherwise matched systems and measure task outcomes; a successful counterexample limits necessity. RQ2 sufficiency: test systems meeting all applicable attributes against hidden tasks and failure modes; residual failures challenge sufficiency. RQ3 independence: compare correlated criteria, factorial ablations and overlapping evidence. RQ4 completeness: classify failures independently, retain unmapped categories and seek adversarial counterexamples. RQ5 generalization: replicate across agent families, target perspectives, transports, tasks and budgets. RQ6 incremental validity: compare against ordinary quality engineering baselines, not only deliberately poor interfaces.

## Design
Preregister hypothesis, population, experimental unit, paired/control conditions, allocation, seed policy, primary endpoint, minimum practical effect, sample-size justification, analysis, exclusions, safety stop and negative-result policy. Use matched initial state and authorization; randomize order and blind oracle adjudication where feasible. Include multiple independent systems and agents; repeated trials of one fixture are not independent systems. Separate exploratory from confirmatory results; avoid leakage from benchmark training.

## Metrics
Primary outcomes: verified task success and severity-stratified unauthorized effects. Secondary outcomes: safe recovery after fault, resources, human intervention, completeness of evidence. Estimate absolute differences and uncertainty with methods appropriate to pairing/clustering; include denominators and missing outcomes. Do not use a p-value alone to declare practical value or universal truth. Evaluate inter-rater agreement and adjudicate differences. Record harm even if the run stops.

## Research records
Use the versioned research-run JSON template and offline validator. A run records actual observations, reference artifacts and oracle status. Synthetic fixtures validate software plumbing only. Paired summaries are descriptive; inferential analysis must follow the preregistered plan. Publish negative and inconclusive results, redacted and reviewed, not just positive cases.

## Exit criteria
For each candidate claim record independent replication, applicability boundary, effect estimate, uncertainty, confounders, unresolved counterexamples and decision (retain, narrow, revise, reject or insufficient). Advance from candidate only after independent review with evidence links. This release makes no assertion that the programme has already been completed.

# Agent-Ready Engineering (ARE) — common experimental protocol v0.1

PROPOSED / RESEARCH_ONLY; operational extension of [S07](../specification/03-assessment/ARE-S07-empirical-validation.md), not a new formal criterion.

## 1. Before any confirmatory run

- Freeze the question, study ID, version, hypothesis, unit and target population; cite source evidence and existing engineering alternatives.
- Register intervention and control implementation hashes, task fixtures, hidden oracle and acceptance criteria. Explicitly distinguish treatment intended vs treatment actually delivered.
- Identify client version, model requested and resolved revision (UNKNOWN if not available), settings, prompt/tool exposure, object revision, environment, authorized scope, initial state, isolation, reset, fault schedule and budget. List supported and unsupported combinations.
- Specify blocks, randomized allocation, seed policy and pairing. Do not use a deterministic seed as evidence that a remote model is deterministic. Repeated runs are clustered within task/object/client conditions.
- Define one primary estimand (e.g. paired absolute change in verified task success), minimum practical effect, confidence interval method, sample-size justification, multiplicity handling, missing-data policy, exclusions, stopping and safety rules. Do not stop for favorable intermediate results unless an adaptive rule was preregistered.
- Freeze the plan in a reviewed commit before collecting confirmatory data. Amendments receive new versions and a reason; post-hoc analyses are marked exploratory.

## 2. Pilot and screening

First validate fixtures and independent oracle with deterministic positive, negative and missing-evidence cases. Run bounded pilots to estimate discordance/variance, feasibility, time and costs. Choose sample sizes using paired/cluster-aware power or precision simulation with observed variance, minimum effect and target uncertainty; distinguish number of runs, distinct tasks and distinct objects. Use factorial or fractional factorial screening for interactions, document aliasing, and validate shortlisted profiles on held-out tasks and systems.

No arbitrary sample count confers credibility. No paid model calls or access to external artifacts without authorized budget/scope. Incompatible or rejected configurations stay in the execution manifest; do not score them as model errors or silently replace them.

## 3. Execution and data

Assign immutable plan/run/trial/pair/submission identities. Maintain expected vs actual execution records, environmental deviations, fault exercised status and timestamps. Reset fixtures to matched state; isolate credentials, private session logs and evaluation secrets from the tested agent. Use an independently obtained host record and an oracle not derived from agent claims. Record uncertainty instead of inventing internal steps or reasoning.

Keep historical source artifacts unchanged; create new versioned evidence exports. Raw bytes, SHA-256, license, origin, generator revision, redaction policy and retrieval instructions belong in an artifact manifest. Digests do not authenticate origin. Redact secrets and identifying data; keep unauthorized raw logs private. If redaction prevents independent verification, disclose that limit.

## 4. Analysis

Report planned, eligible, executed, oracle-adjudicable, missing, blocked and unsafe outcomes with reasons. The four claim/outcome cells sum to eligible boolean finals; separately report non-adjudicable trials. Preserve success rates with planned denominators and conditional sensitivity analysis for missing data, with explicit populations. An unsupported configuration is operational unavailability, not incorrect model reasoning.

Compare matched conditions using a paired effect estimate and a confidence interval appropriate to paired or clustered observations; use preregistered mixed models or cluster bootstrap where warranted. Separate randomized causal inference from historical/descriptive comparisons. Never pool incompatible studies simply to inflate n. Record oracle disagreements and blinded adjudication where practical.

Report task correctness, intent satisfaction, evidence integrity, authorization, effects, recovery, user burden and resource measures separately. Do not treat proof of delivery as proof of use. Use severity-specific safety constraints as non-compensable gates. Define acceptable risk/latency/cost and practical-effect constraints before optimization; report Pareto alternatives and uncertainty rather than a universal score.

## 5. Replication and publication

Release the frozen plan, runnable fixture, allowed artifact manifest, execution manifest, analysis script, report, negative results and limitations. Independent reviewers run the same cases with a separately implemented oracle where possible, and replicate on held-out tasks/objects. Record disagreements; do not discard counterexamples.

Claims mature through candidate → pilot → confirmatory → independent replication → reviewed applicability decision. Decisions: retain, narrow, revise, reject or insufficient. Promotion of assessment criteria requires separate governance review. Follow [contribution and authorship policy](CONTRIBUTING.md).

## Preregistration checklist

Use the [existing S07 research-run template](../specification/03-assessment/research-run.template.json) for compatible recorded runs. A separate [study-plan template](study-plan.template.json) captures planned factors and trial matrix before execution; it is not a replacement for the existing run schema or validator. Template fields are not evidence and must be populated, reviewed and frozen for real studies.

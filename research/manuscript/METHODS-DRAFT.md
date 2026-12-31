# Agent-Ready Engineering (ARE) — flagship manuscript, methods working draft

**Status:** working notes, not a submitted paper. No author list, pooled estimates or confirmatory claims. A full literature review and contributor review are pending.

Working title: *Agent-Ready Engineering: An Empirical Framework for Software-Side Agent Reliability.*

## Research objective

We investigate the effect of software-side mechanisms on independently verified agent task outcomes, conditional on task semantics, agent client, model, software object and execution environment. The aim is not to rank models or claim that readiness is an intrinsic scalar property of software. A mechanism may help one task population and offer no benefit or add cost elsewhere. We distinguish minimum task-sufficient, constrained-optimal and robust profiles; all are conditional and require independent validation.

## Evidence sources and design

Previous exploratory ARE pilots and developer reports motivate hypotheses. External Radiolaria and RumoKit results remain attributed, with limitations. Deterministic evidence tests validate narrow logical properties under controlled trust assumptions; they are not model sessions. See [evidence inventory](../EVIDENCE-INVENTORY.md) for frozen references and [registry](../STUDIES.md) for candidate comparisons.

For each study, define an experimental unit as an execution with a pinned task, client/runtime, model revision or unresolved alias, software implementation, readiness intervention, environment and reference oracle. Construct matched initial conditions and randomize allocation/order within blocks where feasible. Distinguish treatment specification from observed treatment delivery. Cross tasks, compatible clients/models and independent objects to evaluate transfer; cluster repeated executions within shared tasks and systems. Use ordinary documented engineering baselines in addition to deliberately degraded controls.

The preregistered primary estimand is the absolute change in verified task success (or a study-specific binding/attribution outcome). Set a minimum practically important effect, safety constraints, sample-size or precision rationale, analysis, missing-data handling and stopping rule before confirmatory execution. Pilot variance or discordant-pair estimates inform the sample size; repeated runs of one fixture do not represent independent products.

## Outcomes and evidence

Task correctness, reported success, intent satisfaction, evidence validity, authorization and independently observed effects are separate observations. For eligible boolean finals, publish the complete claim/outcome matrix and report missing, unsupported and non-adjudicable outcomes with their planned denominators. An unavailable model alias is not an incorrect reasoning outcome. Measure clarification omissions and redundant questions, recovery conditional on an exercised fault, calls, latency, and cost. No average quality score compensates for severity-specific unauthorized effects.

Where internal delivery is unobservable, preserve known session-visible source and decision with explicit UNKNOWN_BLACK_BOX delivery and unknown internal use. Independently observed delivery does not establish causal use. Verification receipts must remain attributable to the actual submission rather than byte-identical output alone.

## Analysis and validity

Use paired or cluster-aware estimates and uncertainty intervals aligned with the frozen plan; report multiplicity policy, missingness sensitivity and exploratory versus confirmatory analyses. Compare held-out implementations and tasks, not only repeated seeds. Evaluate efficiency/reliability trade-offs under hard authorization constraints; no universal optimum is inferred. Publish negative and inconclusive results, deviations, verifier disagreement and applicability boundaries.

Threats to validity include synthetic tasks, small exploratory samples, unavailable/unstable model snapshots, client-specific tool exposure, simulator leakage, oracle errors, host trust assumptions, unobserved internal steps, correlated repeats and publication bias. Independent reproduction of deterministic fixtures is evidence for the tested contract semantics, not production reliability, model behavior or host authentication.

## Initial reproducible artifact

The additive [ER-003/004 fixture](../fixtures/evidence-recovery-controls.mjs) checks known session intent with unknown internal delivery and receipt attribution across resume/retry. It uses synthetic byte strings and separately supplied synthetic host/ledger inputs. It does not prove identity authenticity, persistent storage across real restarts, security against malicious trusted hosts, or user task completion in a deployed runtime. The existing shared v0.1 contract and historical vectors remain unchanged.

## Work required before submission

Complete a reproducible literature search and novelty comparison, freeze empirical study plans, validate independent oracles, run budgeted trials, obtain independent replication, review analysis, document all contributors and permissions, and select a venue according to scope and evidence maturity. No contribution, authorship or speaker commitment is assumed.

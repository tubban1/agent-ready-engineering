# Agent-Ready Engineering: Working Whitepaper
> Document ID: ARE-S01
> v0.1.0 | 2026-12-04 | Status: WORKING_DRAFT
> Language: English (canonical). Chinese reading aid: `ARE-S01-whitepaper.zh.md`.

## Abstract
ARE studies the contribution of digital systems to reliable, controlled and verifiable task completion by autonomous agents. Readiness is conditional, not a permanent product label. This working draft proposes a task-scoped quality model, separates enduring system constraints from contingent model and protocol limitations, and specifies a falsifiable research programme. It is not an ISO standard, certification scheme or validated universal maturity scale.

## Research problem
Autonomous agents choose and compose actions dynamically rather than following only a fixed integration script. A system may expose a callable interface yet fail to reveal authoritative state, enforce delegated authority, distinguish acceptance from completion, or enable safe continuation after interruption. These are hypotheses about software-side contributions, not claims that all traditional software is deficient.

## Scope and definition
A digital target S is agent-ready for task T to the extent that its available capabilities, information, effects and evidence support an authorized agent A under environment E, permission P, resource budget B and risk/acceptance specification K. Target identity includes version and configuration. Readiness is a relation R(S,A,T,E,P,B,K), not a universal scalar. Software, interfaces and data are overlapping assessment perspectives. See ARE-S02 and ARE-S03.

## Foundations and model
Intelligence is distinct from access to facts, permission to act, integrity of external state and evidence of effects. An agent with perfect inference still cannot infer an unobserved changing fact in every possible world or obtain authorization by reasoning alone. Discoverability, understandability, executability, controllability, recoverability and verifiability are six candidate attributes; resource efficiency is a conditional cross-cutting measure. Their necessity, sufficiency, independence and completeness remain empirical questions. See ARE-S04.

## Method and evidence
Define goal, permitted effects, acceptance oracle and limits before evaluation; record the target and agent revisions and native observations; compare against meaningful controls. Report unknown, blocked and inapplicable separately from failure; preserve safety holds and uncertainty. Separate product assessment from organizational adoption and from agent capability. See ARE-S05 and ARE-S07.

## Engineering and evolution
Prefer mechanisms that satisfy task requirements, not a particular protocol: authoritative information, bounded operations, policy enforcement, observable state transitions, and appropriate failure handling. MCP is one profile; API, CLI, GUI and data access may be valid. Current resource and model assumptions are explicit and revisable (ARE-S06, ARE-S08).

## Contribution and limitations
ARE aims to specialize existing product, data and quality-in-use concepts for autonomous clients; it must demonstrate incremental validity relative to existing quality frameworks. The 32 MCP and 32 native candidate criteria are separate pilots; the 23 adopter criteria are a separate track. Neither equivalence nor universal certification follows. ARE-S09 maps related ISO publications by topic only. ARE-S10 governs revisions, evidence and withdrawal.

## Falsifiability
Reject or narrow claims when controlled comparisons show no practically meaningful benefit, an attribute is redundant, or counterexamples invalidate its necessity or sufficiency. A future system that provides all necessary properties by default may make separate ARE engineering unnecessary. No predicted timeline is asserted.

## References
Primary project sources: ARE-S02–S10; ARE-ASSESSMENT-SCOPE-v1; current profile catalogs under data/. External references and limitations: ARE-S09. Earlier local whitepaper drafts are not included in this reconstruction unless recovered and verified.

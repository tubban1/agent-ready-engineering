# Foundations and conditional invariants
> Document ID: ARE-S02
> v0.1.0 | 2026-12-04 | Status: WORKING_DRAFT
> Language: English (canonical). Chinese reading aid: `ARE-S02-foundations.zh.md`.

## Vocabulary and logic
An agent is an actor able to select actions toward a goal; a target is a versioned digital resource or bounded composition of resources. A principal is the entity from which authority originates. A task specifies a desired externally checkable outcome and permitted effects; a contract is an enforceable or observable relation among inputs, conditions, effects and results. Normative terms SHALL, SHOULD and MAY express mandatory, recommended and permitted requirements within an explicitly declared ARE profile, not legal obligations.

## Conditional invariants
F1 Information: if two possible states produce indistinguishable observations and require different decisions, correct discrimination is not guaranteed by inference alone. Provide a justified observation path or declare uncertainty.
F2 Action: achieving a change requires an available causal execution path; a description or prediction of the change is not the change.
F3 Authority: ability to act does not imply entitlement. The party enforcing the boundary must distinguish permitted from prohibited effects independently of the agent's claim.
F4 State: when concurrent or interrupted effects can violate a task invariant, the responsible system must enforce or reconcile that invariant; no specific transaction primitive is universal.
F5 Evidence: a claim of completion requires evidence appropriate to the acceptance condition, whose provenance and independence are stated. Transport ACKs alone do not establish external effects.
F6 Irreversibility: no recovery mechanism can universally undo all external effects. For irreversible tasks use prevention, constrained exposure, stop conditions and truthful accounting.

## Derivation limits
These are conditional engineering propositions, not a proof that the six quality attributes form a minimal complete basis. A trusted deterministic workflow may satisfy some through construction. An omniscient agent changes the observation premise; a single atomic local operation changes the concurrency premise. Such cases narrow applicability, not evidence requirements for claims that remain in scope.

## Resource and risk
Cost, time, bandwidth, compute, memory, energy, human attention and external quotas are separate constraints. A zero token price does not make all budgets infinite. Risk constraints are defined by the authorized principal and applicable rules; no optimization can waive them.

## Claim ledger
For every proposed principle record identifier, assumptions, counterexample, observable implication, status and review owner. Classify as logical conditional, observed fact, hypothesis or recommendation. Do not call empirical claims axioms.

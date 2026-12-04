# Agent-Ready Architecture
> Document ID: ARE-P01
> v0.6 | 2026-12-04 | Status: engineering guidance / planning aid
> Language: English (canonical).

## Positioning and boundaries
ARE is software-side, conditional, not a claim that agents are inherently defective. ARE-S01–S04 define research scope and candidate properties. Value first is an adoption decision, not an intrinsic readiness attribute.

## Seven implementation perspectives
1. Client assumptions: record actual agent and host properties, not permanent deficiencies.
2. Resource budgets: measure material constraints, optimize only where justified.
3. State and lifecycle: enforce task invariants across concurrent or interrupted effects using suitable mechanisms.
4. Authority and trust: distinguish capability, delegated permission and independently checked approval.
5. Domain and ingress: separate durable semantics from transport where beneficial; MCP is optional.
6. Evidence: distinguish execution from acceptance and independently verify relevant effects.
7. Operational evolution: test, measure, monitor and revise according to real task evidence.

## Implementation
Use ARE-S08 and ARE-A01. Earlier architecture claims and historical maturity levels are archived, not active assessment requirements. See ARE-S06 for conditions that may invalidate recommendations.

## Premise: value first (Value Gate)
Compare the current task with a script, UI, ordinary integration or no action. Record the real user, baseline, expected value, risk, scope and stop decision. Readiness is separate from the business decision.

## Dimension four: zero trust and the separation of authority and execution
Verify the acting principal, permitted effects, resources, validity and revocation. Use independently verified authorization where required; a model assertion is not proof of consent. Test prohibited actions in an approved fixture. See ARE-S02 and ARE-S08.

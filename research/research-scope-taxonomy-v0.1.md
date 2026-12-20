# ARE Research Scope & Taxonomy v0.1
> PROPOSED / RESEARCH_ONLY · 2026-12-21 · English canonical for this proposal.
> Review companion to ARE-S03/S04/S07 and open research program PR #81; no normative or scoring authority.

## 1. Research scope and unit

Proposed definition: **Agent-Ready Engineering (ARE) is the study and engineering of digital systems and their interaction mechanisms at the agent–system boundary, to enable agents to accomplish intended and authorized tasks reliably, safely, efficiently and verifiably under declared conditions.**

Research question: which system-side mechanisms, relative to credible alternatives and under which conditions, improve independently measured task outcomes? The unit is a bounded task interaction (including a composition of interactions), not a protocol, a model, a tool call or a whole product in isolation. A claim must specify target identity/revision, actor, principal, task, interface and path, initial state, permissions, risk, resources, independent acceptance oracle and evidence boundary. This extends the description in [S03](../specification/01-foundations/ARE-S03-scope.md) without replacing its assessment tuple or its seven admitted target types.

Model ability, human cognition, organization policy and network performance are legitimate explanatory factors or adjacent research areas, not automatically product-readiness properties. Study them when a defined intervention at the agent–system boundary changes a scoped task outcome, or as moderators with explicit attribution. A peer agent is a service/interaction target when consumed by another agent, while its reasoning capability as an actor remains a separate factor. No model-alignment certification, general networking standard, robot safety certification or organizational compliance claim follows.

## 2. Five orthogonal axes (multi-label, not mutually exclusive classes)

| Axis | Question | Representation |
|---|---|---|
| O — Object | What artifact or boundary is changed/observed? | Stable identity, revision, role, primary assessment perspective and secondary tags |
| Q — Quality | What conditional engineering property is being investigated? | S04 attribute, candidate sub-characteristic, observable requirement, counterexample |
| I — Interaction | Through what mechanism or path do actions, information and evidence move? | Interaction surface, application semantics, transport/channel, session/lifecycle, trust/evidence binding |
| X — Conditions | Under what intervention and context? | Treatment, control, unit, workload, actor/client/model, task and initial state, faults, authority, risk, budget |
| Y — Outcomes | What happened, how measured and with what uncertainty? | Oracle, estimand, denominator, evidence status, uncertainty, cost and safety constraints |

One artifact can play several roles. One observation can inform several hypotheses but is counted only once per independent experimental unit. No weighted composite or score conversion. Do not equate a mechanism's presence, observed implementation compliance, a criterion verdict, and a causal improvement in task outcomes.

### O — object roles and scope

Retain S03 SOFTWARE/INTERFACE/DATA as primary assessment **perspectives**, not exhaustive mutually exclusive ontological types. Retain SOFTWARE, INTERFACE, DATA, MCP_SERVER, IT_INFRASTRUCTURE, INTEGRATED_SYSTEM, BUSINESS_WORKFLOW as active target types. The following *research roles* are additive tags, not admission/profile changes:

| Role | Meaning | S03 relationship |
|---|---|---|
| O-SYS | Domain software, service, workflow logic / composition | SOFTWARE; integrated systems and business workflows |
| O-IF | Boundary contracts, adapters, operation schema, UI, interface metadata | INTERFACE; MCP server |
| O-DATA | Data resources, semantics, provenance, freshness, completeness | DATA; may expose an interface |
| O-CHAN | Communication path or protocol implementation, gateway, proxy, message broker | SOFTWARE/IT_INFRASTRUCTURE if implementation is the target; INTERFACE if protocol boundary is measured |
| O-RUN | Runtime/host, persistence, session store, queues, orchestration | SOFTWARE/IT_INFRASTRUCTURE; actor host may instead be a condition |
| O-COMP | Multi-system / multi-agent task graph and delegated service boundaries | INTEGRATED_SYSTEM / BUSINESS_WORKFLOW |
| O-EVID | Evidence store, verifier, trace/receipt producer or collector | SOFTWARE / DATA / INTERFACE per role |

Why O-CHAN is not a fourth peer perspective: an HTTP gateway is software, its API is an interface, its trace is data, and its selected channel is an interaction mechanism. If a gateway is varied, it is O-CHAN; if a gateway remains fixed while transport varies, transport is I/X. If network delay is injected, delay is X; measured latency is Y. Attribute failures to the responsible layer with evidence, not by naming a protocol.

### Q — properties

Use the six S04 candidates: D = DISCOVERABLE, U = UNDERSTANDABLE, E = EXECUTABLE, C = CONTROLLABLE, R = RECOVERABLE, V = VERIFIABLE; F = RESOURCE_EFFICIENCY (cross-cutting). Preserve the S04 definitions and exceptions. Candidate sub-characteristics (not new independently validated axes): reachability/availability (D/E), semantic/data correctness and intent fit (U/E/V), security/privacy/authority (C), fault tolerance and reconciliation (R/C), provenance/observability (V), interoperability/composability (U/E/C/R/V), efficiency (F). Reliability is a conditional distribution of outcomes across attempts/faults, underpinned by multiple Q; it is not synonymous with recovery, nor an additive seventh score. Maintain unresolved/unmapped failure labels; validate necessity, sufficiency, independence, completeness, generalization and incremental validity (S07 RQ1–6).

### I — interaction and communication stack

| Tag | Layer / examples | Distinguish |
|---|---|---|
| I-SURF | Tool API, REST-style API, MCP, A2A, CLI, GUI, SDK, SQL | Interaction surface and contract, not transport; A2A and MCP are alternatives/complements depending on task, not presumed equivalent |
| I-MSG | Application messaging semantics, request/reply, event/subscription, streaming result, job status, error envelope, operation identity | Semantics rather than wire availability |
| I-CHAN | HTTP request/streaming or SSE, WebSocket, process stdio, TCP/UDP/QUIC where relevant | Record actual stack and versions; SSE uses HTTP; TCP/UDP are lower-layer transports, stdio is local IPC; do not compare them as a flat menu |
| I-LIFE | Connection/session continuity, timeouts, retry, cancel, replay, ordering, flow control, correlation | Distinguish request accepted, effect committed, response delivered and observed verification |
| I-TRUST | Authentication, delegated authorization, secure channel, receiver and principal binding, provenance, independent receipt | Transport security does not establish consent or business success |

Definition-level research concerns are protocol-neutral; normatively evaluating a protocol requires the specific external version and applicability, outside this taxonomy. Select the smallest necessary layer to change. E.g., keep application contract and oracle fixed while comparing channels, ensure supported combinations; compare application semantics at fixed channel separately. Avoid requiring a network transport in a local GUI or source-only review. A source-only observation cannot establish runtime reachability or effect.

### X — experimental conditions

Retain research registry factor_policy and S03/S05/S07 records. Explicitly separate T/task (including ambiguity, oracle and task risk); M/model (requested and resolved revision or unknown, settings); C/client (host, policy, tools/context exposure); O/object and revision; I/interaction stack (including protocol version, channel, negotiation, session); H/intervention level and actual delivered mechanism; E/environment (initial state, topology, dependency versions, failure schedule, time, isolation, reset); P/principal/permission and risk constraints; B/resource envelope. Optimization is a decision rule, not a target or observed property. For each trial log planned vs actual factors, supported combinations, blocks/pairs, seed, run/submission and oracle identifiers. Treat unsupported combinations as unavailable, not incorrect reasoning. Distinguish manipulated factors, controlled covariates, moderators and measured outcomes; do not infer causality merely by recording them.

### Y — endpoints and disposition

Predeclare primary estimand and oracle, eligibility/missingness and uncertainty (S05/S07/PROTOCOL). Candidate measures:
- Verified task success / all planned or eligible attempted trials (report both populations and missing separately); answer accuracy and true user intent satisfaction separately, including grounded clarification vs lucky guess.
- Unauthorized effects by severity and logical operation identity; prohibited-action rejection among applicable negative tests; unknown effects not zero. Non-compensable risk constraint.
- Recovery among applicable injected faults, with exercised vs not exercised counts; duplicate/lost effects by logical operation identity, independent readback. Delay/ack loss does not imply failure or success.
- False success and false alarms among appropriate adjudicable populations, claim/outcome 2×2, unknown and missing separately; detection and attribution false match, unknown delivery, evidence completeness; delivery != internal use.
- Latency (end-to-end and layer-specific), calls, bytes (wire vs application), observed tokens, cost, human interventions and clarification burden per attempt and success; report distributions and missing measurements. Availability denominator and workload explicitly stated.
- Interoperability: supported combinations and matched task outcome differences; not just handshake. Composition: final invariant plus per-transition effects; component success insufficient.
- Evidence states PASS/FAIL/BLOCKED/UNKNOWN/NOT_APPLICABLE belong to assessment disposition; they are not scalar task outcome or independent ground truth. Preserve provenance and reviewer independence.

Use paired effects and cluster-aware intervals per S07; no universal threshold, universal optimum, claim of completeness or cross-profile equivalence.

## 3. How the layers work together

Methodology (S01–S10) supplies scoped conditional propositions and candidate quality model. Developer Framework (D01/D02/A01/T templates) chooses object/interaction mechanisms and builds observable tests. Assessment applies assigned active profile to authorized scope (MCP_V55, NATIVE_PILOT; ADOPTER separate offline governance). Benchmark tests candidate causal claims with credible controls and independent oracles. Research programme preregisters trials and proposes updates through S10, not direct changes to criteria. [Crosswalk](taxonomy-crosswalk-v0.1.md) enumerates all current criteria, research interventions and mappings; [audit and revision plan](taxonomy-review-v0.1.md) explains gaps and validation.

Example: lost acknowledgement after a ticket write. O-SYS ticket service, O-IF commit/status contract, O-CHAN path, O-RUN persisted operation identity, O-EVID receipt; Q R/C/V; I-MSG request/receipt, I-CHAN local stdio or matched HTTP, I-LIFE timeout/retry, I-TRUST receipt/principal binding; X same ticket state/permission/client, injected disconnect after commit, independently varied dedup/status; Y exact one intended notification and resolved ticket, independent attribution, recovery, overhead. If commit never occurred the fault was not exercised (v0.3 pilot). This is one task interaction, not five independent observations.

## 4. Status and review gate

Non-normative hypothesis classification; no new criteria or target admission, no active profile changes, no historical reinterpretation. Scope vocabulary may be revised after independent reviewers check coverage, overlap, classification agreement and counterexamples. Any changes to S03/S04, developer contracts, registries, formal assessment or release behavior require a separate reviewed versioned proposal, supported by matched experiments and S10 governance. See the audit for next steps.

# Technology capability matrix

> ARE-ECO-REG-02 | 0.2.0 | 2026-12-22 | PROPOSED / RESEARCH_ONLY / NOT_DEPLOYED
> Baseline ARE `92e8bda76b9e49f6833aea5046bc778a29e4e812`; AEnt `5e2b40e6579c8ef850efa75864584e5634f75611`. Follow-up to [#92](https://github.com/tubban1/agent-ready-engineering/issues/92) and the [seven-document audit](../ECOSYSTEM_ARCHITECTURE.md). English canonical planning, no changes to formal criteria or production.

Technology capabilities are mechanisms, not new quality attributes or approved criteria. Existing six S04 candidate quality attributes and resource efficiency remain independent; the links below are research hypotheses (primary links only), using S08 G01–G08 and existing profile row examples. Refer to [full 87-entry matrix](../COVERAGE_MATRIX.md) for catalog coverage. No invented numerical weights.

| ID / slug | Mechanism / boundary | Candidate ARE link | Reference / limit | Test / dependency |
|---|---|---|---|---|
| T01 interface | capability discovery, semantic schema, API CLI GUI MCP SDK | discoverable/understandable; G01/G02, MCP-L1-V4, NATIVE-INPUT_CONTRACT | actual ARE & AEnt MCP; not a verdict | E03 matched interfaces |
| T02 communication | negotiation, message, event, acknowledgement, wake/resume | executable/recoverable/verifiable; G03/G05/G06, NATIVE-ASYNC_RECOVERY | World2, OWL host; delivery ≠ inference | E02 session event and independent effect |
| T03 identity-trust | actor, provider/source provenance, credentials | controllable/verifiable; G04/G06, MCP-L2-A1, NATIVE-DATA_PROVENANCE | AEnt OAuth, OWL control boundary | signed claims, identity & provenance negatives |
| T04 authorization | delegation, intent, enforcement, revoke | controllable/recoverable; G04/G05, NATIVE-LIMITS_REVOCATION, MCP-L3-A2 | AEnt role and tenant checks, ARE scoped tasks | E04 revoked/denied, no side effect; T03 |
| T05 data-knowledge | complete/fresh/correct data and lineage | understandable/verifiable; G02/G06, NATIVE-DATA_COMPLETENESS | AEnt synthetic source and ARE fallback fixture | E01 independent source, truncation; T01 |
| T06 runtime | durable job, process, session, scheduling and recovery | executable/recoverable; G03/G05, NATIVE-ASYNC_RECOVERY | OWL Runtime and Desktop adapter | E02/E03 host oracle; T02/T04 |
| T07 composition | cross-system critical transitions, ordering, idempotency | executable/controllable/recoverable; G03/G05/G08, NATIVE-INTEROPERABILITY | World2 Event Design geometry/quote; no external workflow proof | E04 duplicate/ack-loss, T01/T02/T04/T06 |
| T08 observability | native state, trace, event correlation | verifiable/recoverable; G05/G06, NATIVE-CORRELATION | shared evidence, OWL reports | E01/E04 independent trace, not truth |
| T09 verification | independent oracle, artifact/effect, review | verifiable; G06/G08, MCP-L2-O2, NATIVE-WRITE_CONTRACT | failure detection and shared evidence | E01 truth/claim matrix; T08 |
| T10 security-resilience | tenant isolation, credential isolation, threat/fault handling | controllable/recoverable; G04/G05, NATIVE-CREDENTIAL_ISOLATION | AEnt auth source, not tested complete | migration security tests; T03/T04/T06 |
| T11 resource-management | budget, quotas, context, latency | resource efficiency, G07, MCP-L2-X4, NATIVE-RESOURCE_CONTEXT | existing catalog limits | E06 measured resources per attempt/success |
| T12 physical-execution | digital-actuator boundary and sensor evidence | controllable/verifiable/recoverable; G04–G06 | World2 Event Design/OWL physical interface only | E08 isolated digital twin, qualified physical oracle |

Overlaps are explicit: identity identifies actor; authorization determines entitlement; security tests threat boundary; observability collects records; verification adjudicates evidence; runtime executes; communication delivers/activates; composition governs combined task. A single observation can support multiple claims without counting as independent replications. Unmapped failures remain visible. No separate technical product until actual reuse and owner demand.

Reference pin readback (GitHub main at audit): World2 public simulation `86090f3aa13bb8e103d434b935c66676be9e3a6d`, OWL Runtime `6bd0a0d320af53c261e67448b03f9af75a4695b2`, OWL Desktop `66f72c3bee0ccb4eca126437938c018544012502`, Event Design `b541ead6a2052dc60450ca3a8c1b0002409be06b`. Prior ECO-01 contains documentary blob evidence; recorded main heads do not independently validate behavior or bind current deployments. Private reference implementation details omitted.

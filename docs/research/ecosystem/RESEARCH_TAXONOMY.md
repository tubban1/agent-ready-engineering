# Research Taxonomy — Orthogonal Axes

> ARE-ECO-03 | v0.1.0 | 2026-12-22 | WORKING_DRAFT / RESEARCH_ONLY / NON-NORMATIVE
> Audit baseline: [ARE main cde619d8c763](https://github.com/tubban1/agent-ready-engineering/tree/cde619d8c763924cb7eb56ed535ccb6833281c27). English canonical planning document; no profile, score, certification or release changes.

## Canonical structure
Extend the indexing (not the definition) in S03/S04. A row identifies one experiment and may have multiple tags on each axis; no composite score.

| Axis | Values / operational definition |
|---|---|
| O — object | SOFTWARE, INTERFACE, DATA; existing targets MCP_SERVER, SOFTWARE, INTERFACE, DATA, IT_INFRASTRUCTURE, INTEGRATED_SYSTEM, BUSINESS_WORKFLOW. Pin version and configuration. |
| Q — property | DISCOVERABLE, UNDERSTANDABLE, EXECUTABLE, CONTROLLABLE, RECOVERABLE, VERIFIABLE; RESOURCE_EFFICIENCY cross-cutting. Keep UNMAPPED. |
| M — interaction mechanism | M1 catalog/discovery, M2 semantic contract, M3 invocation/execution, M4 authority/trust, M5 durable state/recovery, M6 observation/oracle, M7 budget/pagination, M8 change/composition; tags are research indices corresponding broadly to G01–G08, not rules. |
| C — experimental conditions | Target/revision, task/predicate, agent/model alias & host version, prompt/config, environment, permission/risk, initial state, budget, fault/trigger, transport (MCP, HTTP, CLI, GUI, SDK, SQL, files, message/event), model availability, operator/reviewer, run/pair/cluster identifiers. |
| Y — results | Verified task completion, prohibited effects by severity, safe recovery conditional on exercised fault, claim/outcome agreement, resources per attempt/success, human interventions, evidence coverage, inter-rater agreement; report denominator/missingness. |
| D — domain overlay | runtime/desktop, digital service/data, inter-system communication, integrated workflow, enterprise adoption, education/research/creative, public service/cyber-physical candidate. Not an evidence profile. |
| E — evidence class | source observation, deterministic fixture, actual native execution, real agent with independent oracle, external reported, independent replication; private-by-default raw logs. |
| A — assessment role | product/adopter; PROJECT_SELF/ARE_INDEPENDENT; independent reviewer separate. |

## Mechanism boundaries
Communication: distinguish discovery/negotiation, authentication and delegation, message semantics, delivery/acknowledgement, dispatch, execution, status, result and readback. In long-lived communication separately record new session, resumed session, wake of waiting session, and delivery only. The last is not wake. A2A is a candidate interaction mechanism alongside MCP and other carriers, neither required nor interchangeable; compare same task & policy. A source-only code path does not prove a wake occurred.

## Orthogonality and overlapping evidence
- Discovery versus semantics: locating a valid operation versus correctly interpreting one; same catalog artifact, two outcomes.
- Execution versus verification: state transition versus warranted observation; separate actual effect and claim.
- Control versus recovery: prevent forbidden state versus reconcile an interrupted permitted operation; maintain one observation with multiple tags.
- Resource cost versus quality: varying budgets can change outcome; do not call token cost absolute quality.
- Data correctness/privacy/security/reliability/interoperability: retain relevant existing quality constructs; map to task-specific observable properties or UNMAPPED, not forced into six.
- Adopter and enterprise: owner authority, adoption decision and organizational policy do not measure software execution. Link reports, never merge grades.

## Research record example (illustrative only)
O=INTEGRATED_SYSTEM, secondary INTERFACE+DATA; Q=RECOVERABLE+VERIFIABLE; M=M5+M6; C=synthetic two-system ticket, ack-loss fault after commit, fixed permission & model/host; Y=one actual effect, receipt reconciliation, false-success; E=planned; D=inter-system. If no commit occurred, fault is not exercised. A separate denied-write case cannot prove successful business action. Use existing S07 JSON template and supplemental planning metadata in the run manifest, not a production schema change.

## Existing research parameters and stress tests
F1–F6 from S02: indistinguishability, causal execution, authority, interruption/concurrency, acceptance, irreversible effects. H1–H6 from S06: resource scarcity, imperfect interpretation, unreliable/changeable state, separate authority, accountability evidence, incremental utility. Cross H1/H2 with cheaper models/large context, H3 with atomic state, H4 with public synthetic reads, H5 with authoritative oracle and H6 with mature baselines. If effects disappear or reverse, narrow or retire. No invented universal maturity scale.

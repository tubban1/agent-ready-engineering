# ARE assessment scope (working taxonomy)
> v1.0.0 | 2026-12-04 | English canonical
Status: experimental engineering implementation, not a certification standard.

ARE evaluates software-side readiness for an identified agent task under a specified version, environment and authorized execution boundary. Software, interfaces and data are primary dimensions. Agent ability and organizational adoption are separate variables.

| Target type | Primary dimension | Evidence profile |
| --- | --- | --- |
| MCP server | Interface | MCP_V55 (source-only is native pilot) |
| Software | Software | NATIVE_PILOT |
| Interface (API, CLI, SDK, GUI, SQL etc.) | Interface | NATIVE_PILOT |
| Data (database, file, dataset, data service) | Data | NATIVE_PILOT |
| IT infrastructure | Software/system | NATIVE_PILOT |
| Integrated system | Software/system | NATIVE_PILOT |
| Business workflow | Software/system | NATIVE_PILOT |

Task-specific dimensions may overlap. The six proposed readiness attributes (discoverable, understandable, executable, controllable, recoverable, verifiable) and resource efficiency are research constructs, not validated universal criteria.

MCP_V55 retains the existing 32 product pilot criteria and strict evidence v5.5. The 32 native criteria are experimental transport-neutral candidates, not empirically equivalent to MCP criteria. Native evidence must contain actual native observations and independent references; no synthetic protocol evidence. Native reports are private, provisional and require safety and human review. Source-only review cannot establish runtime readiness. GUI evidence interpretation and native end-to-end agent goal verification are not yet validated. The 23 adopter criteria remain an offline pilot, separate from both product profiles.

PROJECT_SELF and ARE_INDEPENDENT describe evaluator mode; neither confers independent reviewer verification. Manual evaluation does not require a public endpoint. Only automatic internal MCP batch intake requires verified public discovery. Local/manual targets execute in an authorized host, not on the ARE server.

Public entry: https://are.world2.co/mcp. Read are_get_assessment_scope, are_get_criteria, are_assessment_guide; begin a scoped private product task, read its evidence contract, validate and submit once. Historical cases preserve original criteria and findings; no legacy score translation or automatic publication.

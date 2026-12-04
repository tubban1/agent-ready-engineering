# Agent-Ready Engineering (ARE)
> Language: English (canonical). Chinese reading aid: `README.zh.md`.

Version: 0.20.0 (2026-12-04; working specification and research infrastructure; no certification).

ARE studies software-side contributions to authorized, reliable and verifiable task completion. Readiness is task-, agent-, version-, environment-, authorization-, resource- and risk-conditioned. Software, interfaces and data are overlapping perspectives.

## Start here
Read the working whitepaper and foundations (S01–S04), methodology and limitations (S05–S07), engineering guidance (S08), ISO mapping (S09), and governance (S10). Existing planning documents are implementation aids, not universal requirements. See [current scope and evidence profiles](docs/standards/ARE-ASSESSMENT-SCOPE-v1.md).

## Document index
| ID | File | Content |
| --- | --- | --- |
| ARE-S01 | `specification/01-foundations/ARE-S01-whitepaper.md` | Agent-Ready Engineering: Working Whitepaper |
| ARE-S02 | `specification/01-foundations/ARE-S02-foundations.md` | Foundations and conditional invariants |
| ARE-S03 | `specification/01-foundations/ARE-S03-scope.md` | Scope, boundaries and assessment object taxonomy |
| ARE-S04 | `specification/02-quality-model/ARE-S04-quality-model.md` | Candidate readiness quality model |
| ARE-S05 | `specification/03-assessment/ARE-S05-methodology.md` | Assessment methodology and evidence contract |
| ARE-S06 | `specification/01-foundations/ARE-S06-assumptions-limitations.md` | Assumptions, failure conditions and future scenarios |
| ARE-S07 | `specification/03-assessment/ARE-S07-empirical-validation.md` | Empirical validation and falsification protocol |
| ARE-S08 | `specification/04-engineering/ARE-S08-engineering-guidelines.md` | Long-lived engineering guidelines |
| ARE-S09 | `specification/03-assessment/ARE-S09-iso-mapping.md` | Relationship to international standards and gap register |
| ARE-S10 | `specification/05-governance/ARE-S10-specification-governance.md` | Specification governance, claims and archival policy |
| ARE-P01 | `principles/ARE-P01-agent-ready-architecture.md` | Positioning and boundaries of Agent-Ready Engineering, the value premise, seven architecture dimensions |
| ARE-P02 | `principles/ARE-P02-agent-native-interface-design.md` | Agent-native interface design and principles 1–12 |
| ARE-R01 | `references/ARE-R01-tool-calling-mcp-code-mode.md` | Engineering distinctions between Tool Calling / MCP / Code Mode / A2A |
| ARE-R02 | `references/ARE-R02-agent-ready-industry-landscape.md` | Industry sources on Agent-Ready, source reliability and practices adopted |
| ARE-R03 | `references/ARE-R03-glossary.md` | English–Chinese glossary (English terms are canonical); the only bilingual file |
| ARE-A01 | `adoption/ARE-A01-agent-ready-implementation-checklist.md` | Implementation checklist: P0 Value Gate → P8 value review, with acceptance criteria |
| ARE-A03 | `adoption/ARE-A03-project-reference.md` | Referencing this repository from new or existing projects with minimal intrusion |
| ARE-T00 | `adoption/templates/README.md` | Template overview and how the deliverables connect |
| ARE-T01 | `adoption/templates/ARE-T01-value-card.md` | Value Card (P0) |
| ARE-T02 | `adoption/templates/ARE-T02-capability-matrix.md` | Capability Matrix (P1) |
| ARE-T03 | `adoption/templates/ARE-T03-operation-contract.md` | Operation Contract (P2–P3) |
| ARE-T04 | `adoption/templates/ARE-T04-authorization-matrix.md` | Authorization Matrix (P4) |
| ARE-T05 | `adoption/templates/ARE-T05-eval-report.md` | Eval Report (P5 / P7) |
| ARE-T06 | `adoption/templates/ARE-T06-value-review.md` | Value Review (P8) |
| ARE-T08 | `adoption/templates/ARE-T08-scenario-screening.md` | Scenario Screening (P0, many candidates) |
| ARE-T09 | `adoption/templates/ARE-T09-portfolio-report.md` | Portfolio Report and Roadmap (each assessment round) |

## Repository structure
- `specification/`: working specification, foundations, quality, assessment, engineering and governance.
- `principles/`, `adoption/`, `references/`: engineering aids and background.
- `data/`: versioned machine-readable catalogs; `mcp/`, `functions/`, `api/`: implementation.
- `docs/standards/`, `docs/operations/`: operational contracts and release records; `docs/prompts/`: execution guidance.
- `docs/cases/`, `public/evidence/`, `docs/research/`, `benchmark/`: evidence and research, not automatically normative.
- [archive/](archive/README.md): retired and superseded snapshots, excluded from active assessment.

## Current service and assessment
Canonical service: https://are.world2.co/mcp. Public catalog and profiles are token-free; private submissions use scoped one-time tokens. Manual assessments allow local/native targets without public endpoints; public verified MCP is an internal automatic batch rule. MCP V5.5 (32), Native Pilot (32), and Adopter Pilot (23) are distinct experimental configurations. No historical score conversion. Read are_get_assessment_scope and are_get_criteria before assessing.

## Validation
Run `python scripts/are_specification.py check` and `python -m unittest discover -s scripts -p test_are_specification.py`. See [research run template](specification/03-assessment/research-run.template.json). The offline validator does not grant official findings or certification.

## Governance
English controls; Chinese is informative. Stable IDs, explicit version/status, and historical evidence immutability are required. See ARE-S10. Existing operational processes: [evaluation/publication SOP](docs/standards/ARE-EVALUATION-PUBLICATION-SOP-v1.md), [evaluator modes](docs/standards/ARE-EVALUATOR-MODES-v1.md), [calendar scheduler](docs/standards/ARE-CALENDAR-OPS-SCHEDULER-v1.md), [prompts](docs/prompts/README.md).

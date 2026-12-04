# Agent-Ready Engineering (ARE)
> 中文阅读版：非规范｜对应英文版：`README.md` EN v0.20.0

版本：0.20.0（2026-12-04，工作规范与研究基础设施，非认证）。ARE 研究软件侧对授权、可靠、可验证的智能体任务执行的贡献；按目标版本、Agent、任务、环境、权限、资源和风险评估。软件、接口、数据是可重叠视角。

## 阅读入口
先读 S01–S04 白皮书、基础及模型，S05–S07 方法、局限和实验，S08 工程指南、S09 ISO 对照、S10 治理。现有工程辅助不等于通用强制要求。参见[现行评估范围](docs/standards/ARE-ASSESSMENT-SCOPE-v1.md)。

## 文档索引
| 编号 | 文件 | 内容 |
| --- | --- | --- |
| ARE-S01 | `specification/01-foundations/ARE-S01-whitepaper.zh.md` | ARE 白皮书 |
| ARE-S02 | `specification/01-foundations/ARE-S02-foundations.zh.md` | 理论基础与条件性不变量 |
| ARE-S03 | `specification/01-foundations/ARE-S03-scope.zh.md` | 研究范围与评估对象 |
| ARE-S04 | `specification/02-quality-model/ARE-S04-quality-model.zh.md` | 候选就绪度质量模型 |
| ARE-S05 | `specification/03-assessment/ARE-S05-methodology.zh.md` | 评估方法与证据规范 |
| ARE-S06 | `specification/01-foundations/ARE-S06-assumptions-limitations.zh.md` | 理论前提、失效条件与未来情景 |
| ARE-S07 | `specification/03-assessment/ARE-S07-empirical-validation.zh.md` | 实证验证与证伪方案 |
| ARE-S08 | `specification/04-engineering/ARE-S08-engineering-guidelines.zh.md` | 长期工程指南 |
| ARE-S09 | `specification/03-assessment/ARE-S09-iso-mapping.zh.md` | 国际标准映射与差距登记 |
| ARE-S10 | `specification/05-governance/ARE-S10-specification-governance.zh.md` | 规范治理、主张及历史归档 |
| ARE-P01 | `principles/ARE-P01-agent-ready-architecture.zh.md` | Agent-Ready Engineering 的定位与边界、价值前提、架构七个维度 |
| ARE-P02 | `principles/ARE-P02-agent-native-interface-design.zh.md` | 面向 Agent 的接口设计理念与原则 1–12 |
| ARE-R01 | `references/ARE-R01-tool-calling-mcp-code-mode.zh.md` | Tool Calling / MCP / Code Mode / A2A 的技术区别 |
| ARE-R02 | `references/ARE-R02-agent-ready-industry-landscape.zh.md` | 行业中 Agent-Ready 相关资料、来源可信度与已吸收的做法 |
| ARE-R03 | `references/ARE-R03-glossary.md` | 中英术语表（英文为正式术语），唯一的中英对照文件 |
| ARE-A01 | `adoption/ARE-A01-agent-ready-implementation-checklist.zh.md` | 实施 Checklist：P0 价值关卡 → P8 价值复盘，含验收标准 |
| ARE-A03 | `adoption/ARE-A03-project-reference.zh.md` | 在新 / 已有项目中低侵入引用本知识库 |
| ARE-T00 | `adoption/templates/README.zh.md` | 模板总览与交付物之间的关系 |
| ARE-T01 | `adoption/templates/ARE-T01-value-card.zh.md` | 价值卡片（P0） |
| ARE-T02 | `adoption/templates/ARE-T02-capability-matrix.zh.md` | 能力矩阵（P1） |
| ARE-T03 | `adoption/templates/ARE-T03-operation-contract.zh.md` | 操作契约卡（P2–P3） |
| ARE-T04 | `adoption/templates/ARE-T04-authorization-matrix.zh.md` | 授权矩阵（P4） |
| ARE-T05 | `adoption/templates/ARE-T05-eval-report.zh.md` | 评测报告（P5 / P7） |
| ARE-T06 | `adoption/templates/ARE-T06-value-review.zh.md` | 价值复盘（P8） |
| ARE-T08 | `adoption/templates/ARE-T08-scenario-screening.zh.md` | 场景筛选表（P0，多个候选场景） |
| ARE-T09 | `adoption/templates/ARE-T09-portfolio-report.zh.md` | 组合报告与路线图（每轮评估） |

## 目录与现行评估
`specification/` 为工作规范；`principles/`、`adoption/`、`references/` 为工程辅助；`data/` 是机器目录；`mcp/`、`functions/`、`api/` 是实现；`docs/standards/`、`docs/operations/` 是运行契约及记录；`docs/cases/`、`docs/research/`、`benchmark/` 是证据和研究。[archive/](archive/README.md) 为历史归档。

正式入口 https://are.world2.co/mcp。公开目录无须任务 Token，私有提交需一次性授权。人工评估允许本地或原生目标，不要求公网地址；只有内部自动 MCP 批量领取要求已验证公网发现。32 项 MCP、32 项 Native、23 项采用方为独立试验配置，不转换旧评分。先调用 are_get_assessment_scope 和 are_get_criteria。

运行 `python scripts/are_specification.py check` 与 `python -m unittest discover -s scripts -p test_are_specification.py`。离线研究校验器不产生正式报告或认证。英文唯一规范，中文仅辅助。历史结果不改写；治理详见 S10。

## 运行指南
[现行运行文档索引](docs/standards/README.zh.md)；[评估生命周期 v2](docs/standards/ARE-EVALUATION-PUBLICATION-SOP-v2.zh.md)；旧流程与原始报告保留为历史记录。

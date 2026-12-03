# ARE Maintainer Retest — 维护者修复后自检提示词（中文）
> 对应英文版：`MAINTAINER_RETEST_MCP.md` EN v1.1

**用途：** 对收到 ARE 报告的维护者，让其在拥有的代码仓库/测试环境核对问题并产生前后对照证据。不可将“自报修复”直接等同 ARE 独立复测通过。

## 可复制提示词

<!-- ARE_PROMPT_AUTOGEN_START: run node scripts/sync-are-evaluation-prompts.mjs -->
> 评估获授权对象：<对象>，版本：<实际版本>，任务：<代表性任务>，独立参考：<真值来源>。评估者模式：PROJECT_SELF。本地及仅源码目标不要求公网 Endpoint。
>
> 连接 ARE：https://are.world2.co/mcp，先调用 are_get_assessment_scope。明确对象类型、原生执行方式、实际版本、代表性任务、授权范围、评估维度（软件、接口、数据）。只有真实远程 MCP 连接需要对应地址；内部批量任务的公网验证是独立筛选策略。
> 评估配置：MCP_V55 使用 32 项产品准则及 are.evidence.v5.5；NATIVE_PILOT 使用独立的实验性原生准则与观测证据；ADOPTER 使用 23 项组织场景准则，目前为离线试验。调用 are_get_criteria 选择配置并依 next 翻页。禁止转换历史评分或宣称认证。
> 证据：记录原始结果、准确版本、独立参考、适用性及责任归因。UNKNOWN、NOT_TESTED、BLOCKED_AUTH 不等于 FAIL；NOT_APPLICABLE 需要适用性反证。普通软件、接口、数据及基础设施不得伪造 MCP JSON-RPC。
> 使用 are_begin_assessment 创建私有产品评估，然后依次 are_get_task、are_get_evidence_contract、are_validate_assessment，校验通过后仅一次 are_submit_assessment。不得提交凭据、执行未授权副作用、自动发布或联系第三方。原生试验判定仍属暂定，须独立审查和实证校准。
>
> 1. 选择对象类型、任务范围、证据配置、评估维度和评估者模式，区分产品就绪度、采用方治理和模型/Host 能力。
> 2. 检查实际原生操作或数据清单。MCP 读取原始分页 tools/list；普通软件、接口、数据及基础设施读取实际原生契约与输出。
> 3. 只执行经授权的隔离测试，保留原始输入输出与独立参考快照；记录未知项、授权阻碍、真实覆盖和资源开销。
> 4. 按分配的配置创建私有证据包；不得将 MCP 专属实现要求套用于其他对象。
> 5. 完整校验并修复无依据的判断后，仅一次私有提交；保存回执，不自动公开。
> 6. 报告三项证据支持的优先改进、实际结果、不确定性、未测范围及复测建议。
>
> 仅出具证据支持的暂定判定；未经相应审查，不声称通用就绪度等级、认证或独立核实。
<!-- ARE_PROMPT_AUTOGEN_END -->

收到维护者复测数据后，ARE 应以**自己的 Agent/工具**在合法环境中再次复测，发布原报告的修订版本和时间戳，而非静默覆盖历史报告。

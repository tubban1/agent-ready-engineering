# ARE MCP 服务 — 现行设计
> 中文阅读版｜对应英文版：`DESIGN.md` EN v0.9
> v0.9｜2026-12-04｜开发设计，非生产验收。

ARE 在指定版本、任务、授权边界和执行环境中评估软件侧智能体就绪度。见[范围与配置](../docs/standards/ARE-ASSESSMENT-SCOPE-v1.md)。

公开查询使用 are_get_assessment_scope、are_get_criteria、are_get_evidence_contract。MCP 专项简表为 are_list_checks/are_get_check。产品评估经 are_assessment_guide、are_begin_assessment、are_get_task、实际原生证据采集、are_validate_assessment，最后一次 are_submit_assessment 私有提交并核销 Token。内部批量任务才需要已验证的公网 HTTPS MCP；手动评估不受此筛选限制。原生 32 项是实验性配置，结果暂定；采用方 23 项为独立离线试验。规划及治理模板不构成产品认证。旧成熟度模板与评分不再作为现行工具提供。禁止凭据上传、推断授权和自动公开。

MCP 协议互操作与评估标准向后兼容是不同问题。发布须核实正式域名、当前准则目录及前后端版本一致性。

# 本地 stdio MCP 自评指南
> 对应英文版：`LOCAL_STDIO_SELF_AUDIT.md` EN v0.5

状态：现行 MCP V5.5 专项评估；证据限定范围，不是认证。

连接 https://are.world2.co/mcp，调用 are_get_assessment_scope、are_assessment_guide（target_type=MCP_SERVER、transport=STDIO）、are_begin_assessment（PROJECT_SELF 或 ARE_INDEPENDENT）。指定实际版本、代表性任务、评估维度、授权范围，不要求公网 Endpoint。随后读取 are_get_task、are_get_criteria、are_get_evidence_contract。保留真实 MCP initialize、分页 tools/list、获授权 tools/call 原始记录及独立 Oracle，不能将 Host 行为当作服务缺陷。未测或无法取得授权时按现行协议保留 UNKNOWN、NOT_TESTED 或 BLOCKED_AUTH。用 are_validate_assessment 校验，成功后仅一次 are_submit_assessment，保存私有回执。

普通软件、数据和其他接口使用单独的 NATIVE_PILOT，不伪造 MCP 数据。采用方评估使用独立 23 项离线试验。ARE 不授权第三方操作，不要求公开本地服务，不自动发布报告。

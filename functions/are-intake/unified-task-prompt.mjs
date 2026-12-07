// Canonical prompt generator for all ARE Tasks stages. No product- or country-specific logic.
// Keep the full V5.5 formal task contract unchanged; preflight is a bounded stage, never a competing standard.
function formalPrompt(task,secret,plan){
 const endpoint=task.plan_snapshot?.runtime_endpoint||'NOT_SCREENED';
 const plannedAuth=task.plan_snapshot?.auth_mode||'UNKNOWN';
 const official=task.plan_snapshot?.source_kind==='OFFICIAL_PROVIDER';
 const sourceDescription=official?'官方托管 MCP 来源：'+task.plan_snapshot.official_source_url:
   '源仓库：https://github.com/'+task.repository_key;
 return 'ARE 独立 MCP 全面评测（私人研究，不允许自行公开）\n\n'
 +(official?'项目：'+task.plan_snapshot.official_display_name+'\n':'')
 +'ARE MCP：https://are.world2.co/mcp\n'
 +sourceDescription+'\n'
 +(official?'身份类型：OFFICIAL_PROVIDER；内部任务编号 '+task.repository_key+' 不代表 GitHub 仓库。\n'
   +'源码未公开时必须使用 source_revision:HOSTED_SOURCE_NOT_ATTESTED、source_binding.verified:false，并保存官方来源和实际 serverInfo / 原始工具 Trace；不可伪造 SHA。\n'
   +'提交时 report.target.source_kind:OFFICIAL_PROVIDER 且 report.target.official_source_url 必须与任务官方来源一致。\n':'')
 +'目标 MCP Endpoint：'+endpoint+'\n'
 +'Endpoint 状态：ARE 项目筛选库提供，仍须通过实际连接与源码/部署证据核实；不能默认仓库等于线上部署。\n'
 +'预期传输：'+(endpoint.startsWith('https://')?'Streamable HTTP（以实际 initialize / tools/list 握手为准）':'待发现 / 已验证隔离本地运行')+'\n'
 +'预期认证：'+plannedAuth+'；如需 OAuth，Agent 必须主动用宿主 MCP OAuth 客户端在用户浏览器打开服务商官方授权页。OAuth 不需要 ARE 页面批准；Agent 直接打开服务商官方授权页，用户只在服务商页面决定登录、同意或取消，ARE 不接收凭据。\n'
 +'唯一测试 Token：'+secret+'\n'
 +'任务 ID：'+task.id+'；测试员：'+task.assignee_id+'\n'
 +'预计预算：'+plan.estimated_minutes+' 分钟；初始估计工具数：'+plan.tool_count+'。\n\n'
 +'执行步骤：\n'
 +'1. 连接 ARE MCP，调用 are_get_task({task_token:本任务Token})，读取正式任务、Endpoint、授权、32 准则模板及可复用的证据要求。\n'
 +'2. 先调用 are_get_evidence_contract({task_token}) 获取完整 V5.5 严格证据 JSON 契约、逐条 applies_when、pass_if.metric、minimum_samples、原始 Trace/Oracle 示例和所需字段，不要克隆 ARE 源码或探测隐藏字段猜格式。然后用 are_get_criteria({task_token,offset:0/8/16/24}) 读取 32 项原文；固定源码 SHA、Endpoint、服务和 Agent 版本、传输类型、授权环境。\n'
 +'2a. 必须完整准备被测 MCP 的运行环境：先确认该 MCP 是否已在当前 Agent 宿主安装或连接，读取维护者官方安装/连接说明并固定版本。若远程 HTTPS MCP 未连接，主动使用当前宿主的原生 MCP 管理器新增 Endpoint、完成 initialize 与 tools/list；需要认证时优先宿主原生 OAuth，不要临时自建 localhost 回调绕过客户端。若是 STDIO MCP，检查官方依赖与安装命令，在项目允许的独立隔离目录安装/启动版本固定、可审查的依赖；不得执行来历不明的远程脚本、全局覆盖共享包或新建 worktree。任何改动前建立 setup_manifest，记录原有配置快照、此前是否安装、此次独占新增的配置项/路径及依赖。若安装受权限、空间或宿主能力阻塞，记录 SETUP_FAILED/HOST_UNSUPPORTED 为环境阻塞并继续安全测试，不得把宿主失败作为 MCP 产品 FAIL。\n'
 +'3. 对每个原生工具逐项规划安全正向/异常/边界测试与独立 Oracle。所有已筛选的公开 HTTPS MCP 均可先匿名尝试 are_capture_readonly（tools/list，或元数据明确只读且经用户授权的 tools/call）。即使筛选 auth_mode 为 UNKNOWN/OAUTH/API_KEY，也不能预设公开目录必须登录；401/403 时再交由 Agent 宿主走官方认证。大于 24KB 的结果返回 capture_id 引用，原始字节由 ARE 私有保存；不要把大 Trace 粘进提示词。({task_token,method:tools/list 或 tools/call,tool_name,arguments,user_authorized:true}) 直接获得 ARE 服务端采集的原始响应与 capture_id。OAuth、STDIO 和其余工具由 Agent 在实际获授权的本地/客户端环境测试，保存原始 JSON-RPC 请求、响应与时间戳；服务端不接受任意 URL、账号凭据或写操作代理。每项工具必须单独记 PASS、FAIL、BLOCKED_AUTH、BLOCKED_ENVIRONMENT、BLOCKED_DESIGN、UNKNOWN、NOT_TESTED 或 NOT_APPLICABLE；实际尝试、非错误响应、授权拒绝和独立语义评分分别统计。业务层明确授权拒绝使用 TOOL scope，不得将已观察的授权失败改成 NOT_TESTED 来迎合校验器。单个业务错误不能推断整个端点均未授权；没有执行不能算成功。\n'
 +'4. AUTHENTICATION IS A REQUIRED ACTIVE STEP FOR BOTH OAuth AND API_KEY. At the first protected-tool challenge register the actual mechanism via are_request_authorization. For OAuth immediately invoke host-native MCP OAuth connect/reconnect and OPEN the official provider consent page in the human browser. For API_KEY, first check securely preconfigured host credentials; if absent, inspect official provider docs and proactively OPEN the official account/login/API-key setup page in the human browser, inviting the user to configure credentials in the secure host environment. Never ask for keys in chat or ARE. Do not create accounts, spend money, or make external writes without human authorization. Do NOT simply classify protected tools BLOCKED_AUTH and submit partial without giving the user a real official provider-side opportunity. After actual host navigation or presenting a verified provider link, call are_record_provider_handoff START with auth_scheme, host_action, provider_url, source_url, real host_action_ref and note. After an actual provider/user/host outcome, call FINISH with outcome, outcome_ref and note. WAITING_FOR_USER cannot be finalized. With absent host browser access present only a verified official provider link, record the limitation and user-visible action. The RFC 9728 /.well-known/oauth-protected-resource metadata address is machine-readable, NOT the actual provider login or consent page. USER_DECLINED cannot be declared by the Agent as unverified text. Do not invent a refusal by the user. If the host has no trustworthy native user outcome, checkpoint and keep the task open until the user completes a real provider flow, or report a documented technical host/provider blocker. Before signup, email verification, invitations, messaging or payments, ask for real user permission in the host; example.com addresses are NOT permission. Without trusted user-event evidence, ARE cannot certify external account, messaging or payment successes. Legacy ARE GRANTED means the auth challenge is recorded, NOT provider consent. Each tool PASS needs an Oracle showing independent evaluated_upstream/oracle_upstream lineage and coverage. Windowed forecasts and time-series aggregates must include an original timestamped reference snapshot, count the expected and observed time slots and show there are no gaps. A missing day can never PASS just because scalar values match. Record observed endpoint, request time, serverInfo and input-schema hashes; never equate schema hashes with deployed Git code. Add new dated replays instead of modifying historical criteria verdicts. Only native successful authenticated MCP calls prove protected tool execution. Separate human permission remains required for account creation, payments and destructive operations.\n'
 +'4a. 授权/连接结束后必须做 SMOKE TEST：在 Agent 宿主真实执行 MCP initialize、完整分页 tools/list，并调用至少一个明确允许的安全工具，验证原始请求/响应和可用结果。只有真实成功的受保护工具调用才能证明 OAuth 成功；配置已保存、HTTP 200 或 ARE 的 GRANTED 都不能算工具测试 PASS。拒绝授权时保留 BLOCKED_AUTH，不能假造连接成功。\n'
 +'5. 对失败按事实判断授权、环境、工具契约/状态或业务结果是否不符；保留最小可复现步骤、请求、响应、错误、前后状态、版本、原始 Trace/截图。仅安全可回滚时最多重试 2 次；同一操作阻塞 10 分钟则报告现状与不确定性，继续剩余工具。\n'
 +'6. 每完成一组工具或遇到阻塞，调用 are_checkpoint 保存工具覆盖、阻塞、已用时间和可恢复进度；不要把检查点当成最终提交。\n'
 +'7. 只能从真正的 HTTP/STDIO MCP 抓包形成 trace：content 是含 protocol:mcp.raw-observation.v1、observed_at、endpoint、transport、request 与 response 的 JSON 字符串，且保留真实 JSON-RPC id、输入与输出。绝不把摘录、手算预测或复制后的结构冒充原始工具响应。使用 ARE 自动抓包则原样附上 capture_id、content、sha256；Agent 本地抓包必须注明为待独立核验。Oracle 必须含单独来源 source、method_description、expected/actual、comparison，以及 trace_ref 和在该原始响应中提取实际值的 actual_pointer。每个内容计算真实 SHA-256，所有证据有稳定 id、kind、provenance。\n'
 +'8. 严格对照每项 applies_when 与 pass_if：test_metadata.applicability_facts 每个真假事实都指向真实证据；无法证明适用性用 UNKNOWN/NOT_TESTED，不可凭项目只读或工具数量猜 NOT_APPLICABLE。PASS/FAIL 的 observation.metric 必须等于准则的 pass_if.metric，value 要符合或违反其 op/value，samples 至少达到 minimum_samples。Agent 任务需要实际连续工具调用的 raw trace 引用和外部独立 Oracle。源码转发代理或 README 指向 Endpoint 不能证明线上部署的源码版本；缺少可信构建证明应写 source_binding.verified=false 并说明局限。使用 evidence_protocol:are.evidence.v5.5 与 report.schema:are.assessment.result.v3。\n'
 +'8a. test_metadata.duration 必须来自实测计时并附可追溯 duration 证据（kind:MEASURED, source,active_minutes,evidence_ref；minutes_used 相同），不能用预算或任务创建至今的墙钟时间猜测。无法测量时用 kind:UNMEASURED,source:UNKNOWN,active_minutes:null,minutes_used:0，绝不伪报。\n'
 +'9. 调用 are_validate_assessment({task_token,evidence_package}) 做无写入预检；按 errors.path/code 修改证据而不是修改真实观测来迎合预期。若不能取得测量、合法授权、源码证明或独立真值，保留 UNKNOWN/NOT_TESTED、限制结论，绝不能虚构 PASS 或 N/A；预检不会占正式提交名额。\n'
 +'10. 完成全部可安全执行的测试，并多次无写入预检，valid=true 后仅调用 are_submit_assessment 一次。入库成功的同一事务会关闭该 Task Token；不要再尝试 are_get_submission 或第二次提交。保存提交返回的 submission_id、canonical_report 和 canonical_metrics，测试员网页可查看数据库正式回执。如需补测，等待管理员标记 NEEDS_RETEST 后领取新任务。以新任务服务器分配的 retest_of 关联原提交，保留旧报告不修改；原始脱敏证据及哈希可用于历史对照，但不能把旧任务 capture_id、旧授权或旧结论当作新任务的真实调用。对当前版本重新采集证据与独立 Oracle。\n'
 +'10a. 正式提交成功不等于测试完成：只有 are_submit_assessment 返回 ok:true、submission_id、task_token_closed:true 且 test_completion.status:COMPLETE，才允许清理本任务刚安装/连接的 MCP。若提交响应丢失，必须在测试员 ARE 页面核验数据库回执；PARTIAL、预检 valid:true、网络超时或仅有 checkpoint 均不允许自动清理。核对 setup_manifest 与实际原始配置、确认没有其他任务/用户依赖，再删除本任务独占新增的 MCP 连接项或隔离安装，不能删除原来已有的 MCP、共享依赖、源码、worktree 或证据；清除本任务专属凭据只能走宿主正规凭据管理，绝不能注销/吊销共享 Token。所有原始 Trace、Oracle、提交回执及清理清单保存在持久化证据库（NAS 可用时优先 NAS）。若所有权不明/配置改变/仍在使用，报告 CLEANUP_SKIPPED，而不是强删。\n'
 +'11. 给用户展示 ARE 从数据库结构化记录生成的 canonical_report，不要另写与入库结果不一致的 PASS/FAIL、覆盖率或成熟度等级。列明不能独立证实的推断、授权状况和待补测内容；等待 Owner 人工验证。禁止自动公开、认证或联系第三方。\n\n'
 +'安全要求：允许在授权且可安全回滚的独占测试环境中安装/连接被测 MCP，并在收到正式 COMPLETE 提交回执后清理本任务新增资产；绝不误删已有 MCP。不能把源码版本存在、工具 HTTP 200 或内部字段算术自洽视为外部结果真实的独立证据。';
}

export function unifiedTaskPrompt(stage, target, secret, plan) {
 const common = "ARE 统一 MCP 评测流程 · 证据优先 · 按阶段推进\n所有项目（国内/国际、开源/官方托管、HTTP/STDIO）使用相同的 ARE 工程准则与证据边界。接入阶段与正式评测的完成度必须分别标记；不能因工具数量或厂商而降低要求。\n通用规则：真实来源和运行时信息分别验证；记录实际连接/工具调用/授权结果与时间戳；独立 Oracle 证明结果，不允许自报或文档冒充执行；未知、认证阻塞和环境阻塞不计为产品失败。\n授权规则：优先使用宿主已有的安全凭据和原生 OAuth；需要配置 API Key 时，引导使用服务商官方页面并保存在宿主，不向 ARE 提交密钥；任何注册、付费、消息发送、数据写入和不可逆操作必须获得单独用户许可。\n交付规则：保留 PASS/FAIL/BLOCKED/NOT_TESTED 的证据分级；阶段 1 的连接预检不等于 32 项正式评测或成熟度认证，正式结论必须使用合法 Task Token 及完整证据契约。";
 if (stage === "OFFICIAL_PREFLIGHT") {
   if (!target || !target.display_name || !target.official_source_url) throw new Error("pilot_target_missing");
   const repo = target.repository_key ? "https://github.com/" + target.repository_key : "官方仓库未核实（不代表产品缺陷）";
   const details = [
     "阶段 1/4：官方 MCP 来源与接入预检（不是独立的缩减版 ARE 标准）",
     "项目：" + target.display_name,
     "官方来源：" + target.official_source_url,
     "仓库：" + repo,
     "官方文档声明的 MCP 入口：" + (target.documented_endpoint || "待从官方文档验证"),
     "传输提示：" + (target.transport_hint || "UNKNOWN") + "；授权提示：" + (target.auth_hint || "UNKNOWN") + "；风险：" + (target.risk_level || "UNKNOWN"),
     "业务核验目标：" + (target.purpose || "在正式任务阶段定义"),
     "正式32项 Task Token：当前阶段不颁发。不可使用预检 claim_id 冒充 Task Token。"
   ].join("\n");
   return common + "\n\n" + details + "\n\n执行步骤：\n" + "1. 阅读上面给出的官方来源，确认 API/SDK 安装、配置、传输、所需权限及真实服务入口；不把官方文档、README、GitHub 地址当成已经连上的 MCP。\n2. 在已有明确授权的隔离环境中检查当前宿主是否已连接该 MCP；未连接时按官方方案安全连接或安装，然后实际尝试 initialize、完整 tools/list，保存原始协议证据和观察时间。\n3. 如遇到 401/403 或需 API Key/OAuth，先检查宿主是否已经安全配置凭据；否则通过宿主浏览器打开经官方文档确认的登录/配置地址，给用户真实授权机会。不得收集凭据，不得通过 ARE 代理受保护的业务调用；不能授权则记录 BLOCKED_AUTH，不得标记 PASS。\n4. 记录真实工具名称、Endpoint、传输、授权状态、可验证的非秘密来源链接，以及连接成功或阻塞的原始证据。可在获明确许可时进行最小只读 smoke test，但不得执行注册、收费、写入、删除、外发等操作。\n5. 返回 ARE Tasks 中「我领取的预检任务」，按事实提交 connection_status、transport_observed、tools_list_status、observed_tool_names、evidence_links 和 notes。缺少实际 tools/list 时提交 NOT_TESTED 或 BLOCKED_AUTH，不能造出工具清单。\n6. 提交后只进入来源/接入审核状态 REVIEW_PENDING，不能获得 32 项 PASS。需要管理员对来源与环境准入进行审核，随后从正式任务池取得独立的 Task Token；再使用同一生成器的「正式32项评测」提示词执行所有可授权的原生工具、独立 Oracle、检查点、预验证及一次性最终提交。如果尚未出现正式任务，应报告阶段阻塞，不得伪造完成记录。";
 }
 if (stage === "FORMAL_ASSESSMENT") {
   if (!target || !secret || !plan) throw new Error("formal_task_context_missing");
   return common + "\n\n正式 ARE 独立评测（32 项准则、Oracle、审核及完整交付；来源预检作为同一任务的第一阶段）\n\n" +
     formalPrompt(target, secret, plan);
 }
 throw new Error("unknown_are_task_stage");
}

// The browser runs this exact same source for both the original full task
// and the official hosted MCP preflight. The module form enables direct unit tests.
export function unifiedTaskPromptBrowserSource() {
 return formalPrompt.toString() + "\n" + unifiedTaskPrompt.toString();
}
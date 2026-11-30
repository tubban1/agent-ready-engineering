# ARE V5.4: 数据完整性、版本化评分与部署溯源

## 三项通用规则

1. **Oracle 完整性**：每个 PASS Oracle 声明被测服务和外部参考各自的上游来源。来源相同、共享或未知，不能声称独立验证。POINT 单点值说明为何无需行数；COLLECTION 验证预期及实际记录数；WINDOW 还要提供起止时间、采样步长、完整预期时间点清单、实际时间点，以及 content-addressed 的外部参考快照。缺少一天数据时，即使最大值相等也不能 PASS。当前快照由评测者提交，仍需人工核实真实性。
2. **历史评分不可覆盖**：Solarstorm 11月16日的39项探索性判断保留；11月30日来自 Root/moxclaw 的外部复测新增独立文件，暂不重新评分。当前32项是产品侧机器准则；完整规范还有23项采用方准则，总计55项定义。规则版本不同，不直接比较通过率。
3. **端点观察不等于代码证据**：记录端点、原始请求时间、服务器报告版本、接口 Schema SHA-256 指纹、原始响应证据；没有可信部署证明时，source-to-production binding 只能为 UNVERIFIED。输入 Schema 一致不能证明线上 Git SHA 相同。

## WINDOW 示例

一个预测每天8个3小时 Kp 区段的任务，期望 8 行。若外部 NOAA JSON 只提供 1 行，则 observed_rows=1，expected_rows=8，coverage=INCOMPLETE，评测必须为 NOT_VERIFIED（不许因最高值相同而 PASS）。要证明窗口完整，除了原始 tools/call，还须提交外部参考 source_snapshot：source_url、captured_at、expected_timestamps 的8个时间点及内容 hash。

## 可证明与不能证明的边界

ARE 机器能核对行数、时间槽和自报原始 Trace 的结构一致性；不能仅凭评测者提供的材料保证第三方数据来源真实完整或来源真正独立。此项仍需要可信数据抓取和人工审查。旧报告不重写，新版本 are.evidence.v5.4 / are.criteria.v5.4 不向后兼容 v5.3。

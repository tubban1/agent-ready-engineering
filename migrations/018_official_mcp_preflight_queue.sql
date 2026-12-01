-- Official MCP pilot discovery tasks (distinct from ARE full 32-check evaluations).
-- Public web source != authenticated tools/list, source-to-deployment attestation, or user authorization.
CREATE TABLE IF NOT EXISTS are_eval.private_official_pilot_targets (
  slug text PRIMARY KEY CHECK(slug ~ '^[a-z0-9][a-z0-9-]{2,62}$'),
  display_name text NOT NULL,
  official_source_url text NOT NULL CHECK(official_source_url ~ '^https://'),
  repository_key text,
  documented_endpoint text,
  transport_hint text NOT NULL CHECK(transport_hint IN ('REMOTE_HTTP','LOCAL_STDIO','UNKNOWN')),
  auth_hint text NOT NULL CHECK(auth_hint IN ('NONE','OAUTH','API_KEY','UNKNOWN')),
  risk_level text NOT NULL CHECK(risk_level IN ('LOW','MEDIUM','HIGH')),
  purpose text NOT NULL,
  priority integer NOT NULL DEFAULT 50 CHECK(priority BETWEEN 0 AND 100),
  source_review_state text NOT NULL DEFAULT 'OFFICIAL_DOC_LINK_ONLY'
    CHECK(source_review_state='OFFICIAL_DOC_LINK_ONLY'),
  claimed_session_id uuid REFERENCES are_eval.private_tester_sessions(id),
  claimed_at timestamptz,
  claim_expires_at timestamptz,
  claim_id uuid,
  report jsonb NOT NULL DEFAULT '{}'::jsonb,
  report_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS official_pilot_claim_session_idx
 ON are_eval.private_official_pilot_targets(claimed_session_id,claim_expires_at);
-- Source URLs are vendor docs or provider-owned GitHub repos; they do not assert
-- live deployed source or any independently observed tools.
INSERT INTO are_eval.private_official_pilot_targets
(slug,display_name,official_source_url,repository_key,documented_endpoint,transport_hint,auth_hint,risk_level,purpose,priority)
VALUES
('amap-maps','高德地图 MCP','https://lbs.amap.com/api/mcp-server/gettingstarted',NULL,'https://mcp.amap.com/mcp','REMOTE_HTTP','API_KEY','LOW','地理编码、POI、路线可复核性及独立地理结果',100),
('bocha-search','博查搜索 MCP','https://github.com/BochaAI/bocha-search-mcp','BochaAI/bocha-search-mcp',NULL,'LOCAL_STDIO','API_KEY','LOW','搜索来源、时效、数据完整性和独立Oracle',98),
('flomo','flomo MCP','https://help.flomoapp.com/advance/mcp',NULL,'https://flomoapp.com/mcp','REMOTE_HTTP','OAUTH','MEDIUM','OAuth与私人笔记权限边界，先匿名预检，禁用真实写入',96),
('lark-openapi','飞书 OpenAPI MCP','https://github.com/larksuite/lark-openapi-mcp','larksuite/lark-openapi-mcp',NULL,'LOCAL_STDIO','API_KEY','HIGH','工具规模、参数发现、权限与授权后的只读工作流',95),
('pixso','Pixso MCP','https://pixso.cn/help/question/1760322986492994/',NULL,'https://pixso.cn/mcp','REMOTE_HTTP','OAUTH','MEDIUM','设计文档读取、层级与授权隔离，真实写入需单独许可',93),
('tencent-docs','腾讯文档 MCP','https://docs.qq.com/open/document/mcp/get-token/',NULL,NULL,'UNKNOWN','API_KEY','MEDIUM','官方MCP连接、文档只读与并发场景，接入URL待官方确认',90),
('huaweicloud','华为云 MCP','https://github.com/huaweicloud/huaweicloud-mcp','huaweicloud/huaweicloud-mcp',NULL,'LOCAL_STDIO','API_KEY','HIGH','云资源操作风险、身份与只读诊断，禁止实际改动资源',88),
('qichacha','企查查 MCP','https://agent.qcc.com/guide',NULL,'https://agent.qcc.com/mcp/company/stream','REMOTE_HTTP','API_KEY','MEDIUM','企业数据真实性、来源与时效，限非敏感公共查询',86),
('qiniu','七牛云 MCP','https://github.com/qiniu/qiniu-mcp-server','qiniu/qiniu-mcp-server',NULL,'LOCAL_STDIO','API_KEY','HIGH','对象存储访问、幂等性和权限，禁止真实数据改动',84),
('minimax','MiniMax MCP','https://github.com/MiniMax-AI/MiniMax-MCP','MiniMax-AI/MiniMax-MCP',NULL,'LOCAL_STDIO','API_KEY','MEDIUM','多模态长任务、异步结果和额度保护，不触发付费生成',82)
ON CONFLICT(slug) DO NOTHING;

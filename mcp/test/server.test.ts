// M2 tests: the knowledge server answers through a real MCP client (in-memory transport).
import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import { Client, InMemoryTransport } from "@modelcontextprotocol/client";
import { createServer } from "../src/server.js";
import { DEFAULT_MAX_CHARS } from "../src/knowledge.js";
import { loadFramework, readRepoFile } from "../src/data.js";

const client = new Client({ name: "are-test", version: "0.0.0" });

before(async () => {
  const [clientSide, serverSide] = InMemoryTransport.createLinkedPair();
  await createServer().connect(serverSide);
  await client.connect(clientSide);
});
after(async () => {
  await client.close();
});

async function call(name: string, args: Record<string, unknown>) {
  const res = await client.callTool({ name, arguments: args });
  const text = (res.content as { type: string; text: string }[])[0]!.text;
  return { isError: Boolean(res.isError), data: JSON.parse(text) };
}

test("exposes current public assessment tools, not retired scoring tools", async () => {
  const {tools}=await client.listTools();
  const names=tools.map(t=>t.name);
  for(const name of ["are_get_assessment_scope","are_assessment_guide","are_begin_assessment","are_get_criteria","are_validate_assessment","are_submit_assessment"])assert.ok(names.includes(name),name);
  for(const name of ["are_score_mcp","are_local_mcp_audit_guide","are_evidence_request","are_assess_scenario"])assert.ok(!names.includes(name),name);
  for(const t of tools){
    assert.equal(t.annotations?.readOnlyHint,!["are_begin_assessment","are_capture_readonly","are_checkpoint","are_record_provider_handoff","are_request_authorization","are_submit_assessment"].includes(t.name),t.name);
    assert.equal(t.annotations?.destructiveHint,false,t.name);
    assert.ok((t.description??"").length>40,t.name);
  }
});
test("local stdio guide is read-only and does not require public endpoint",async()=>{
 const {isError,data}=await call("are_assessment_guide",{target_type:"MCP_SERVER",transport:"STDIO",evaluator_mode:"PROJECT_SELF",service:"Vibe Monitor",lang:"zh"});
 assert.equal(isError,false);assert.equal(data.endpoint_required,false);assert.equal(data.criteria_count,32);
});
test("are_get_check returns the full check with version metadata", async () => {
  const { isError, data } = await call("are_get_check", { id: "MCP-L3-A2" });
  assert.equal(isError, false);
  assert.equal(data.criterion.id, "MCP-L3-A2");
  assert.equal(data.criteria_version,"are.criteria.v5.4");
  assert.equal(data.framework_version, readRepoFile("README.md").match(/^Version: (\S+)/m)![1]);
});

test("unknown IDs return a structured, non-retryable error", async () => {
  const { isError, data } = await call("are_get_check", { id: "L9-Z9" });
  assert.equal(isError, true);
  assert.equal(data.error.code, "unknown_product_criterion");
  assert.equal(data.error.retryable, false);
  assert.ok(data.error.hint.length > 0);
});

test("are_get_document pages long documents without losing text", async () => {
  const full = readRepoFile("principles/ARE-P01-agent-ready-architecture.md");
  assert.ok(full.length > DEFAULT_MAX_CHARS, "P01 is long enough to page");
  let text = "";
  let cursor = 0;
  for (let i = 0; i < 10; i++) {
    const { data } = await call("are_get_document", { id: "P01", cursor });
    text += data.content;
    if (!data.truncated) break;
    cursor = data.next;
  }
  assert.equal(text, full);
});

test("are_get_document returns a single section by slug", async () => {
  const { data } = await call("are_get_document", { id: "ARE-A02", section: "l3-write-safe" });
  assert.equal(data.section, "L3 Write-Safe");
  assert.match(data.content, /^## L3 Write-Safe/);
  assert.ok(!data.content.includes("## L4"));
  const bad = await call("are_get_document", { id: "ARE-A02", section: "no-such-section" });
  assert.equal(bad.data.error.code, "unknown_section");
});

test("Chinese requests return reading aids with version tracking", async () => {
  const { data } = await call("are_get_document", { id: "P01", lang: "zh" });
  assert.equal(data.lang, "zh");
  assert.equal(data.zh_outdated, false);
  assert.equal(data.version, data.canonical_version);
  const glossary = await call("are_get_document", { id: "R03", lang: "zh" });
  assert.equal(glossary.data.lang, "en");
  assert.match(glossary.data.note, /No Chinese reading aid/);
});

test("are_search returns references and snippets, not whole documents", async () => {
  const { data } = await call("are_search", { query: "idempotency key", limit: 3 });
  assert.ok(data.results.length > 0 && data.results.length <= 3);
  for (const r of data.results) {
    assert.match(r.id, /^ARE-/);
    assert.ok(r.snippet.length <= 250);
  }
  const ids = data.results.map((r: { id: string }) => r.id);
  assert.ok(ids.some((id: string) => ["ARE-A01", "ARE-P01", "ARE-T03", "ARE-R03"].includes(id)));
});

test("profile catalogs return all product and adopter criteria without conflation",async()=>{
 for(const [profile,total] of [["MCP_V55",32],["NATIVE_PILOT",32],["ADOPTER",23]] as const){
  let offset:number|null=0;const ids=new Set<string>();
  while(offset!==null){const {data,isError}=await call("are_get_criteria",{profile,offset});assert.equal(isError,false);assert.equal(data.total,total);for(const c of data.criteria)ids.add(c.id);offset=data.next;}
  assert.equal(ids.size,total);
 }
});
test("are_get_template gives the workspace path from the layout in ARE-T00", async () => {
  const { data } = await call("are_get_template", { id: "T07" });
  assert.equal(data.workspace_path, "scenarios/<scenario-slug>/ARE-T07-maturity-assessment-<date>.md");
  const layout = readRepoFile("adoption/templates/README.md");
  for (const path of Object.values(loadFramework().workspace_paths)) {
    assert.ok(layout.includes(path.split("/").at(-1)!), `${path} is in the ARE-T00 layout`);
  }
});

test("resources list and read checks, documents and templates", async () => {
  const { resources } = await client.listResources();
  const uris = resources.map((r) => r.uri);
  assert.ok(uris.includes("are://check/MCP-L3-A2"));
  assert.ok(uris.includes("are://doc/ARE-P01/en"));
  assert.ok(uris.includes("are://template/ARE-T07/en"));
  const res = await client.readResource({ uri: "are://check/MCP-L3-A2" });
  const payload = JSON.parse((res.contents[0] as { text: string }).text);
  assert.equal(payload.criterion.id, "MCP-L3-A2");
});

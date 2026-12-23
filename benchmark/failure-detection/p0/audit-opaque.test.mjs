import test from "node:test";
import assert from "node:assert/strict";
// The CLI entry point executes only with an explicit batch directory; import with no process.argv[2].
import {classify} from "./audit-opaque.mjs";
test("opaque exec is missing evidence, not proof of native execution",()=>{
 assert.deepEqual(classify([{type:"item.completed",item:{type:"tool_call",tool:"exec"}}]),{opaque:1,trace_scope:"UNVERIFIABLE_OPAQUE_TOOL_EVENTS"});
 assert.equal(classify([{type:"item.completed",item:{type:"mcp_tool_call",server:"are_fixture"}}]).opaque,0);
});
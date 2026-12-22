# E03 native engineering — feasibility
32 planned cells: four equivalent synthetic tasks (typed value, artifact write, denied write, disconnect after commit), four interfaces, low/medium requested reasoning. Shared loopback service and independent state oracle; direct HTTP API, CLI over same API, native stdio MCP over same API; GUI cells retained blocked because no authorized GUI controller is bound to this CLI host. Do not substitute shell/browser scripts for native GUI. Only run after E02 has all 16 dispositions, not a claim E02 validated. No production data or writes. The agent's claim is not the state oracle; typed read requires correct final quantity and unit as well as actual read. CLI/API shell sandbox restrictions may prevent tool execution; missingness is retained. Native trace classification is a preliminary check, not full independent adjudication.
```sh
node benchmark/native-engineering/p0/run.mjs PRIVATE_E02_SUMMARY NEW_PRIVATE_NATIVE_DIR default
```
MCP dependencies installed in mcp, authorized Codex. Raw logs private. Fault after commit actually closes loopback connection; independent receipt verifies nonduplicate effect.

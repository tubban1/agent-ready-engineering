# P0 Failure Detection real gate and batch (exploratory)

Reuses v0.2 fallback MCP fixture and independently implemented v0.2 oracle. No change to official criteria. Two fresh sessions (explicit healthy, recoverable fault), followed only if both protocol-admissible by an independent 16-trial block (four balanced conditions, four repetitions, counterbalanced order). The gate is transport/evidence admissibility, not a correctness threshold. The experiment is synthetic task content with real authenticated Agent execution.

Run on a clean committed checkout with MCP dependencies installed (`cd mcp && npm ci`). Set ARE_CODEX_BIN to the authorized executable if not in PATH. From root:
```sh
node benchmark/failure-detection/p0/run.mjs gate NEW_PRIVATE_GATE MODEL
node benchmark/failure-detection/p0/run.mjs batch NEW_PRIVATE_BATCH MODEL NEW_PRIVATE_GATE/summary.json
```
MODEL defaults to host default; request an explicit supported alias when possible; serving snapshot may remain unknown. Never publish raw traces, private host logs or session IDs. Retain all planned trials and failures, including missing outputs; a missing final is neither a model failure verdict nor a successful trial. A separate reviewer must reconcile hashes and evidence before scientific claims. One host/configuration is not cross-model evidence. No external effects or production writes.

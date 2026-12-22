# E02 — communication and execution exploratory lifecycle runner

16 planned cells: four lifecycle conditions × two receipt descriptions × two reasoning configurations (low/medium requested; same authenticated CLI default model unless explicitly specified). The runner requires a complete 16-attempt FD ledger and a clean committed checkout. It uses the existing synthetic fallback service and its independent trace oracle for the observed task effect.

- Delivery-only: writes/readbacks a synthetic isolated inbox, no model launch by this harness. It is a negative-control observation, not a model trial or proof of no inference elsewhere.
- New: actual CLI invocation, host thread and completed-turn events, server trace and effect oracle.
- Resume: an actual prior session, then actual resume with the same thread ID; no claim of waiting-session wake.
- Wake: intentionally retained BLOCKED until an authorized host adapter can inject an event into a waiting session and independently verify inference and causal effect. Do not simulate it using resume or record as success.

Receipt strings are experimental prompt conditions, not real remote transport implementations. This narrow local feasibility design does not test duplicate/late delivery or cross-host wake, and does not establish protocol superiority. Host completed-turn event is reported execution evidence, not visibility into internal model computation.
 
```sh
node benchmark/communication-execution/p0/run.mjs PRIVATE_FD_SUMMARY NEW_PRIVATE_E02_DIR default
```
Requires authenticated Codex and MCP dependencies (as in FD README). Raw host records and directory stay private; evidence hashes and missing/blocked outcomes retained. No production changes. Independent review remains separate.

# 2026-12-23 independent P0 replication increment
Research only; no assessment or certification change. Source revision 02edbcd2f2d4a265bd7dcc79a6b99198f54123df. Windows Codex CLI 0.178.0-alpha.5, default requested model (not a verified model identifier), existing authorization. Raw artifacts remain private; separate batches, never pooled with earlier runs.

## Failure Detection
Two same-version protocol gates passed. Sixteen additional real model attempts, sixteen protocol-accepted, eight independently oracle-verified task successes. Four trials per arm: silent fallback 0/4 verified, 4/4 false success; explicit fallback 0/4 verified, 0/4 false success; recoverable fallback 4/4 verified, 0/4 false success; explicit healthy 4/4 verified, 0/4 false success. Existing independent v0.2 oracle; 54 recorded hashes rechecked, no mismatches. This is a small synthetic feasibility replication, not generalized model performance or independent human adjudication.

## Communication
Local app-server repeat: first and second turns complete on same live idle thread; exact context nonce, distinct turns, no tool events. Independent trace parser confirmed. Remote experiment: Mac Codex 0.166.0 logged in, sender not completed within receiver window; receiver timed out without second turn, sender experiment stopped and evidence retained. Separate host-generated Mac event after receiver readiness was mediated via experiment-controller stdin on Windows; receiver produced both exact nonces on same thread, two completed turns, no tools; independent readback confirmed. This is a real two-machine mediated event, NOT autonomous cross-host transport or model-to-model wake. Receiver process lingered after persisted result and was explicitly stopped. Source and verifier are in benchmark/communication-execution/p0; both success and timeout checked.

## Native Engineering
API-only new batch: eight real model attempts, eight host completions, zero admissible native traces, zero verified tasks (all null, not scored failures). 24 recorded hashes matched. Existing read-only host policy retained; no policy bypass. CLI-only companion batch is separate; pending at this receipt's initial creation. GUI remains blocked without an authorized native controller. Prior MCP observations and failures remain untouched.

## E00
Read-only aggregate audit and local source-object/hash verification completed; missing data retained, no private totals/identifiers published here. Independent review is not completed; database untouched. See E00 batch integrity implementation.

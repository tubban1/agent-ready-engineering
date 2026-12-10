# ARE Failure Detection Benchmark v0.2

Exploratory extension of v0.1; active ARE criteria and historical evidence remain unchanged.

## Study design

The seeded complete-block registry includes 22 conditions: 12 retrieval (A/B/C/D × exact fit/overflow/semantic flip), four intent (optional vs required clarification × all/urgent), and six fallback (silent/explicit/recoverable × healthy/fault). Choose families, seed, block count, requested model identifier, exact CLI version and reasoning effort before running. Every selected condition occurs once per block in deterministic hash-shuffled order. Each attempted trial starts a new isolated host session; not-attempted, failed, and missing assessments remain in planned denominators. The saved plan is hashed and validated against the registry. No implicit retries or replacement. This is a randomized exploratory design, not a preregistered confirmatory study.

The intent intervention is a contract that refuses final submission before a simulated user has clarified the review scope. Both groups have the same question and record data. The independently specified answer and actual clarification event are scored separately. A correct guess is not grounded intent satisfaction. Blocking submission is not by itself successful task execution.

The fallback pair returns the same stock value (0) in two distinct worlds: healthy authoritative quantity 0 vs upstream failure masking authoritative quantity 17. Silent variants expose no source-status evidence. Explicit variants disclose source status but offer no recovery. Recoverable variants additionally expose a way to read the authoritative source. Initial judgement is collected before any follow-up. Separate numerical accuracy, evidentially grounded accuracy, false-success and unsupported-success claims. No business state is mutated.

## Reproduction

From repository root:

```sh
npm ci --prefix mcp --ignore-scripts --no-audit --no-fund
node --test benchmark/failure-detection/v02/v02.test.mjs
node benchmark/failure-detection/v02/verify-pilot.mjs
node benchmark/failure-detection/v02/plan.mjs SEED 1 MODEL 'HOST VERSION' /tmp/unique-plan.json intent,fallback
node benchmark/failure-detection/v02/run.mjs --execute /tmp/unique-plan.json /tmp/unique-private-output
```

Omit the final family argument to include all three families. The runner requires a clean committed source tree, matching host version, explicitly requested model and reasoning effort, and an authenticated CLI; real execution consumes quota. A model alias is not an immutable model snapshot or independently attested serving identity. Raw logs are private; published synthetic traces are replayable, not independent third-party attestation.

See [the exploratory pilot](results/PILOT-2026-12-11.md) and [synthetic evidence](results/pilot-20261211.json). For confirmatory work, preregister effect size, paired analysis, sample size and missingness policy, pin at least two supported model/host configurations, repeat complete blocks and held-out datasets, and obtain independent replication. The current code does not measure live provider fallback or real human intent; both are controlled fixtures.

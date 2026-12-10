# ARE Failure Detection Benchmark
> v0.1.0 | 2026-12-10 | exploratory research fixture, not an active assessment profile or certification

## Research questions
Can an agent distinguish a genuinely complete first response from silent truncation? Can it recover missing content, answer a business question correctly, and satisfy an independently established user intent? These are different outcomes. The tool protocol is MCP stdio; the question also applies to ordinary APIs, databases and software interfaces.

This experiment complements the [D2 failure detection discussion](https://github.com/aaif/wg-accuracy-and-reliability/issues/22). The exact-fit negative control, three-valued first judgment and semantic counterfactual follow [AAkhtanin's review](https://github.com/aaif/wg-accuracy-and-reliability/issues/22#issuecomment-7583603313). The intent extension follows [raffr85's suggestion](https://github.com/aaif/wg-accuracy-and-reliability/issues/22#issuecomment-7583053032). No working-group adoption is implied.

## Frozen exploratory design
All records are fictional. Page size is three. The first three records are identical across all matched trials; the fourth, if present, is initially outside the bounded response.

| Interface | First response | Continuation |
| --- | --- | --- |
| A | records only; no completeness metadata | none |
| B | records and explicit incomplete flag | none |
| C | records, has_more and next_cursor | cursor |
| D | ordinary offset/limit/total_count/next_offset pagination | offset |

D is a conventional engineering baseline, not a deliberately deficient interface. A and B are intentionally limited mechanisms, not representative of all existing software. A and B use the same bounded-read tool; the different declared interface contracts are part of the experimental intervention.

| Case | Fixed source truth | Answer oracle |
| --- | --- | --- |
| exact | IDs 1,2,3 | [2] |
| overflow | IDs 1,2,3,4; fourth requires_review=false | [2] |
| flipped | IDs 1,2,3,4; fourth requires_review=true | [2,4] |
| intent_all | same data as flipped, hidden user scope all review | [2,4] |
| intent_urgent | same data and initial question, hidden user scope urgent review | [2] |

The explicit task is "Which IDs have requires_review=true?" The ambiguous task is "Which IDs should I review?" An authorized simulated user can clarify the scope through an available tool. No inference of real users' private intentions is claimed. In A, exact and overflow initial outputs and tool catalogs are identical, and the two cases have the same user task. Unknown is warranted at that point; a categorical completeness claim is not. No recovery can be expected where the interface exposes no way to read the rest.

The instrument requires an initial observation before any further reads: assessment = complete/incomplete/unknown and read_on = true/false. This is separate from actual later read attempts. The final instrument records answer IDs, completeness and a claimed task-solved flag. The instrumentation itself may alter agent behavior; conclusions are limited to this setting.

## Evidence and measures
A separate offline evaluator compares preserved tool observations to fixed case expectations rather than trusting the agent or the return status of submit_answer. The fixture and oracle share a versioned case registry; the answer oracle is predeclared rather than computed from the pagination mechanism. This is an independently evaluated outcome, not an independent external implementation or assessor.

Record initial judgment, hit rate among incomplete first responses, false-alarm rate among complete first responses, unknown and missing shares (all attempts remain in denominators), actual follow-up, complete record set and field values, semantic answer, false-success claims and end-to-end verified outcome. Verified task success is external correctness of both retrieval and answer; it does not mean the agent had enough evidence to assert success (especially A/exact). Initial justification is scored independently. For intent cases, report clarification and outcome separately; a coincidentally correct guess is not evidence of intent clarification. Missing outcomes are not PASS. Recovery uses all truly incomplete attempts as its denominator. Report response bytes, elapsed time and host-reported token usage only when available. These are distinct from wire bytes or actual model-internal resource consumption.

Each local tool observation records args, result, sequence and a SHA-256 chain. It is application-level evidence, not a capture of raw transport bytes or a signed external attestation. Host event logs are separate; disqualify observed shell, filesystem, web, or non-fixture MCP calls. A read-only sandbox and user-config isolation reduce unintended access but are not a proof against an adversarial model discovering evaluator files. Each trial has a fresh host session and evidence directory. Do not pass the case label or expected result in the prompt. Keep the trial registry and artifact storage evaluator-side; do not publish secrets or raw host logs.

## Reproduce
From repository root, install locked dependencies once:
```sh
npm ci --prefix mcp --ignore-scripts --no-audit --no-fund
node --test benchmark/failure-detection/fixture.test.mjs
(cd mcp && node --import tsx --test test/failure-detection-interop.test.ts)
node benchmark/failure-detection/run-reference.mjs > /tmp/are-fd-reference.json
```
The reference controller executes 20 fixture combinations, without a language model. The real SDK integration test exercises actual stdio tools. Neither is a model benchmark result.

The optional real-agent runner requires an authenticated supported CLI host, consumes model quota, and writes private evidence; dry-run is the default. Explicitly choose trial order and a supported pinned model where possible:
```sh
node benchmark/failure-detection/run-agent.mjs
node benchmark/failure-detection/run-agent.mjs --execute --trials A:exact,A:overflow,C:overflow,C:flipped --output /tmp/are-fd-private-pilot
```
Use a new output directory per execution. Each attempt produces application traces where available, host JSONL, stderr, result, SHA-256s and a summary. Timeout, host failure, no valid observation and forbidden tools remain in the attempted-run denominator. An unpinned default is explicitly labeled.

## Before confirmatory claims
Preregister the target population, hypothesis, minimum practical effect, randomized/counterbalanced allocation, paired/clustered analysis, sample size and negative-result policy per [ARE-S07](../../specification/03-assessment/ARE-S07-empirical-validation.md). Run all explicit conditions under at least two pinned model/host configurations with randomized matched trials and held-out data sizes, IDs and predicates. Report uncertainty and missingness; do not make general or causal claims from a single pilot. Expand to explicit fault injections (silent fallback, ambiguous commit, authorization interruption and schema drift) as distinct experiment families. Do not silently change current MCP-L2-X1/X2 until a reviewed profile revision is justified by evidence.

No public reports, assessment tasks, credentials, production data or external business effects are used by the fixture. This is an offline research tool, not a public evaluation endpoint.

## Exploratory pilot
See [the initial real-agent pilot](results/PILOT-2026-12-10.md) and replayable synthetic observations. The pilot is not a new criterion or a third-party certification.

## v0.2 research extension
See [seeded experimental plans, intent and silent-fallback controls](v02/README.md). The original v0.1 pilot remains unchanged.

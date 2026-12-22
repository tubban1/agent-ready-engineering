# E00 — evidence registry implementation (research-only)

Read-only Neon aggregate procedure, based on ARE main 009fc14b6338a0a4bf9edda4353408c600ee1324. Reuses the existing private evaluation, task submission and review tables; no production SQL write or schema change. See the existing methodology evidence ledger and shared evidence contract for normative context. This directory is additive and does not change assessment criteria.

## Reproduce
1. Run audit.sql on the authorized ARE database; export **only** aggregate columns. Convert count strings to integers and put rows in the snapshot envelope. Never export private case IDs or evidence.
2. Run `python registry.py synthetic.json` and `python -m unittest test_registry.py` from this directory.
3. In a private authorized environment, resolve each source revision against its original repository; record the immutable commit, independently check observed runtime version against version evidence (a populated field or full SHA is NOT verification). Retrieve evidence with explicit access consent and hash the immutable bytes. Keep missing evidence in the queue.
4. Independent reviewer receives the bound case/version/evidence; records rationale, a research decision (SUPPORTS, DISPUTES, INSUFFICIENT), verified reviewer identity and organization and conflict declaration. The local validator rejects mismatched bindings, absent authorization, same actor/org and evidence tampering. Operator must verify real identities and any indirect conflicts; the validator cannot authenticate them. Do not write a production verdict without authorized human review through the existing workflow. Never substitute self-review or automated oracle for independent adjudication.

## Public / private separation
The checked-in sample is entirely synthetic. Production totals and private case/version/consent references remain in authorized custody pending steward and independent reviewer disclosure approval. Database state labels and source-binding flags are not independently confirmed conclusions.

## Exit gate
All source bindings resolved or explicitly classified missing/unverifiable, authorized independent review of eligible cases, immutable evidence and decisions reconciled to the database, public aggregate only. This implementation checks the registry shape; the E00 research gate is **not closed** until independent decisions and revision verification are documented.

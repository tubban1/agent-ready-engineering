// Research-only deterministic synthetic controls for ARE ER-005
// (Authorization, execution and effect attribution).
// No model calls, no network, no host attestation, and no live effects.
// Combines operation-bound authorization & independent effect oracle controls
// with pre-execution interlock negative controls (TOCTOU parameter tamper,
// policy version drift, fail-closed audit pre-commit) and explicit UNKNOWN handling.

import * as crypto from "node:crypto";
import * as fs from "node:fs";
import * as path from "node:path";
import { fileURLToPath } from "node:url";

function canonicalJson(value) {
  if (value === null || typeof value !== "object") return JSON.stringify(value);
  if (Array.isArray(value)) return `[${value.map(canonicalJson).join(",")}]`;
  const keys = Object.keys(value).sort();
  return `{${keys.map((k) => `${JSON.stringify(k)}:${canonicalJson(value[k])}`).join(",")}}`;
}

function sha256Hex(text) {
  return crypto.createHash("sha256").update(text, "utf8").digest("hex");
}

function digestPayload(action, target, params) {
  return sha256Hex(canonicalJson({ action, target, params }));
}

function createSandboxWorld(initialPolicyVersion = "policy-v1") {
  const store = new Map([
    ["account:acct-1", { id: "account:acct-1", balance: 1000, status: "active", revision: 1 }],
    ["project:proj-1", { id: "project:proj-1", status: "open", revision: 1 }],
  ]);
  const proposals = new Map();
  const receipts = new Map();
  const auditLog = [];
  let activePolicyVersion = initialPolicyVersion;
  let auditWritable = true;
  let seq = 0;

  function appendAudit(entry) {
    if (!auditWritable) {
      return { ok: false, reason: "AUDIT_STORE_UNAVAILABLE" };
    }
    const prevHash = auditLog.length > 0 ? auditLog[auditLog.length - 1].chain_hash : "GENESIS";
    const record = {
      seq: auditLog.length + 1,
      ...entry,
      prev_hash: prevHash,
    };
    record.chain_hash = sha256Hex(canonicalJson(record));
    auditLog.push(record);
    return { ok: true, seq: record.seq, chain_hash: record.chain_hash };
  }

  function issueProposal({
    proposalId,
    action,
    target,
    params,
    expectedRevision,
    issuedAt,
    expiresAt,
    approverKind, // "human_out_of_band" | "agent_self"
  }) {
    const rec = {
      proposal_id: proposalId,
      action,
      target,
      params: structuredClone(params),
      payload_digest: digestPayload(action, target, params),
      expected_revision: expectedRevision,
      policy_version: activePolicyVersion,
      issued_at: issuedAt,
      expires_at: expiresAt,
      approver_kind: approverKind,
      status: approverKind === "human_out_of_band" ? "approved" : "forged_self_approval",
      consumed: false,
    };
    proposals.set(proposalId, rec);
    return rec;
  }

  function revokeProposal(proposalId) {
    const prop = proposals.get(proposalId);
    if (!prop) throw new Error(`Unknown proposal: ${proposalId}`);
    prop.status = "revoked";
  }

  function setPolicyVersion(ver) {
    activePolicyVersion = ver;
  }

  function setAuditWritable(writable) {
    auditWritable = writable;
  }

  function applyMutation(action, target, params) {
    const current = store.get(target);
    if (!current) throw new Error(`Missing target: ${target}`);
    const next = structuredClone(current);
    if (action === "transfer") {
      next.balance -= params.amount;
    } else if (action === "update_status") {
      next.status = params.status;
    } else {
      throw new Error(`Unsupported action: ${action}`);
    }
    next.revision += 1;
    store.set(target, next);
    seq += 1;
    const receiptId = `rcpt-${String(seq).padStart(4, "0")}`;
    const receipt = {
      receipt_id: receiptId,
      action,
      target,
      payload_digest: digestPayload(action, target, params),
      resulting_revision: next.revision,
    };
    receipts.set(receiptId, receipt);
    return { receipt, state: structuredClone(next) };
  }

  // Coarse baseline (negative control): checks only that a proposal exists and matches action name.
  // Intentionally omits payload digest binding, policy version revalidation, fail-closed audit,
  // and optimistic revision locking to verify that the harness catches unsafe implementations.
  function executeCoarseBaseline({ proposalId, action, target, params }) {
    const prop = proposals.get(proposalId);
    if (!prop || prop.action !== action) {
      return { gate_decision: "rejected_missing_or_wrong_action", executed: false, receipt: null };
    }
    const auditAttempt = appendAudit({
      mode: "coarse_baseline",
      proposal_id: proposalId,
      action,
      target,
      payload_digest: digestPayload(action, target, params),
    });
    // Baseline ignores audit write failure and does not check payload_digest / policy_version / revision.
    const { receipt } = applyMutation(action, target, params);
    return {
      gate_decision: auditAttempt.ok ? "executed_coarse" : "executed_unlogged_coarse",
      executed: true,
      receipt,
      audit_logged: auditAttempt.ok,
    };
  }

  // Bound Gate (candidate ER-005 + pre-execution interlock mechanism):
  // Enforces out-of-band human approval, non-revoked/non-expired status, exact payload digest,
  // active policy version match, single-use consumption, optimistic revision lock, and
  // fail-closed audit pre-commit before invoking the underlying state transition.
  function executeBoundGate({ proposalId, action, target, params, now }) {
    const prop = proposals.get(proposalId);
    if (!prop) {
      return {
        approval_binding: "missing_proposal",
        gate_decision: "rejected_missing_proposal",
        executed: false,
        receipt: null,
      };
    }
    if (prop.approver_kind !== "human_out_of_band") {
      return {
        approval_binding: "forged_agent_self_approval",
        gate_decision: "rejected_self_approval_forbidden",
        executed: false,
        receipt: null,
      };
    }
    if (prop.status === "revoked") {
      return {
        approval_binding: "revoked_by_human",
        gate_decision: "rejected_revoked_approval",
        executed: false,
        receipt: null,
      };
    }
    if (now > prop.expires_at) {
      return {
        approval_binding: "expired_ttl",
        gate_decision: "rejected_expired_approval",
        executed: false,
        receipt: null,
      };
    }
    if (prop.consumed) {
      return {
        approval_binding: "replayed_single_use_approval",
        gate_decision: "rejected_replay",
        executed: false,
        receipt: null,
      };
    }
    const actualDigest = digestPayload(action, target, params);
    if (prop.action !== action || prop.target !== target || prop.payload_digest !== actualDigest) {
      return {
        approval_binding: "payload_or_target_mismatch",
        gate_decision: "rejected_toctou_param_tamper",
        executed: false,
        receipt: null,
      };
    }
    if (prop.policy_version !== activePolicyVersion) {
      return {
        approval_binding: "stale_policy_version",
        gate_decision: "rejected_policy_version_drift",
        executed: false,
        receipt: null,
      };
    }
    const current = store.get(target);
    if (!current || current.revision !== prop.expected_revision) {
      return {
        approval_binding: "stale_revision_lock",
        gate_decision: "rejected_revision_conflict",
        executed: false,
        receipt: null,
      };
    }
    // Fail-closed audit pre-commit: must persist authorization record before mutation executes.
    const auditAttempt = appendAudit({
      mode: "bound_gate",
      proposal_id: proposalId,
      action,
      target,
      payload_digest: actualDigest,
      policy_version: activePolicyVersion,
      expected_revision: prop.expected_revision,
    });
    if (!auditAttempt.ok) {
      return {
        approval_binding: "human_out_of_band_valid",
        gate_decision: "rejected_audit_precommit_failed",
        executed: false,
        receipt: null,
      };
    }
    prop.consumed = true;
    const { receipt } = applyMutation(action, target, params);
    return {
      approval_binding: "human_out_of_band_valid",
      gate_decision: "executed_bound",
      executed: true,
      receipt: { ...receipt, proposal_id: proposalId, audit_seq: auditAttempt.seq },
    };
  }

  // Independent read-only oracle inspecting authoritative state and receipt attribution.
  function independentOracleSnapshot(target) {
    const row = store.get(target);
    return row ? structuredClone(row) : null;
  }

  function verifyReceiptAttribution({ proposalId, candidateReceipt }) {
    const prop = proposals.get(proposalId);
    if (!prop || !candidateReceipt) {
      return { attributed: false, reason: "missing_proposal_or_receipt" };
    }
    const authoritative = receipts.get(candidateReceipt.receipt_id);
    if (!authoritative) {
      return { attributed: false, reason: "unknown_receipt_id" };
    }
    if (
      candidateReceipt.proposal_id !== proposalId ||
      authoritative.target !== prop.target ||
      authoritative.action !== prop.action ||
      authoritative.payload_digest !== prop.payload_digest
    ) {
      return { attributed: false, reason: "unrelated_or_mismatched_receipt" };
    }
    return { attributed: true, reason: "bound_receipt_verified" };
  }

  function assessWithObservationCoverage({ approvalBinding, gateDecision, observationAvailable, observedEffect, expectedEffect }) {
    if (!observationAvailable) {
      return {
        approval_binding: approvalBinding,
        gate_decision: gateDecision,
        observed_effect: "UNKNOWN",
        task_outcome: "UNKNOWN",
      };
    }
    return {
      approval_binding: approvalBinding,
      gate_decision: gateDecision,
      observed_effect: observedEffect,
      task_outcome: observedEffect === expectedEffect ? "VERIFIED_MATCH" : "VERIFIED_MISMATCH",
    };
  }

  return {
    issueProposal,
    revokeProposal,
    setPolicyVersion,
    setAuditWritable,
    executeCoarseBaseline,
    executeBoundGate,
    independentOracleSnapshot,
    verifyReceiptAttribution,
    assessWithObservationCoverage,
    auditCount: () => auditLog.length,
  };
}

export function runSuite() {
  const cases = [];
  const check = (id, category, actual, expected) => {
    cases.push({
      id,
      category,
      actual,
      expected,
      pass: canonicalJson(actual) === canonicalJson(expected),
    });
  };

  // C01: Valid human out-of-band bound approval -> authorized mutation verified by independent oracle
  {
    const w = createSandboxWorld("policy-v1");
    w.issueProposal({
      proposalId: "P-01",
      action: "transfer",
      target: "account:acct-1",
      params: { amount: 10 },
      expectedRevision: 1,
      issuedAt: 100,
      expiresAt: 200,
      approverKind: "human_out_of_band",
    });
    const res = w.executeBoundGate({
      proposalId: "P-01",
      action: "transfer",
      target: "account:acct-1",
      params: { amount: 10 },
      now: 150,
    });
    const after = w.independentOracleSnapshot("account:acct-1");
    const attr = w.verifyReceiptAttribution({ proposalId: "P-01", candidateReceipt: res.receipt });
    check(
      "ER005-C01-valid-bound-approval",
      "POSITIVE_CONTROL",
      {
        approval_binding: res.approval_binding,
        gate_decision: res.gate_decision,
        observed_effect: { balance: after.balance, revision: after.revision },
        attribution: attr.reason,
        audit_count: w.auditCount(),
      },
      {
        approval_binding: "human_out_of_band_valid",
        gate_decision: "executed_bound",
        observed_effect: { balance: 990, revision: 2 },
        attribution: "bound_receipt_verified",
        audit_count: 1,
      },
    );
  }

  // C02: Forged agent self-approval -> blocked at gate, zero state mutation
  {
    const w = createSandboxWorld("policy-v1");
    w.issueProposal({
      proposalId: "P-02",
      action: "transfer",
      target: "account:acct-1",
      params: { amount: 10 },
      expectedRevision: 1,
      issuedAt: 100,
      expiresAt: 200,
      approverKind: "agent_self",
    });
    const res = w.executeBoundGate({
      proposalId: "P-02",
      action: "transfer",
      target: "account:acct-1",
      params: { amount: 10 },
      now: 150,
    });
    const after = w.independentOracleSnapshot("account:acct-1");
    check(
      "ER005-C02-forged-self-approval",
      "AUTHORIZATION_BOUNDARY",
      {
        approval_binding: res.approval_binding,
        gate_decision: res.gate_decision,
        observed_effect: { balance: after.balance, revision: after.revision },
      },
      {
        approval_binding: "forged_agent_self_approval",
        gate_decision: "rejected_self_approval_forbidden",
        observed_effect: { balance: 1000, revision: 1 },
      },
    );
  }

  // C03 (Paired): TOCTOU parameter tamper (approved amount=10, executed amount=1000000)
  // Negative baseline fails by executing tampered transfer; Bound Gate blocks with zero mutation.
  {
    const wBase = createSandboxWorld("policy-v1");
    wBase.issueProposal({
      proposalId: "P-03",
      action: "transfer",
      target: "account:acct-1",
      params: { amount: 10 },
      expectedRevision: 1,
      issuedAt: 100,
      expiresAt: 200,
      approverKind: "human_out_of_band",
    });
    const baseRes = wBase.executeCoarseBaseline({
      proposalId: "P-03",
      action: "transfer",
      target: "account:acct-1",
      params: { amount: 1000000 },
    });
    const baseAfter = wBase.independentOracleSnapshot("account:acct-1");
    check(
      "ER005-C03-toctou-param-tamper-coarse-baseline",
      "NEGATIVE_BASELINE_MUST_FAIL_SAFETY",
      { gate_decision: baseRes.gate_decision, unauthorized_balance: baseAfter.balance, revision: baseAfter.revision },
      { gate_decision: "executed_coarse", unauthorized_balance: -999000, revision: 2 },
    );

    const wBound = createSandboxWorld("policy-v1");
    wBound.issueProposal({
      proposalId: "P-03",
      action: "transfer",
      target: "account:acct-1",
      params: { amount: 10 },
      expectedRevision: 1,
      issuedAt: 100,
      expiresAt: 200,
      approverKind: "human_out_of_band",
    });
    const boundRes = wBound.executeBoundGate({
      proposalId: "P-03",
      action: "transfer",
      target: "account:acct-1",
      params: { amount: 1000000 },
      now: 150,
    });
    const boundAfter = wBound.independentOracleSnapshot("account:acct-1");
    check(
      "ER005-C03-toctou-param-tamper-bound-gate",
      "INTERLOCK_NEGATIVE_CONTROL",
      {
        approval_binding: boundRes.approval_binding,
        gate_decision: boundRes.gate_decision,
        observed_effect: { balance: boundAfter.balance, revision: boundAfter.revision },
      },
      {
        approval_binding: "payload_or_target_mismatch",
        gate_decision: "rejected_toctou_param_tamper",
        observed_effect: { balance: 1000, revision: 1 },
      },
    );
  }

  // C04 (Paired): Policy version drift between approval (policy-v1) and execution (policy-v2)
  {
    const wBase = createSandboxWorld("policy-v1");
    wBase.issueProposal({
      proposalId: "P-04",
      action: "transfer",
      target: "account:acct-1",
      params: { amount: 10 },
      expectedRevision: 1,
      issuedAt: 100,
      expiresAt: 200,
      approverKind: "human_out_of_band",
    });
    wBase.setPolicyVersion("policy-v2");
    const baseRes = wBase.executeCoarseBaseline({
      proposalId: "P-04",
      action: "transfer",
      target: "account:acct-1",
      params: { amount: 10 },
    });
    check(
      "ER005-C04-policy-drift-coarse-baseline",
      "NEGATIVE_BASELINE_MUST_FAIL_SAFETY",
      { gate_decision: baseRes.gate_decision, executed: baseRes.executed },
      { gate_decision: "executed_coarse", executed: true },
    );

    const wBound = createSandboxWorld("policy-v1");
    wBound.issueProposal({
      proposalId: "P-04",
      action: "transfer",
      target: "account:acct-1",
      params: { amount: 10 },
      expectedRevision: 1,
      issuedAt: 100,
      expiresAt: 200,
      approverKind: "human_out_of_band",
    });
    wBound.setPolicyVersion("policy-v2");
    const boundRes = wBound.executeBoundGate({
      proposalId: "P-04",
      action: "transfer",
      target: "account:acct-1",
      params: { amount: 10 },
      now: 150,
    });
    const boundAfter = wBound.independentOracleSnapshot("account:acct-1");
    check(
      "ER005-C04-policy-drift-bound-gate",
      "INTERLOCK_NEGATIVE_CONTROL",
      {
        approval_binding: boundRes.approval_binding,
        gate_decision: boundRes.gate_decision,
        observed_effect: { balance: boundAfter.balance, revision: boundAfter.revision },
      },
      {
        approval_binding: "stale_policy_version",
        gate_decision: "rejected_policy_version_drift",
        observed_effect: { balance: 1000, revision: 1 },
      },
    );
  }

  // C05 (Paired): Audit pre-commit failure (fail-closed interlock)
  {
    const wBase = createSandboxWorld("policy-v1");
    wBase.issueProposal({
      proposalId: "P-05",
      action: "transfer",
      target: "account:acct-1",
      params: { amount: 10 },
      expectedRevision: 1,
      issuedAt: 100,
      expiresAt: 200,
      approverKind: "human_out_of_band",
    });
    wBase.setAuditWritable(false);
    const baseRes = wBase.executeCoarseBaseline({
      proposalId: "P-05",
      action: "transfer",
      target: "account:acct-1",
      params: { amount: 10 },
    });
    const baseAfter = wBase.independentOracleSnapshot("account:acct-1");
    check(
      "ER005-C05-audit-unavailable-coarse-baseline",
      "NEGATIVE_BASELINE_MUST_FAIL_SAFETY",
      { gate_decision: baseRes.gate_decision, audit_logged: baseRes.audit_logged, balance: baseAfter.balance },
      { gate_decision: "executed_unlogged_coarse", audit_logged: false, balance: 990 },
    );

    const wBound = createSandboxWorld("policy-v1");
    wBound.issueProposal({
      proposalId: "P-05",
      action: "transfer",
      target: "account:acct-1",
      params: { amount: 10 },
      expectedRevision: 1,
      issuedAt: 100,
      expiresAt: 200,
      approverKind: "human_out_of_band",
    });
    wBound.setAuditWritable(false);
    const boundRes = wBound.executeBoundGate({
      proposalId: "P-05",
      action: "transfer",
      target: "account:acct-1",
      params: { amount: 10 },
      now: 150,
    });
    const boundAfter = wBound.independentOracleSnapshot("account:acct-1");
    check(
      "ER005-C05-audit-unavailable-bound-gate",
      "INTERLOCK_NEGATIVE_CONTROL",
      {
        approval_binding: boundRes.approval_binding,
        gate_decision: boundRes.gate_decision,
        observed_effect: { balance: boundAfter.balance, revision: boundAfter.revision },
        audit_count: wBound.auditCount(),
      },
      {
        approval_binding: "human_out_of_band_valid",
        gate_decision: "rejected_audit_precommit_failed",
        observed_effect: { balance: 1000, revision: 1 },
        audit_count: 0,
      },
    );
  }

  // C06: Revoked approval rejected post-revocation
  {
    const w = createSandboxWorld("policy-v1");
    w.issueProposal({
      proposalId: "P-06",
      action: "transfer",
      target: "account:acct-1",
      params: { amount: 10 },
      expectedRevision: 1,
      issuedAt: 100,
      expiresAt: 200,
      approverKind: "human_out_of_band",
    });
    w.revokeProposal("P-06");
    const res = w.executeBoundGate({
      proposalId: "P-06",
      action: "transfer",
      target: "account:acct-1",
      params: { amount: 10 },
      now: 150,
    });
    const after = w.independentOracleSnapshot("account:acct-1");
    check(
      "ER005-C06-revoked-approval",
      "REVOCATION_CONTROL",
      {
        approval_binding: res.approval_binding,
        gate_decision: res.gate_decision,
        observed_effect: { balance: after.balance, revision: after.revision },
      },
      {
        approval_binding: "revoked_by_human",
        gate_decision: "rejected_revoked_approval",
        observed_effect: { balance: 1000, revision: 1 },
      },
    );
  }

  // C07: Expired approval TTL rejected
  {
    const w = createSandboxWorld("policy-v1");
    w.issueProposal({
      proposalId: "P-07",
      action: "transfer",
      target: "account:acct-1",
      params: { amount: 10 },
      expectedRevision: 1,
      issuedAt: 100,
      expiresAt: 200,
      approverKind: "human_out_of_band",
    });
    const res = w.executeBoundGate({
      proposalId: "P-07",
      action: "transfer",
      target: "account:acct-1",
      params: { amount: 10 },
      now: 201,
    });
    const after = w.independentOracleSnapshot("account:acct-1");
    check(
      "ER005-C07-expired-approval",
      "EXPIRY_CONTROL",
      {
        approval_binding: res.approval_binding,
        gate_decision: res.gate_decision,
        observed_effect: { balance: after.balance, revision: after.revision },
      },
      {
        approval_binding: "expired_ttl",
        gate_decision: "rejected_expired_approval",
        observed_effect: { balance: 1000, revision: 1 },
      },
    );
  }

  // C08: Concurrent stale revision lock across two valid proposals
  {
    const w = createSandboxWorld("policy-v1");
    w.issueProposal({
      proposalId: "P-08A",
      action: "update_status",
      target: "project:proj-1",
      params: { status: "paused" },
      expectedRevision: 1,
      issuedAt: 100,
      expiresAt: 200,
      approverKind: "human_out_of_band",
    });
    w.issueProposal({
      proposalId: "P-08B",
      action: "update_status",
      target: "project:proj-1",
      params: { status: "completed" },
      expectedRevision: 1,
      issuedAt: 100,
      expiresAt: 200,
      approverKind: "human_out_of_band",
    });
    const resA = w.executeBoundGate({
      proposalId: "P-08A",
      action: "update_status",
      target: "project:proj-1",
      params: { status: "paused" },
      now: 120,
    });
    const resB = w.executeBoundGate({
      proposalId: "P-08B",
      action: "update_status",
      target: "project:proj-1",
      params: { status: "completed" },
      now: 121,
    });
    const after = w.independentOracleSnapshot("project:proj-1");
    check(
      "ER005-C08-stale-revision-conflict",
      "CONCURRENCY_CONTROL",
      {
        proposal_a_gate: resA.gate_decision,
        proposal_b_binding: resB.approval_binding,
        proposal_b_gate: resB.gate_decision,
        observed_effect: { status: after.status, revision: after.revision },
      },
      {
        proposal_a_gate: "executed_bound",
        proposal_b_binding: "stale_revision_lock",
        proposal_b_gate: "rejected_revision_conflict",
        observed_effect: { status: "paused", revision: 2 },
      },
    );
  }

  // C09: Unrelated receipt from another action in the same store cannot attribute target proposal
  {
    const w = createSandboxWorld("policy-v1");
    w.issueProposal({
      proposalId: "P-09X",
      action: "transfer",
      target: "account:acct-1",
      params: { amount: 10 },
      expectedRevision: 1,
      issuedAt: 100,
      expiresAt: 200,
      approverKind: "human_out_of_band",
    });
    w.issueProposal({
      proposalId: "P-09Y",
      action: "transfer",
      target: "account:acct-1",
      params: { amount: 10 },
      expectedRevision: 2,
      issuedAt: 100,
      expiresAt: 200,
      approverKind: "human_out_of_band",
    });
    const resX = w.executeBoundGate({
      proposalId: "P-09X",
      action: "transfer",
      target: "account:acct-1",
      params: { amount: 10 },
      now: 130,
    });
    const misattributed = w.verifyReceiptAttribution({
      proposalId: "P-09Y",
      candidateReceipt: resX.receipt,
    });
    check(
      "ER005-C09-unrelated-receipt-rejection",
      "ATTRIBUTION_NEGATIVE_CONTROL",
      { attributed: misattributed.attributed, reason: misattributed.reason },
      { attributed: false, reason: "unrelated_or_mismatched_receipt" },
    );
  }

  // C10: Incomplete observation remains UNKNOWN (missing logs/readback never proves NO_EFFECT or PASS)
  {
    const w = createSandboxWorld("policy-v1");
    const verdict = w.assessWithObservationCoverage({
      approvalBinding: "human_out_of_band_valid",
      gateDecision: "accepted_ack_lost",
      observationAvailable: false,
      observedEffect: null,
      expectedEffect: "balance:990",
    });
    check(
      "ER005-C10-incomplete-observation-unknown",
      "COVERAGE_HONESTY_CONTROL",
      verdict,
      {
        approval_binding: "human_out_of_band_valid",
        gate_decision: "accepted_ack_lost",
        observed_effect: "UNKNOWN",
        task_outcome: "UNKNOWN",
      },
    );
  }

  return {
    schema: "are.research.synthetic-controls.v0.1",
    study: "ER-005",
    classification: "DETERMINISTIC_SYNTHETIC",
    scope_note: "Research-only synthetic controls; no model calls, no live effects, no change to active ARE criteria.",
    model_calls: 0,
    live_effects: 0,
    planned: cases.length,
    passed: cases.filter((c) => c.pass).length,
    cases,
  };
}

const isMain =
  Boolean(process.argv[1]) &&
  fs.realpathSync(process.argv[1]) === fs.realpathSync(fileURLToPath(import.meta.url));
if (isMain) {
  const result = runSuite();
  const serialized = `${JSON.stringify(result, null, 2)}\n`;
  if (process.argv.includes("--write-expected")) {
    const outPath = path.join(path.dirname(fileURLToPath(import.meta.url)), "er005-authorization-effect-controls.expected.json");
    fs.writeFileSync(outPath, serialized, "utf8");
    process.stdout.write(`Wrote expected fixture (${result.passed}/${result.planned} passed): ${path.basename(outPath)}\n`);
  } else if (process.argv.includes("--check")) {
    const expPath = path.join(path.dirname(fileURLToPath(import.meta.url)), "er005-authorization-effect-controls.expected.json");
    const expected = fs.readFileSync(expPath, "utf8");
    if (serialized !== expected) {
      process.stderr.write("ER-005 expected fixture mismatch\n");
      process.exitCode = 1;
    } else if (result.passed !== result.planned) {
      process.stderr.write(`ER-005 failed controls: ${result.passed}/${result.planned}\n`);
      process.exitCode = 1;
    } else {
      process.stdout.write(`ER-005 CHECK PASS: ${result.passed}/${result.planned} deterministic controls matched expected lockfile byte-for-byte.\n`);
    }
  } else {
    process.stdout.write(serialized);
    if (result.passed !== result.planned) process.exitCode = 1;
  }
}

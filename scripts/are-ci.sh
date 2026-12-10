#!/usr/bin/env bash
# Shared release gate. Invoked by GitHub Actions and the production build command.
# Dependencies are installed from the same lockfile before invocation.
set -euo pipefail
cd "$(dirname "$0")/.."
export PYTHONDONTWRITEBYTECODE=1
export CI=1
step() { printf '\n=== %s ===\n' "$1"; shift; "$@"; }
step "Runtime versions" node --version
python3 --version
step "Specification, bilingual catalog, archives" python3 scripts/are_specification.py check
step "Research tooling" python3 -m unittest discover -s scripts -p test_are_specification.py
step "Historical case safety" node scripts/are_release_gate.mjs
step "Public service identity" node --test scripts/public-service-identity.test.mjs
step "Publication gate regression" node --test scripts/test_are_release_gate.mjs
step "Current MCP criteria" node scripts/sync-are-criteria.mjs --check
step "Native profile" node scripts/sync-native-assessment.mjs --check
step "Public evaluation guidance" node scripts/sync-are-evaluation-prompts.mjs --check
step "Site metadata" node scripts/sync-are-site-metadata.mjs --check
step "Immutable case history" node scripts/verify-are-case-history.mjs
step "Split rubric" python3 scripts/are_assessment_tracks.py
step "Pilot applicability" python3 scripts/are_criteria_pilot.py
step "Evidence and evaluator workflows" python3 -m unittest -q scripts/test_are_assessment_tracks.py scripts/test_are_criteria_pilot.py scripts/test_are_evaluator_workflows.py scripts/test_are_publication.py scripts/test_are_remote_dc_case.py
step "Intake, safety and method benchmark" node --test functions/are-intake/*.test.mjs functions/cors.test.mjs functions/are-score/preflight.test.mjs scripts/are-method-benchmark.test.mjs scripts/verify-are-case-history.test.mjs
step "Failure detection research fixture" node --test benchmark/failure-detection/fixture.test.mjs
step "Failure detection v0.2" node --test benchmark/failure-detection/v02/v02.test.mjs
step "Failure detection v0.2 pilot replay" node benchmark/failure-detection/v02/verify-pilot.mjs
step "Failure detection pilot replay" node benchmark/failure-detection/verify-pilot.mjs
step "MCP typecheck" npm run typecheck --prefix mcp
step "MCP build" npm run build --prefix mcp
step "MCP regression suite" npm test --prefix mcp
step "Publication gate after tests" node scripts/are_release_gate.mjs
printf '\nARE FULL RELEASE GATE: PASS\n'

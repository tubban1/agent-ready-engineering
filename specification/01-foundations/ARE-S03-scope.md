# Scope, boundaries and assessment object taxonomy
> Document ID: ARE-S03
> v0.1.0 | 2026-12-04 | Status: WORKING_DRAFT
> Language: English (canonical). Chinese reading aid: `ARE-S03-scope.zh.md`.

## Definition
Represent an assessment as (target identity and revision S, agent A, task T, environment E, authorization P, resource envelope B, acceptance/risk K). Record a configuration fingerprint where possible. Target changes require a new assessment or explicitly justified evidence reuse. Product, agent performance and adopter governance are distinct axes.

## Taxonomy
| Perspective | Meaning | Examples |
| --- | --- | --- |
| SOFTWARE | Behavior-bearing digital systems | Applications, infrastructure, integrated systems, workflows |
| INTERFACE | Interaction boundary | MCP, API, CLI, GUI, SDK, SQL |
| DATA | Information-bearing resources | Files, databases, datasets, data services |
Seven currently supported target types are SOFTWARE, INTERFACE, DATA, MCP_SERVER, IT_INFRASTRUCTURE, INTEGRATED_SYSTEM and BUSINESS_WORKFLOW. A data service may also be an interface or software; record primary perspective and secondary views, never count one observation twice as independent evidence.

## Admission
A public URL is not required for a manual assessment: local stdio, source-only, native UI, CLI, data and private API are valid when authorized. Source-only evidence establishes only source-visible findings, not runtime or end-to-end execution. Automatic internal batch discovery is restricted by the current verified public MCP policy; this is an intake policy, not a theoretical condition.

## System boundary
Specify upstream data trust, downstream effects, host/tool dependencies, humans and physical actuators. A cyber-physical task may be assessed at its digital boundary; physical effects need a suitable physical oracle and safety authorization. Software readiness does not itself certify robot safety, organizational governance, legal compliance, model alignment or agent intelligence.

## Composition and exclusions
A workflow readiness claim requires evidence across all in-scope critical transitions; component passes are insufficient. A non-agent alternative may be preferable economically. Do not exclude ordinary software merely because no MCP exists. Unavailable authorization or execution environment yields blocked/unknown, not inferred failure.

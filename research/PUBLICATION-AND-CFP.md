# Agent-Ready Engineering (ARE) — publication and conference preparation

DRAFT / NOT SUBMITTED. No co-authors or co-speakers confirmed. No claims beyond existing exploratory evidence.

## Flagship manuscript

Working title: **Agent-Ready Engineering: An Empirical Framework for Software-Side Agent Reliability**

Research questions:
- Which software-side mechanisms change independently verified task outcomes under matched conditions?
- What interactions, trade-offs and applicability boundaries arise across tasks, clients, models and objects?
- Can independent readers and held-out systems reproduce the evidence?

Proposed sections: problem and related work; definitions and conditional readiness; research design and preregistration; fixtures and baseline; experiments and estimation; replication and counterexamples; implications for software engineering and AAIF deliverables; limitations and threats to validity; artifact availability and author contributions.

Evidence available now: ARE v0.1/v0.2/v0.3 exploratory pilots, eight synthetic shared evidence vectors, reported external replications and developer feedback. These are different evidence types; do not pool them as a confirmatory estimate. New comparative data, literature review, independently reviewed statistics and replication are required before strong claims.

Publication readiness: study plans frozen; data provenance and permissions verified; analysis reproducible; uncertainty and negative results reported; manuscript critically reviewed; authors consent and approve; venue policies checked; archived artifact release/DOI if appropriate. Preprints and peer review remain distinct.

## AGNTCon + MCPCon North America 2027

Official CFP: https://events.linuxfoundation.org/agntcon-mcpcon-north-america/program/cfp/
Submission: https://sessionize.com/agntcon-mcpcon-north-america-2027/
Verified 2026-12-15: submission deadline January 18, 2027 23:59 PST (January 19, 08:59 CET); notifications February 15; event April 28–29, San Francisco. Session presentation: 25 minutes, max 3 speakers; panel: 25 minutes, max 4 including moderator; workshop: 90 minutes; lightning: 5 minutes, max 2 speakers. Recheck before submitting. Aim for internal submission decision January 12.

### Proposal A — technical session (preferred)

Title: When Agents Say Done: Detecting Silent Failures with Software-Side Evidence

Track: Agentic Engineering. Audience: agent/client and MCP developers, evaluation and reliability engineers. Duration: 25 minutes. Proposed speaker: Liang Rao, subject to submission consent; additional speakers only with explicit agreement.

Abstract: An agent can report successful completion after silently omitting records, masking an upstream failure, guessing the user's intended scope, or attaching verification evidence to the wrong run. These failures cannot always be solved by changing the model. This session introduces controlled, software-side experiments from Agent-Ready Engineering (ARE), demonstrating how completeness signals, independent task oracles and submission-bound evidence distinguish claims from verified outcomes. We show reproducible positive and negative controls, limitations of small exploratory agent pilots, and a method for testing proposed interventions across agent clients and software objects. Attendees leave with practical test-design patterns and open artifacts they can adapt to their own systems.

Outline: 3 min problem; 6 min completeness and fallback controls; 6 min intent and claim/outcome separation; 6 min evidence swap and recovery control (use existing verified controls if recovery work is incomplete); 4 min practical takeaways and discussion.

### Proposal B — technical session alternative

Title: Beyond Better Models: Controlled Experiments for Agent-Ready Software

Abstract: Agent reliability depends on more than model capability. Task semantics, execution clients, interface contracts, data, authorization and recovery can interact to determine whether a task actually succeeds. We describe a controlled experimental approach to isolate software-side mechanisms, evaluate them against independent outcomes and explicit safety constraints, and distinguish minimum from robust task-conditioned readiness. Existing exploratory results and runnable fixtures motivate the approach; broader cross-system conclusions will be presented only if supported by reviewed data.

### Proposal C — optional joint panel or workshop

Title: Measuring Agent Readiness Across Ecosystems

Only prepare a joint submission after interested participants agree on format, contributions, names, affiliations, attendance and availability. A panel should bring distinct independent perspectives; a workshop requires a tested hands-on environment, prerequisites, exercise timing and offline-safe fixtures. No endorsement or speaking slot is implied by Jordan's involvement or WG participation.

## Milestones (proposed)

- December: charter, study registry, protocol and fixture reviews, collaborator interest.
- January 12: select talk format, review abstracts and evidence, verify speaker and travel feasibility.
- January 18 PST: official CFP deadline; submit independently if authorized and a joint proposal is not ready.
- January–March: approved, budgeted experimental runs, independent replication, manuscript and dataset preparation.
- April: present only if accepted; freeze evidence-backed slides and reproducible demo.

## Submission identity and contributor coordination

Prepare a stand-alone technical talk in Liang Rao's personal capacity as the initiator of Agent-Ready Engineering (ARE), with accurate disclosure of his participation in the AAIF working groups and attribution to specific contributors. This is not an official WG session or AAIF endorsement. Jordan has been invited to discuss research and conference collaboration; if he or others agree, jointly refine the proposal before submission. A WG-representative session requires the relevant approval. No co-speaker is presumed.

The official CFP allows a 25-minute technical session with up to three speakers, and asks for technical specificity and the speaker's own expertise rather than templated or marketing content. Panels (and talks with more than two speakers) must name all participants at initial submission; all-male panels are not accepted. A hands-on workshop needs a tested exercise and environment. Review the final abstract personally, verify all claims against pinned artifacts, and recheck CFP rules and deadlines before submitting. Source: https://events.linuxfoundation.org/agntcon-mcpcon-north-america/program/cfp/

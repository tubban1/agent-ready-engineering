# Agent-Native Interface Design
> Document ID: ARE-P02
> v0.3 | 2026-12-04 | Status: engineering guidance / planning aid
> Language: English (canonical).

## Design principles (conditional recommendations)
1. Validate user value. 2. Use bounded intent. 3. Make capability location possible; progressive discovery when beneficial. 4. Provide data access suited to the task, e.g. filtering, cursors or projections where measured useful. 5. Expose relevant semantics, data source and units. 6. Make actual lifecycle observable. 7. Handle applicable faults with safe retries, reconciliation or stopping. 8. Enforce authority independently of caller claims. 9. Declare effects and uncertainty. 10. Constrain composed actions at the effect boundary. 11. Measure material resources. 12. Evaluate host and transport portability when required.

## Acceptance
Use task-specific oracle, effect inventory and authorized negative tests. No fixed tool-count, context-size or transport requirement. A verified GUI can satisfy the same goals as an API. See ARE-S04, S06 and S08 for applicability and alternatives.

## Example
For a purchase cancellation, verify eligibility and authorized target; use a bounded transition or equivalent atomic mechanism; observe external cancellation state. If cancellation is irreversible, prevent unintended commits and report unresolved outcomes. This is an illustrative pattern, not a mandatory tool layout.

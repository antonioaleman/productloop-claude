---
name: report-delivery
description: Record in Productloop what was delivered for an item (PL-I7), with its links, status and gaps against the spec. Use after a pull request, a merge or a release, or when the user asks to update Productloop.
---

# Report a delivery

1. Identify the item. `loope_get_context` lists the items of a Loop with their references. If the work covers several items, prepare one report per item.
2. Compare what was built with the acceptance criteria of the item. Use the actual diff and the test results, not the plan.
3. Prepare the report:
   - status: `en_cours` (in progress), `livre` (delivered), `en_production` (live) or `abandonne` (dropped);
   - links to the pull request or the release;
   - what was delivered, in words a non-developer understands;
   - gaps (`ecarts`): every criterion not met or not checked. If each one was checked and met, tell the user there is no gap and leave `ecarts` out of the call: any text there is recorded as a gap.
4. Show the report to the user and wait for their agreement. The report replaces the item's current status.
5. Call `loope_report_delivery`.

Use `en_production` only when the user confirms that it is live. If the work revealed something useful for next time, such as a wrong estimate, offer to add it with `loope_report_learning_candidate`.

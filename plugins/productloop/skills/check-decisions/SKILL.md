---
name: check-decisions
description: Find out what the team already decided, and why, from the Productloop Decision Log. Use for questions such as "why did we drop PDF export?" or "was this already decided?", or before reopening a product choice.
---

# Check past decisions

1. If the question is about one Loop, call `loope_get_decisions` with its reference. Ask for the source quotes when the user wants proof or context.
2. If the question covers the whole workspace, call `decision_log_ask` with the question in the user's language. An OpenAI model called by Productloop writes that answer, so say so when you give it, and ask once, with a precise question.
3. Answer in a few sentences: what was decided, by whom, when, why, and which alternatives were rejected. Give the decision reference.
4. If nothing matches, say that no recorded decision was found. Do not guess one from the code or from general knowledge.

If the user's plan contradicts a decision, show both side by side. The decision can be changed, but only by a person in Productloop.

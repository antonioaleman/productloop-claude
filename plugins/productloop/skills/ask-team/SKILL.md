---
name: ask-team
description: Send a product question to the person responsible in Productloop, or read the answer to one sent earlier (PL-Q3). Use when work is blocked on a product choice that the user cannot make alone.
---

# Ask the team a product question

## Send a question

1. Check first that the answer is not already in the Loop: `loope_get_context` or `loope_get_decisions`.
2. Write the question for someone who does not read code: one sentence, the context they need, two to four options with what each one changes, and the option you suggest.
3. Show the draft to the user. Send it with `agent_ask_question` once they agree.
4. Give the user the question reference. Continue with the work that does not depend on the answer.

The suggested option is never applied on its own. Until a person answers, treat the question as open.

## Read an answer

Call `agent_get_answer` with the reference. Report the status, the chosen option and the decision it created. If it is still pending, say so and do not assume an answer.

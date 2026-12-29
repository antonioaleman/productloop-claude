---
name: capture-decisions
description: Propose the decisions, open questions and postponed ideas of the current conversation to Productloop, for human review. Use only when the user asks to save, log or capture what was decided here.
---

# Capture the decisions of this conversation

1. Go through the current conversation only. Do not read other conversations, memory or files for this.
2. Keep what matters for the product:
   - `decision`: a choice that was settled, with its reason;
   - `question`: something left open for a person to decide;
   - `idee`: an idea postponed or set aside;
   - `livrable`: something that was delivered;
   - `base`: a lasting rule of the product.
3. For each one, write a short title, one or two plain sentences, and the exact quote that proves it. No quote, no candidate.
4. Leave out code details, secrets and personal data.
5. Show the numbered list and let the user remove or correct entries.
6. After they agree, send the list with one `session_report_candidates` call. Add the Loop reference if the user knows it.
7. Say how many candidates were received, and that they wait for review in Productloop, under Knowledge, "To review".

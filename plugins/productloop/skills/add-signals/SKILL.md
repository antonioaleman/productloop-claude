---
name: add-signals
description: Send customer feedback, support messages or interview quotes to a Productloop Loop as signals. Use when the user pastes or points to feedback and wants it recorded in Productloop.
---

# Add customer signals

1. Choose the Loop. Call `loope_list` if the user did not name one, and ask when several could fit.
2. Split the feedback into separate signals: one person and one topic per signal.
3. Keep the exact words. Do not summarize, translate or correct a quote.
4. Remove passwords, keys and payment details. Point out personal data that is not needed, such as a phone number, and leave it out unless the user wants it kept.
5. Show the list: quote, who said it, source. Send it only after the user agrees, with one `loope_report_signal` call per signal.
6. Report how many were added and give the Loop reference.

A signal stays a signal until a person turns it into a need in Productloop.

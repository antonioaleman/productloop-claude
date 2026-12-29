---
description: Reread past Claude Code sessions of this folder and propose their decisions to Productloop, for review
argument-hint: "[--max 100] [--tout]"
allowed-tools: Bash(node:*)
disable-model-invocation: true
---

Result of the session history import for this folder:

!`node "${CLAUDE_PLUGIN_ROOT}/scripts/backfill.mjs" --dossier "$(pwd)" $ARGUMENTS`

Summarize this result in one or two sentences, in the user's language: sessions read, candidates sent, and that they wait for review in Productloop, under Knowledge, "To review". Send nothing else.

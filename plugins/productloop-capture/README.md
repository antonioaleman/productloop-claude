# Productloop Capture for Claude Code

Optional companion of the `productloop-ai` plugin, for Claude Code only. It proposes the decisions of your finished sessions to Productloop. A person reviews them before they count.

## What it runs and sends

- **When a session ends**, a hook reads that session's transcript on your machine. It removes known secret formats, then asks Claude Code itself (`claude -p`) to extract decisions, open questions, postponed ideas and deliverables. This uses your Claude plan.
- **It sends** only those short candidates to `https://app.productloop.ai`: title, one or two sentences, exact quote, confidence, plus the session identifier, its date and the name of the folder. The full transcript is never sent to Productloop.
- **`/productloop-capture:backfill`** does the same for past sessions of the current folder: the 30 most recent by default, `--max 100` for more, `--tout` to include sessions already sent.
- **Without a token, nothing runs.**

Candidates arrive in Productloop under Knowledge, "To review".

## Install

1. In Productloop, open Settings, MCP, and create a token that includes `session_report_candidates` (the "dev" scope has it).
2. In your shell: `export PRODUCTLOOP_TOKEN=plm_…`
3. In Claude Code: `/plugin install productloop-capture@productloop`, after adding the marketplace.

Optional variables: `PRODUCTLOOP_AUTEUR="Your name"` to sign the candidates, `PRODUCTLOOP_CAPTURE=off` to pause the capture, `PRODUCTLOOP_URL` to use another address.

Local files: log in `~/.productloop/capture.log`, sessions already sent in `~/.productloop/sessions-envoyees.json`. To stop, uninstall the plugin or revoke the token.

# Productloop for Claude

Give Claude the specs your team approved and the decisions behind them, then send feedback, questions and delivery reports back to Productloop.

[Productloop](https://productloop.ai/en) keeps the whole path of a feature in one place, called a Loop: customer quotes, Product Brief, PRD, Spec Brief, delivery and results. People approve each step. This plugin lets Claude read that work and add to it. It can never approve a deliverable or change a decision.

## What you can ask

| Ask Claude | Skill |
| --- | --- |
| "Build PL-L12 from its approved spec" | `build-from-spec` |
| "Why did we drop PDF export?" | `check-decisions` |
| "Ask the team whether guests can export" | `ask-team` |
| "Add these three support messages to PL-L12" | `add-signals` |
| "Report PL-I7 as delivered, with this pull request" | `report-delivery` |
| "Save what we decided in this conversation" | `capture-decisions` |
| "Where are we on our Loops this week?" | `loop-status` |

Claude shows you what it is about to send before it adds anything to Productloop.

## Connect

1. Install the plugin. In Claude Code: `/plugin marketplace add antonioaleman/productloop-claude`, then `/plugin install productloop-ai@productloop`.
2. Connect the Productloop connector. In Claude Code, run `/mcp`, choose `productloop` and sign in.
3. On the Productloop page, choose the workspace and what Claude may do: read only, or read and add.

You need to be an admin of a Productloop workspace on Pro, or on the free Pro trial. There is no token to copy.

Not an admin? Ask one to create a token for you in Productloop, under Settings, MCP. Then add the server yourself, and the skills use it:

```
claude mcp add --transport http productloop https://productloop.ai/api/public/mcp --header "Authorization: Bearer <your token>"
```

Installed it as `productloop`, before 1.0.1? Run `/plugin uninstall productloop@productloop`, then install `productloop-ai@productloop`.

Coming from version 0.1? Automatic capture at the end of a session, and `backfill`, are now in a separate plugin: `/plugin install productloop-capture@productloop`.

## What it sends and where

- The plugin contains instructions and one remote connector, `https://productloop.ai/api/public/mcp`. It has no hook, no script and no local program.
- Claude sends the parameters of each tool call to Productloop: a reference, a question, or the text you agreed to add.
- It does not read your other conversations or Claude's memory.
- Productloop logs every call. You can disconnect at any time in Productloop, under Settings, MCP.

[Privacy policy](https://productloop.ai/confidentialite) · [Terms](https://productloop.ai/conditions) · Support: antonio@productloop.ai

## No Productloop account?

Our free [PRD and Spec Brief templates](https://github.com/antonioaleman/prd-spec-templates) work without one.

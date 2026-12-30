# Productloop plugins for Claude

Two plugins, one marketplace:

- **[productloop](plugins/productloop/README.md)**: connects Claude to your Productloop workspace, with seven skills to build from approved specs, check decisions, ask the team, add feedback and report deliveries. No token, no script.
- **[productloop-capture](plugins/productloop-capture/README.md)**: optional, Claude Code only. Proposes the decisions of your finished sessions to Productloop, for human review.

```
/plugin marketplace add antonioaleman/productloop-claude
/plugin install productloop-ai@productloop
```

Then run `/mcp` and sign in to Productloop. You need to be an admin of a workspace on Pro, or on the free Pro trial.

MIT license. Productloop: https://productloop.ai/en

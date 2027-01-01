# Productloop plugins for Claude

Two plugins, one marketplace:

- **[productloop](plugins/productloop/README.md)**: connects Claude to your Productloop workspace, with seven skills to build from approved specs, check decisions, ask the team, add feedback and report deliveries. No token, no script.
- **[productloop-capture](plugins/productloop-capture/README.md)**: optional, Claude Code only. Proposes the decisions of your finished sessions to Productloop, for human review.

```
/plugin marketplace add antonioaleman/productloop-claude
/plugin install productloop-ai@productloop
```

Then run `/mcp` and sign in to Productloop. You need to be an admin of a workspace on Pro, or on the free Pro trial.

Not an admin? Ask one to create a token for you in Productloop, under Settings, MCP. Then add the server yourself, and the skills use it:

```
claude mcp add --transport http productloop https://productloop.ai/api/public/mcp --header "Authorization: Bearer <your token>"
```

Installed it as `productloop`, before 1.0.1? Run `/plugin uninstall productloop@productloop`, then install `productloop-ai@productloop`. Coming from version 0.1? Automatic capture is now in `productloop-capture`.

No Productloop account? Our free [PRD and Spec Brief templates](https://github.com/antonioaleman/prd-spec-templates) work without one.

MIT license. Productloop: https://productloop.ai/en

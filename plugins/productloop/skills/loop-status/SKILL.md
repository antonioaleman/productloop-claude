---
name: loop-status
description: Summarize where product work stands in Productloop, such as phases, pending approvals, blocked questions and results against targets. Use for a status update, a weekly review or "where are we on X?".
---

# Summarize the state of the Loops

1. Call `loope_list`, with the phase or goal filter that matches the request. For one Loop, call `loope_get`.
2. For results and return on investment, call `portfolio_get_metrics`. Keep estimated and calculated figures apart, and name the period of each measurement.
3. Answer in this order: what needs someone's action now, what is moving, what is finished. Give the reference and the owner of each Loop.
4. When a figure has no measurement, write "not measured yet". Do not estimate it.

Keep it to one screen. If the user wants to record a new measurement, confirm the metric, value, period and source with them, then call `metrics_push`.

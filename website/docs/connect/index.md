---
title: Connect Your Agent
description: Run one of the two HHM Consulting agents against the Context Engine, then deploy it to Choreo Cloud.
---

# Connect Your Agent

[This repo]({{repo_url}}) has two agents that answer HHM Consulting questions through the Context Engine, one in Ballerina and one in Python. Pick one, run it, and deploy it to Choreo Cloud.

| Agent | Language | Guide |
| --- | --- | --- |
| `hhm_hr_agent` | Ballerina | [Choreo Labs Agent](choreo-labs-agent.md) |
| `hhm_management_agent` | Python | [Python Agent](python-agent.md) |

The repo also has `hhm_hr_rag_agent`, which answers without the engine. It queries the source systems directly and searches the Drive PDFs with RAG, so you can compare its answers with the engine's. It runs locally only. See its [README]({{repo_url}}/tree/main/agents/choreo/hhm_hr_rag_agent).

Both agents call the engine over MCP, with one tool: `get_context`. The model decides when to call it and writes the answer from what comes back.

## What you need

- The engine's MCP URL and an API token, from the demo site's [**Connect → MCP**]({{demo_mcp_url}}) page.
- An OpenAI API key.

Both agents send the token as `Authorization: Bearer <token>`. You only supply the token.

On the MCP page, name the token, choose when it expires, and select **Create token**. The page also shows the server URL.

![The demo site's MCP page](/img/demo/mcp-page.png)

## The chat contract

Both agents serve the same endpoint on port 8000.

```bash
curl -s localhost:8000/chat -H 'Content-Type: application/json' -d '{
  "session_id": "demo-1",
  "message": "Who are our contacts at Mosswood Hotels?"
}'
```

The reply carries the answer in `response`. Reuse a `session_id` to continue a conversation.

## Choreo Cloud

Anyone can sign up for [Choreo Cloud](https://console.cloud.choreolabs.com/agent-management) and deploy one of these agents. Point it at this repository and it builds and hosts the agent, and gives you:

- **An API endpoint**, so applications can call the agent.
- **Tracing**, so you can see each model and tool call behind an answer.
- **A chat window**, so others can try the agent without running anything.

Each guide ends with the deployment steps.

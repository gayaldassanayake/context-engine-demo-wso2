---
title: Choreo Labs Agent
---

import {Graph} from '@site/src/components/Diagram';

# Choreo Labs Agent

`hhm_hr_agent` is an agent written using the [Choreo Agent Builder](https://choreolabs.com/agent-builder/). It answers questions from HHM Consulting's Context Engine over MCP. It serves `POST /chat` on port 8000. The code is in `agents/choreo/hhm_hr_agent`.

![The hhmHrAgent AI Agent node in Agent Builder, triggered by the POST /chat Amp service, connected to the modelProvider OpenAI model and the contextEngine tool](/img/deploy/agent-builder-hhm-hr-agent.png)

The chat service triggers the `hhmHrAgent`. The agent uses OpenAI as the `modelProvider` and reaches the Context Engine through the `contextEngine` MCP.

## Before you start

- A copy of this repository:

  ```bash
  git clone {{repo_url}}.git
  cd {{github_repo}}
  ```

- [Ballerina](https://ballerina.io/downloads/) installed.
- The engine's MCP URL and an API token, from the demo site's [**Connect → MCP**]({{demo_mcp_url}}) page.
- An OpenAI API key.

## Settings

The agent reads these Ballerina configurables.

| Name | Required | Default | Purpose |
| --- | --- | --- | --- |
| `hhmContextEngineUrl` | Yes | None | The engine's MCP URL |
| `hhmContextEngineToken` | Yes | None | The engine's API token, sent as `Authorization: Bearer` |
| `openAiApiKey` | Yes | None | Your OpenAI API key |
| `model` | No | `gpt-5.4-mini` | The OpenAI model to use |
| `chatPort` | No | `8000` | The port to serve on |
| `chatTimeout` | No | `300` | Chat request timeout, in seconds |
| `hhmContextEngineTimeout` | No | `120` | Engine call timeout, in seconds |

Create `Config.toml` in `agents/choreo/hhm_hr_agent` with the contents below. The repository ignores this file, so your keys stay out of Git. `Config.toml.example` in the same folder lists every setting.

```toml
hhmContextEngineUrl = "<MCP URL from the demo site>"
hhmContextEngineToken = "<engine API token>"
openAiApiKey = "<key>"
```

## Run it locally

```bash
cd agents/choreo/hhm_hr_agent
bal run
```

Ask a question:

```bash
curl -s localhost:8000/chat -H 'Content-Type: application/json' -d '{
  "session_id": "demo-1",
  "message": "Who are our contacts at Mosswood Hotels, and who attended their kick-off meeting?"
}'
```

### Chat in Agent Builder

To chat with the agent inside Agent Builder, open the `hhmHrAgent` node's menu and pick **Chat**. Agent Builder adds `_agent_chat.bal`, a test-only chat service on the default HTTP listener (port 9090), and opens a chat panel. Restart the agent so the new service starts. The default listener times out after 60 seconds, and many answers take longer, so raise its timeout in `Config.toml`:

```toml
[ballerina.http.defaultListenerConfig]
timeout = 300.0
```

`_agent_chat.bal` is gitignored. It is for local testing only.

## Deploy to Choreo Cloud

The platform builds the agent from this repository, runs it in a Development environment, and adds an API endpoint, tracing, and a chat window.

<Graph
  label="How Choreo Cloud builds and runs the Choreo Labs Agent"
  width={740}
  height={320}
  nodes={[
    {id: 'gh', title: 'GitHub repo', sub: ['context-engine-demo', 'agents/choreo/hhm_hr_agent'], x: 110, y: 45, w: 200},
    {id: 'build', title: 'Ballerina build', x: 390, y: 45},
    {id: 'env', title: 'Environment variables', sub: 'BAL_CONFIG_VAR_*', x: 110, y: 165, w: 200},
    {id: 'agent', title: 'Agent', sub: 'POST /chat on 8000', x: 390, y: 165},
    {id: 'callers', title: 'Callers', sub: 'Try it or API key', x: 650, y: 165},
    {id: 'engine', title: 'Context Engine', x: 390, y: 285, accent: true},
    {id: 'model', title: 'Model provider', x: 650, y: 285},
  ]}
  edges={[
    {from: 'gh', to: 'build', label: 'build'},
    {from: 'build', to: 'agent', label: 'deploy'},
    {from: 'env', to: 'agent', dashed: true},
    {from: 'callers', to: 'agent'},
    {from: 'agent', to: 'engine', label: 'get_context'},
    {from: 'agent', to: 'model', out: ['bottom', 45], in: ['left', 0]},
  ]}
/>

Have the engine URL, the token, and an OpenAI key ready before you start.

<Steps level={3}>

### Create a project

Projects group agents. Open [Choreo Cloud](https://console.cloud.choreolabs.com/agent-management) and create one for the HHM agents from **Projects → Add project**.

![Create a project](/img/deploy/01-create-project.jpg)

### Add a platform-hosted agent from source

Inside the project, choose **New agent** (**Add Agent or AI Service** while the project is empty). Then choose **Platform-Hosted Agent**, so the platform builds and runs it, and **Source Code** as the source.

![Platform-hosted or externally-hosted](/img/deploy/02-add-agent.jpg)

![Source code or agent catalog](/img/deploy/03-source-type.jpg)

### Point it at the code

Give the agent a name; the handle is derived from it. The source is this repository, which is public, so keep **Public repository**:

| Setting | Value |
| --- | --- |
| Repository | `{{repo_url}}` |
| Branch | `main` |
| Project path | `/agents/choreo/hhm_hr_agent` |

![Agent details](/img/deploy/04-agent-details.jpg)

![Repository details](/img/deploy/05-repository.jpg)

### Build type and agent type

Under **Build Details**, choose **Ballerina**; the form starts on Python. Keep auto instrumentation on. The platform's tracing needs `ballerinax/amp`, which the agent already uses for its chat service.

The agent serves the platform's standard chat contract (`POST /chat` on port 8000, `{message, session_id, context}` in, `{response}` out), so it is a **Chat agent**. The default TCP readiness check on 8000 fits.

You don't need to attach an LLM provider or an MCP server. The agent brings its own model and calls the engine itself.

![Build and agent type](/img/deploy/06-build-and-type.jpg)

### Environment variables

Locally the agent reads `Config.toml`. On the platform, you set each Ballerina configurable with an environment variable named `BAL_CONFIG_VAR_` followed by the configurable's name in upper case. Add these under **Environment Variables**:

| Variable | What it holds | Secret |
| --- | --- | --- |
| `BAL_CONFIG_VAR_HHMCONTEXTENGINEURL` | The engine's MCP URL | yes |
| `BAL_CONFIG_VAR_HHMCONTEXTENGINETOKEN` | The engine's API token | yes |
| `BAL_CONFIG_VAR_BALLERINA_OBSERVE_TRACINGENABLED` | Set to `true` | no |
| `BAL_CONFIG_VAR_BALLERINA_OBSERVE_TRACINGPROVIDER` | Set to `amp` | no |
| `BAL_CONFIG_VAR_OPENAIAPIKEY` | Your OpenAI API key | yes |

To override the model, also set `BAL_CONFIG_VAR_MODEL`.

Mark the URL, the token, and the key as secrets. The form only lets you add a new row once the previous one has a value.

![Environment variables](/img/deploy/07-environment-variables.jpg)

### Build and deploy

**Create and deploy** starts the first build from the branch you set. It takes around five minutes, mostly spent resolving Ballerina dependencies. **Agent lifecycle → Build** lists each build, and its details show the stages and the log. When it completes, the platform deploys it to the Development environment.

![Builds](/img/deploy/08-build.jpg)

![Build stages and log](/img/deploy/08b-build-details.jpg)

**Deploy** shows when the environment is live, along with the agent's URL and its runtime settings: CORS on, API key authentication, and tracing. Change the environment variables later under **Configurations and Secrets**, then redeploy. After pushing new code, trigger a new build and deploy it.

![Deployment](/img/deploy/09-deploy.jpg)

### Try it

Ask a question in **Try it**, such as `What is Rosa Delgado's role, and which consultant works with her?` Simple questions come back in seconds. Questions that span many records, like the ones in [The engine vs document search](../engine-vs-document-search.md), take longer. The first call after a deploy is slower while the agent warms up, and the console may show `504: upstream request timeout`. Send the question again. Each run appears under **Observability → Traces**, including the `get_context` call.

![Try it](/img/deploy/10-try-it.jpg)

To call the agent from outside the console, use the invoke URL on the agent's overview page with an API key from **Security → Credentials**.

</Steps>

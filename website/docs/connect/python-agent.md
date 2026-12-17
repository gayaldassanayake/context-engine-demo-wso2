---
title: Python Agent
---

import {Graph} from '@site/src/components/Diagram';

# Python Agent

`hhm_management_agent` answers questions from HHM Consulting's Context Engine over MCP. It serves `POST /chat` and `GET /health` on port 8000. The code is in `agents/python/hhm_management_agent`.

## Before you start

- A copy of this repository:

  ```bash
  git clone {{repo_url}}.git
  cd {{github_repo}}
  ```

- Python 3.11 or later.
- The engine's MCP URL and an API token, from the demo site's [**Connect → MCP**]({{demo_mcp_url}}) page.
- An OpenAI API key.

## Settings

The agent reads these environment variables.

| Name | Required | Default | Purpose |
| --- | --- | --- | --- |
| `CONTEXT_ENGINE_MCP_URL` | Yes | None | The engine's MCP URL |
| `CONTEXT_ENGINE_API_KEY` | Yes | None | The engine's API token, sent as `Authorization: Bearer` |
| `OPENAI_API_KEY` | Yes, unless `USE_LLM_PROVIDER` is `true` | None | Your OpenAI API key |
| `LLM_MODEL` | No | `gpt-5.4-mini` | The OpenAI model to use |
| `USE_LLM_PROVIDER` | No | `false` | Set to `true` to call the model through a Choreo Cloud LLM provider instead of your own key |
| `LLM_PROVIDER_URL` | When `USE_LLM_PROVIDER` is `true` | None | The provider's URL. Choreo Cloud sets it when you attach a provider. |
| `LLM_PROVIDER_KEY` | When `USE_LLM_PROVIDER` is `true` | None | The provider's key. Choreo Cloud sets it when you attach a provider. |
| `ADDITIONAL_GUIDANCE` | No | None | Extra instructions added to the agent's prompt |
| `AGENT_VERSION` | No | `dev` | A version label returned by `/health` and in each chat response |
| `AGENT_PORT` | No | `8000` | The port to serve on |

## Run it locally

```bash
cd agents/python/hhm_management_agent
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt

export CONTEXT_ENGINE_MCP_URL="<MCP URL from the demo site>"
export CONTEXT_ENGINE_API_KEY="<engine API token>"
export OPENAI_API_KEY="<key>"

python main.py
```

Ask a question:

```bash
curl -s localhost:8000/health

curl -s localhost:8000/chat -H 'Content-Type: application/json' -d '{
  "session_id": "demo-1",
  "message": "Who are our contacts at Mosswood Hotels, and who attended their kick-off meeting?"
}'
```

Reuse the same `session_id` to continue a conversation. To ask from the terminal instead, run `python cli.py "<question>"`. Run `python cli.py` with no question to start a chat.

## Deploy to Choreo Cloud

The platform builds the agent from this repository, runs it in a Development environment, and adds an API endpoint, tracing, and a chat window.

<Graph
  label="How Choreo Cloud builds and runs the Python Agent"
  width={740}
  height={320}
  nodes={[
    {id: 'gh', title: 'GitHub repo', sub: ['context-engine-demo', 'agents/python/hhm_management_agent'], x: 126, y: 45, w: 232},
    {id: 'build', title: 'Python build', sub: 'python main.py', x: 390, y: 45},
    {id: 'env', title: 'Environment variables', sub: 'CONTEXT_ENGINE_*, model key', x: 110, y: 165, w: 200},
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

Have the engine URL, the token, and a model key ready before you start.

<Steps level={3}>

### Create a project

Projects group agents. Open [Choreo Cloud](https://console.cloud.choreolabs.com/agent-management) and create a project from **Projects → Add project**, or use the one you made for the [Choreo Labs Agent](./choreo-labs-agent.md#deploy-to-choreo-cloud).

### Add a platform-hosted agent from source

Inside the project, choose **New agent** (**Add Agent or AI Service** while the project is empty). Then choose **Platform-Hosted Agent**, so the platform builds and runs it, and **Source Code** as the source.

### Point it at the code

Give the agent a name; the handle is derived from it. The source is this repository, which is public, so keep **Public repository**:

| Setting | Value |
| --- | --- |
| Repository | `{{repo_url}}` |
| Branch | `main` |
| Project path | `/agents/python/hhm_management_agent` |

![Agent details](/img/deploy/python-01-agent-details.jpg)

![Repository details](/img/deploy/python-02-repository.jpg)

### Build type and agent type

Set the build details:

- **Build type:** Python, version 3.11 or later
- **Start command:** `python main.py`
- **Auto instrumentation:** on, so the platform adds tracing
- **Agent type:** Chat agent (`POST /chat` on port 8000)

You don't need to attach an MCP server, because the agent calls the engine itself. Attach an LLM provider only if you use one in place of your own key, as described below.

![Build and agent type](/img/deploy/python-03-build-and-type.jpg)

### Environment variables

Add these under **Environment Variables**:

| Variable | What it holds | Secret |
| --- | --- | --- |
| `CONTEXT_ENGINE_MCP_URL` | The engine's MCP URL | yes |
| `CONTEXT_ENGINE_API_KEY` | The engine's API token | yes |
| `OPENAI_API_KEY` | Your OpenAI API key | yes |

To override the model, also set `LLM_MODEL`. To use a Choreo Cloud LLM provider instead of your own key, set `USE_LLM_PROVIDER=true` in place of `OPENAI_API_KEY` and attach the provider to the agent. Choreo Cloud then sets `LLM_PROVIDER_URL` and `LLM_PROVIDER_KEY`.

Mark the URL, the token, and the key as secrets. The form only lets you add a new row once the previous one has a value.

![Environment variables](/img/deploy/python-04-environment-variables.jpg)

### Build and deploy

**Create and deploy** starts the first build from the branch you set. It takes around five minutes. **Agent lifecycle → Build** lists each build, and its details show the stages and the log. When it completes, the platform deploys it to the Development environment.

![Builds](/img/deploy/python-05-build.jpg)

**Deploy** shows when the environment is live, along with the agent's URL and its runtime settings: CORS on, API key authentication, and tracing. Change the environment variables later under **Configurations and Secrets**, then redeploy. After pushing new code, trigger a new build and deploy it.

![Deployment](/img/deploy/python-06-deploy.jpg)

### Try it

Ask a question in **Try it**, such as `Who are our contacts at Mosswood Hotels, and who attended their kick-off meeting?` Simple questions come back in seconds. Questions that span many records, like the ones in [The engine vs document search](../engine-vs-document-search.md), take longer. The first call after a deploy is slower while the agent warms up, and the console may show `504: upstream request timeout`. Send the question again. Each run appears under **Observability → Traces**, including the `get_context` call.

![Try it](/img/deploy/python-07-try-it.jpg)

To call the agent from outside the console, use the invoke URL on the agent's overview page with an API key from **Security → Credentials**.

</Steps>

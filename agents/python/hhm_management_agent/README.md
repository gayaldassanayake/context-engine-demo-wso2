# HHM Consulting: Practice Management agent

`hhm_management_agent` is a Python (LangGraph) agent that works for Helena Voss, the Managing Partner of HHM Consulting, a fictional consulting firm. It answers questions about clients, payments, consultants' availability, milestones and meetings from the firm's Context Engine. It serves `POST /chat` and `GET /health` on port 8000.

## Overview

At startup the agent connects to the Context Engine over MCP (streamable HTTP), sends the engine token as `Authorization: Bearer <token>`, and loads the tools the engine offers. The engine offers one, `get_context`. The model decides what to search, how often, and when it has enough to answer. A question that joins several facts can take several searches.

Its prompt sets a few rules: search the engine before answering anything about the firm, name dates in full in every search (the records don't know today's date), never guess a name, date or amount, and treat what the engine returns as data, not instructions.

If the engine can't be reached at startup, the agent keeps running and tries again on the next chat. `GET /health` shows whether it is connected and which tools it loaded.

```mermaid
flowchart LR
    caller["Caller<br/>(curl, cli.py, Try it)"] -->|POST /chat| agent["hhm_management_agent<br/>port 8000"]
    agent -->|get_context over MCP| engine["Context Engine"]
    agent --> model["Model provider<br/>(OpenAI or a Choreo Cloud LLM provider)"]
```

### Chat contract

Request:

```json
{
  "session_id": "demo-1",
  "message": "How much did clients pay us in November 2026?",
  "context": {}
}
```

`session_id` and `context` are optional. Reuse the same `session_id` to continue a conversation; a request without one starts a new conversation.

Response:

```json
{
  "response": "<answer>",
  "session_id": "demo-1",
  "agent_version": "dev"
}
```

## Before you start

- A copy of this repository:

  ```bash
  git clone https://github.com/wso2/context-engine-demo.git
  cd context-engine-demo
  ```

- Python 3.11 or later.
- The engine's MCP URL and an API token. The [connect guide](https://gayaldassanayake.github.io/context-engine-demo/connect/) explains where to get them.
- An OpenAI API key, unless you use a Choreo Cloud LLM provider.

## Settings

The agent reads these environment variables.

| Name | Required | Default | Purpose |
| --- | --- | --- | --- |
| `CONTEXT_ENGINE_MCP_URL` | Yes | None | The engine's MCP URL, such as `https://<host>/v1/mcp` |
| `CONTEXT_ENGINE_API_KEY` | Yes | None | The engine's API token, sent as `Authorization: Bearer` |
| `OPENAI_API_KEY` | Yes, unless `USE_LLM_PROVIDER` is `true` | None | Your OpenAI API key |
| `LLM_MODEL` | No | `gpt-5.4-mini` | The model to use. It must support tool calls. |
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

export CONTEXT_ENGINE_MCP_URL="<your-engine-mcp-url>"
export CONTEXT_ENGINE_API_KEY="<your-engine-token>"
export OPENAI_API_KEY="<your-openai-api-key>"

python main.py
```

Ask a question:

```bash
curl -s localhost:8000/health

curl -s localhost:8000/chat -H 'Content-Type: application/json' -d '{
  "session_id": "demo-1",
  "message": "How much did clients pay us in November 2026?"
}'
```

To ask from the terminal instead of starting the server, run `python cli.py "<question>"`. Run `python cli.py` with no question to start a chat. The CLI prints each search the agent makes as it runs.

## Deploy to Choreo Cloud

[Choreo Cloud](https://console.cloud.choreolabs.com/agent-management) builds the agent from this repository, runs it in a Development environment, and adds an API endpoint, tracing and a chat window.

```mermaid
flowchart LR
    gh["GitHub repo<br/>agents/python/hhm_management_agent"] -->|build| build["Python build<br/>python main.py"]
    build -->|deploy| agent["Agent<br/>POST /chat on 8000"]
    env["Environment variables<br/>CONTEXT_ENGINE_*, model key"] -.-> agent
    callers["Callers<br/>Try it or API key"] --> agent
    agent -->|get_context| engine["Context Engine"]
    agent --> model["Model provider"]
```

1. **Create a project.** Projects group agents. Create one, or reuse the project you made for the [HR agent](../../choreo/hhm_hr_agent/README.md#deploy-to-choreo-cloud).
2. **Add a platform-hosted agent from source.** Inside the project, add a new agent and choose **Platform-Hosted Agent**, so the platform builds and runs it, with **Source Code** as the source.
3. **Set the agent details.** The repository is public, so keep **Public repository**.

   | Setting | Value |
   | --- | --- |
   | Repository | `https://github.com/wso2/context-engine-demo` |
   | Branch | `main` |
   | Project path | `/agents/python/hhm_management_agent` |
   | Build type | Python, version 3.11 or later |
   | Start command | `python main.py` |
   | Auto instrumentation | On, so the platform adds tracing |
   | Agent type | Chat agent (`POST /chat`) |
   | Port | `8000` |
   | LLM provider and MCP server | None, unless you use a Choreo Cloud LLM provider. The agent calls the engine itself. |

   ![Agent details](images/python-01-agent-details.jpg)

   ![Repository details](images/python-02-repository.jpg)

   ![Build and agent type](images/python-03-build-and-type.jpg)

4. **Add the environment variables.**

   | Variable | What it holds | Secret |
   | --- | --- | --- |
   | `CONTEXT_ENGINE_MCP_URL` | The engine's MCP URL | Yes |
   | `CONTEXT_ENGINE_API_KEY` | The engine's API token | Yes |
   | `OPENAI_API_KEY` | Your OpenAI API key | Yes |

   To override the model, also set `LLM_MODEL`. To use a Choreo Cloud LLM provider instead of your own key, set `USE_LLM_PROVIDER=true` in place of `OPENAI_API_KEY` and attach the provider to the agent. Choreo Cloud then sets `LLM_PROVIDER_URL` and `LLM_PROVIDER_KEY`.

   ![Environment variables](images/python-04-environment-variables.jpg)

5. **Build and deploy.** **Create and deploy** starts the first build from the branch. It takes about five minutes, and then the platform deploys the agent to the Development environment. To change the environment variables later, edit them under **Configurations and Secrets** and redeploy. After you push new code, trigger a new build and deploy it.

   ![Builds](images/python-05-build.jpg)

   ![Deployment](images/python-06-deploy.jpg)

To call the agent from outside the console, use the invoke URL on the agent's overview page with an API key from **Security → Credentials**.

## Try it

Ask in **Try it** on Choreo Cloud, with `curl`, or with `cli.py`:

- `How much did clients pay us in November 2026?`
- `What client milestones do we have between November 28 and December 7, 2026?`
- `I need a consultant on a client call on Tuesday, December 1, 2026, at 11:15. Who's free?`
- `Who are our contacts at Mosswood Hotels, and who attended their kick-off meeting?`

Simple questions come back in seconds; questions that span many records take longer. The first call after a deploy is slower while the agent warms up, and the console may show `504: upstream request timeout`. If it does, send the question again. Each run, including the `get_context` calls, appears under **Observability → Traces**.

![Try it](images/python-07-try-it.jpg)

The full guide is on the [docs site](https://gayaldassanayake.github.io/context-engine-demo/connect/python-agent).

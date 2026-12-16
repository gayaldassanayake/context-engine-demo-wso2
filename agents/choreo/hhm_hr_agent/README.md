# HHM HR agent

`hhm_hr_agent` is an HR assistant for HHM Consulting, a fictional consulting firm, written with the [Choreo Agent Builder](https://choreolabs.com/agent-builder/). It answers questions about the firm's clients, engagements, people and contacts, documents, meetings, payments and policies. It serves `POST /chat` on port 8000.

## Overview

The agent reaches the Context Engine through an MCP toolkit. At startup the toolkit reads the engine's tools over MCP, with their names, descriptions and input schemas, so a new or changed engine tool reaches the agent without a code change. Today the engine has one tool, `get_context`, which returns the statements that answer a query, in rank order, with the evidence behind each. The model decides when to call it and writes the answer from what comes back. If the engine has nothing on a question, the agent says so instead of guessing.

The agent connects to the engine's MCP endpoint over streamable HTTP and sends the engine token as `Authorization: Bearer <token>`. It uses an OpenAI model by default; [Model provider](#model-provider) explains how to switch.

```mermaid
flowchart LR
    caller["Caller<br/>(curl, Try it, API key)"] -->|POST /chat| agent["hhm_hr_agent<br/>port 8000"]
    agent -->|get_context over MCP| engine["Context Engine"]
    agent --> model["Model provider<br/>(OpenAI)"]
```

### Chat contract

Request:

```json
{
  "session_id": "demo-1",
  "message": "Who are our contacts at Mosswood Hotels?"
}
```

`session_id` and `message` are required, and `context` is optional. Reuse the same `session_id` to continue a conversation.

Response:

```json
{
  "response": "<answer>"
}
```

This is Agent Manager's chat contract. The service is an `amp:ChatService` on an `amp:Listener` from [`ballerinax/amp`](https://central.ballerina.io/ballerinax/amp/latest), so Agent Manager can chat with it once deployed.

## Before you start

- A copy of this repository:

  ```bash
  git clone https://github.com/wso2/context-engine-demo.git
  cd context-engine-demo
  ```

- [Ballerina](https://ballerina.io/downloads/) installed.
- The engine's MCP URL and an API token, from the **Connect → MCP** page of the Context Engine demo site. There, name the token, choose when it expires and select **Create token**. The page also shows the server URL.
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

Copy `Config.toml.example` to `Config.toml` in this folder and fill in the values. Git ignores `Config.toml`, so your keys stay out of the repository.

```toml
hhmContextEngineUrl = "<your-engine-mcp-url>"
hhmContextEngineToken = "<your-engine-token>"
openAiApiKey = "<your-openai-api-key>"
```

## Model provider

The agent uses OpenAI through [`ballerinax/ai.openai`](https://central.ballerina.io/ballerinax/ai.openai/latest), with the model set by `model` in `Config.toml` (default `gpt-5.4-mini`). To use another provider, change `modelProvider` in `connections.bal`. `openAiApiKey` is a required configurable, so either keep a placeholder value for it in `Config.toml` or remove its declaration from `config.bal`:

- **WSO2 default model provider:** `ai:getDefaultModelProvider()` needs no API key of your own. In VS Code, run **Ballerina: Configure default WSO2 model provider**, which adds `[ballerina.ai.wso2ProviderConfig]` to `Config.toml`.
- **Other providers:** [`ballerinax/ai.anthropic`](https://central.ballerina.io/ballerinax/ai.anthropic/latest), [`ballerinax/ai.azure`](https://central.ballerina.io/ballerinax/ai.azure/latest), [`ballerinax/ai.ollama`](https://central.ballerina.io/ballerinax/ai.ollama/latest), [`ballerinax/ai.mistral`](https://central.ballerina.io/ballerinax/ai.mistral/latest) and [`ballerinax/ai.deepseek`](https://central.ballerina.io/ballerinax/ai.deepseek/latest). Each provides a `ModelProvider` you can use in place of the OpenAI one.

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

[Choreo Cloud](https://console.cloud.choreolabs.com/agent-management) builds the agent from this repository, runs it in a Development environment, and adds an API endpoint, tracing and a chat window.

```mermaid
flowchart LR
    gh["GitHub repo<br/>agents/choreo/hhm_hr_agent"] -->|build| build["Ballerina build"]
    build -->|deploy| agent["Agent<br/>POST /chat on 8000"]
    env["Environment variables<br/>BAL_CONFIG_VAR_*"] -.-> agent
    callers["Callers<br/>Try it or API key"] --> agent
    agent -->|get_context| engine["Context Engine"]
    agent --> model["Model provider"]
```

1. **Create a project.** Projects group agents. Create one for the HHM agents.

   ![Create a project](images/01-create-project.jpg)
2. **Add a platform-hosted agent from source.** Inside the project, add a new agent and choose **Platform-Hosted Agent**, so the platform builds and runs it, with **Source Code** as the source.

   ![Platform-hosted or externally-hosted](images/02-add-agent.jpg)

   ![Source code or agent catalog](images/03-source-type.jpg)
3. **Set the agent details.** The repository is public, so keep **Public repository**.

   | Setting | Value |
   | --- | --- |
   | Repository | `https://github.com/wso2/context-engine-demo` |
   | Branch | `main` |
   | Project path | `/agents/choreo/hhm_hr_agent` |
   | Build type | Ballerina (the form starts on Python) |
   | Auto instrumentation | On. Tracing needs `ballerinax/amp`, which the agent already uses for its chat service. |
   | Agent type | Chat agent |
   | Port | `8000`, with the default TCP readiness check |
   | LLM provider and MCP server | None. The agent brings its own model and calls the engine itself. |

   ![Agent details](images/04-agent-details.jpg)

   ![Repository details](images/05-repository.jpg)

   It is a chat agent because it serves the platform's standard chat contract: `POST /chat` on port 8000, `{message, session_id, context}` in and `{response}` out.

   ![Build and agent type](images/06-build-and-type.jpg)

4. **Add the environment variables.** Locally the agent reads `Config.toml`. On the platform, you set each configurable with an environment variable named `BAL_CONFIG_VAR_` followed by the configurable's name in upper case.

   | Variable | What it holds | Secret |
   | --- | --- | --- |
   | `BAL_CONFIG_VAR_HHMCONTEXTENGINEURL` | The engine's MCP URL | Yes |
   | `BAL_CONFIG_VAR_HHMCONTEXTENGINETOKEN` | The engine's API token | Yes |
   | `BAL_CONFIG_VAR_OPENAIAPIKEY` | Your OpenAI API key | Yes |
   | `BAL_CONFIG_VAR_BALLERINA_OBSERVE_TRACINGENABLED` | `true` | No |
   | `BAL_CONFIG_VAR_BALLERINA_OBSERVE_TRACINGPROVIDER` | `amp` | No |

   To override the model, also set `BAL_CONFIG_VAR_MODEL`.

   ![Environment variables](images/07-environment-variables.jpg)

5. **Build and deploy.** **Create and deploy** starts the first build from the branch. It takes about five minutes, mostly resolving Ballerina dependencies, and then the platform deploys the agent to the Development environment. To change the environment variables later, edit them under **Configurations and Secrets** and redeploy. After you push new code, trigger a new build and deploy it.

   ![Builds](images/08-build.jpg)

   ![Build stages and log](images/08b-build-details.jpg)

   ![Deployment](images/09-deploy.jpg)

To call the agent from outside the console, use the invoke URL on the agent's overview page with an API key from **Security → Credentials**.

## Try it

Ask in **Try it** on Choreo Cloud, or with `curl` locally:

- `What is Rosa Delgado's role, and which consultant works with her?`
- `Who are our contacts at Mosswood Hotels, and who attended their kick-off meeting?`
- `Who at HHM handles the Ardent Logistics account?`

Each answer draws on several of the firm's systems. Simple questions come back in seconds; questions that span many records take longer. The first call after a deploy is slower while the agent warms up, and the console may show `504: upstream request timeout`. If it does, send the question again. Each run, including the `get_context` call, appears under **Observability → Traces**.

![Try it](images/10-try-it.jpg)

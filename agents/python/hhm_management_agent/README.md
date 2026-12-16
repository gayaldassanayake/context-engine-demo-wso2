# HHM Consulting: Practice Management agent

A Python agent that answers questions from HHM Consulting's context engine over MCP. It serves `POST /chat` and `GET /health` on port 8000.

## Environment variables

| Variable | Required | Purpose |
| --- | --- | --- |
| `CONTEXT_ENGINE_MCP_URL` | Yes | The context engine's MCP endpoint, such as `https://<host>/v1/mcp` |
| `CONTEXT_ENGINE_API_KEY` | Yes | The context engine's API key |
| `OPENAI_API_KEY` | Yes | Your OpenAI API key |
| `LLM_MODEL` | No | Overrides the OpenAI model. Defaults to `gpt-5.4-mini`. |
| `AGENT_PORT` | No | The port to serve on. Defaults to `8000`. |

## Run it locally

Needs Python 3.11 or later.

```bash
cd agents/python/hhm_management_agent
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt

export CONTEXT_ENGINE_MCP_URL="https://<host>/v1/mcp"
export CONTEXT_ENGINE_API_KEY="<engine API key>"
export OPENAI_API_KEY="<key>"

python main.py
```

Try it:

```bash
curl -s localhost:8000/health

curl -s localhost:8000/chat -H 'Content-Type: application/json' -d '{
  "session_id": "demo-1",
  "message": "How much did clients pay us in November 2026?"
}'
```

Reuse the same `session_id` to continue a conversation.

To ask a question from the terminal instead of starting the server, run `python cli.py "<question>"`. Run `python cli.py` with no question to start a chat.

## Run it in Choreo Cloud

1. In Choreo Cloud, create a new agent and build it from this repository: `https://github.com/wso2/context-engine-demo`.
2. Set the build details:
   - **Project path:** `agents/python/hhm_management_agent`
   - **Language:** Python 3.11 or later
   - **Start command:** `python main.py`
   - **Port:** `8000`
   - **Interface:** the chat interface (`POST /chat`)
3. Add the environment variables from the table above: `CONTEXT_ENGINE_MCP_URL`, `CONTEXT_ENGINE_API_KEY` and `OPENAI_API_KEY`. Store the keys as secrets.
4. Build and deploy the agent.
5. When the deployment is running, open the agent's chat in Choreo Cloud and ask a question, such as *How much did clients pay us in November 2026?*

To use a Choreo Cloud LLM provider instead of your own model key, set `USE_LLM_PROVIDER=true` and attach the provider to the agent. Choreo Cloud then injects `LLM_PROVIDER_URL` and `LLM_PROVIDER_KEY`.

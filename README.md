# Context Engine Demo

Demo agents for the Context Engine. HHM Consulting is a fictional consulting firm whose data lives in Salesforce, SAP SuccessFactors, PostgreSQL, Google Drive and Google Calendar. The Context Engine reads those systems, links them into a graph, and answers questions with the evidence behind each answer. These agents ask it questions over MCP.

The [docs site][site] explains the engine and the scenario, shows where it beats plain document search, and walks through connecting and deploying an agent.

| Agent | Language | Guide |
| --- | --- | --- |
| [`hhm_hr_agent`](agents/choreo/hhm_hr_agent) | Ballerina, built with the [Choreo Agent Builder](https://choreolabs.com/agent-builder/) | [Connect the Choreo Labs Agent][choreo-guide] |
| [`hhm_management_agent`](agents/python/hhm_management_agent) | Python (LangGraph) | [Connect the Python Agent][python-guide] |
| [`hhm_hr_rag_agent`](agents/choreo/hhm_hr_rag_agent) | Ballerina | Baseline without the Context Engine: it queries the source systems directly and searches the Drive PDFs. See its [README](agents/choreo/hhm_hr_rag_agent/README.md). |

Each agent reads its settings from a local `Config.toml` (Ballerina) or environment variables (Python). Copy the `Config.toml.example` next to an agent to start; the real `Config.toml` and `.env` files are ignored by git.

## Run or deploy an agent

- `hhm_hr_agent`: [run it locally](agents/choreo/hhm_hr_agent/README.md#run-it-locally) or [deploy it to Choreo Cloud](agents/choreo/hhm_hr_agent/README.md#deploy-to-choreo-cloud).
- `hhm_management_agent`: [run it locally](agents/python/hhm_management_agent/README.md#run-it-locally) or [deploy it to Choreo Cloud](agents/python/hhm_management_agent/README.md#deploy-to-choreo-cloud).
- `hhm_hr_rag_agent`: [run it locally](agents/choreo/hhm_hr_rag_agent/README.md#run). It has no Choreo Cloud guide.

[site]: https://gayaldassanayake.github.io/context-engine-demo/
[choreo-guide]: https://gayaldassanayake.github.io/context-engine-demo/connect/choreo-labs-agent
[python-guide]: https://gayaldassanayake.github.io/context-engine-demo/connect/python-agent

# Context Engine Demo Agents

Sample AI Agents for the Context Engine Demo. 

## Scenario

HHM Consulting is a fictional consulting firm whose data lives in Salesforce, SAP SuccessFactors, PostgreSQL, Google Drive, and Google Calendar. The Context Engine Demo reads those systems, identifies relationships and maintains them in a Context Graph, and answers questions with the evidence and provenance behind each answer. The sample agents query it over MCP.

| Agent | Language | About |
| --- | --- | --- |
| [`hhm_hr_agent`](agents/choreo/hhm_hr_agent) | Ballerina, built with the [Choreo Agent Builder](https://choreolabs.com/agent-builder/) | HR assistant. Answers questions about clients, engagements, people, documents, meetings, payments and policies. |
| [`hhm_management_agent`](agents/python/hhm_management_agent) | Python (LangGraph) | Assistant for the Managing Partner. Answers questions about clients, payments, consultant availability, milestones and meetings. |

Additionally, [`hhm_hr_rag_agent`](agents/choreo/hhm_hr_rag_agent) (also in Ballerina), is available as a baseline to compare against, without the Context Engine. It queries the source systems directly and searches the Drive PDFs via Retrieval-Augmented Generation (RAG) as a tool.

Each agent reads its settings from a local `Config.toml` (Ballerina) or environment variables (Python). Copy the `Config.toml.example` next to an agent to start; the real `Config.toml` and `.env` files are ignored by git.

## Run or deploy an agent

- `hhm_hr_agent`: [run it locally](agents/choreo/hhm_hr_agent/README.md#run-it-locally) or [deploy it to Choreo Cloud](agents/choreo/hhm_hr_agent/README.md#deploy-to-choreo-cloud).
- `hhm_management_agent`: [run it locally](agents/python/hhm_management_agent/README.md#run-it-locally) or [deploy it to Choreo Cloud](agents/python/hhm_management_agent/README.md#deploy-to-choreo-cloud).
- `hhm_hr_rag_agent`: [run it locally](agents/choreo/hhm_hr_rag_agent/README.md#run).


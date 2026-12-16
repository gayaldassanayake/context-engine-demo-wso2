# HHM HR RAG Agent

Answers questions from the source systems directly, with no Context Engine. A Ballerina AI agent (OpenAI) serves `POST /chat` on `chatPort` and calls read-only tools: SOQL against Salesforce, SQL against the local Postgres payments database, OData against SAP SuccessFactors, Google Calendar event listing, and retrieval over the Google Drive PDFs, indexed into pgvector in the same Postgres and synced with Drive at startup. It is a baseline for comparing against the Context Engine, so the tools only expose what the source systems themselves hold.

The chat service is an `amp:ChatService` from [`ballerinax/amp`](https://central.ballerina.io/ballerinax/amp/latest) and follows Agent Manager's chat contract: `{session_id, message, context}` in, with `context` optional, and `{response}` out. Reuse the same `session_id` to continue a conversation.

## Configuration

Copy `Config.toml.example` to `Config.toml` (gitignored) and fill in the values. Keys (names only):

| Group | Keys |
| --- | --- |
| OpenAI | `openAiApiKey` (required; used for the model and for document embeddings), `model` (optional; default `gpt-5.4-mini`) |
| Postgres | `postgresHost`, `postgresPort`, `postgresDatabase`, `postgresUser`, `postgresPassword` |
| Vector store (role `hhm_indexer`, schema `rag`) | `vectorStoreUser` (default `hhm_indexer`), `vectorStorePassword` |
| Salesforce | `salesforceBaseUrl`, `salesforceClientId`, `salesforceClientSecret` |
| SAP SuccessFactors | `sfApiHost`, `sfCompanyId`, `sfUsername`, `sfPassword` |
| Google Calendar | `googleCalendarClientId`, `googleCalendarClientSecret`, `googleCalendarRefreshToken`, `calendarId` (optional; empty searches every calendar on the account) |
| Google Drive | `googleDriveClientId`, `googleDriveClientSecret`, `googleDriveRefreshToken`, `driveFolderId` |
| Service | `chatPort` |

Embeddings: the agent calls OpenAI `text-embedding-3-small` (1536 dimensions) with `openAiApiKey`. A different embedding model needs `DROP SCHEMA rag CASCADE` and a re-index (see below).

Every test, including the ungrouped ones, needs a full `tests/Config.toml` (also gitignored; same keys as `Config.toml`) and the local Postgres running, because the clients are initialised at module load.


## Model provider

The agent uses OpenAI through [`ballerinax/ai.openai`](https://central.ballerina.io/ballerinax/ai.openai/latest), with the model set by `model` in `Config.toml` (default `gpt-5.4-mini`). To use another provider, change `modelProvider` in `connections.bal`:

- **WSO2 default model provider:** `ai:getDefaultModelProvider()` needs no API key of your own. In VS Code, run **Ballerina: Configure default WSO2 model provider**, which adds `[ballerina.ai.wso2ProviderConfig]` to `Config.toml`.
- **Other providers:** [`ballerinax/ai.anthropic`](https://central.ballerina.io/ballerinax/ai.anthropic/latest), [`ballerinax/ai.azure`](https://central.ballerina.io/ballerinax/ai.azure/latest), [`ballerinax/ai.ollama`](https://central.ballerina.io/ballerinax/ai.ollama/latest), [`ballerinax/ai.mistral`](https://central.ballerina.io/ballerinax/ai.mistral/latest) and [`ballerinax/ai.deepseek`](https://central.ballerina.io/ballerinax/ai.deepseek/latest). Each provides a `ModelProvider` you can use in place of the OpenAI one.

Document embeddings use `embeddingProvider`, also in `connections.bal`; `ai:getDefaultEmbeddingProvider()` is the WSO2 default equivalent. Changing the embedding model needs a re-index (see Embeddings above).

## Local Postgres

Postgres 16 (the `pgvector/pgvector:pg16` image) runs in Docker, bound to `127.0.0.1:5434` (database `hhm`, owner `hhm`) and holds the full-scale HHM `transactions` and `consultants` tables with real Salesforce ids. A read-only role `hhm_reader` has SELECT on those two tables only and cannot see schema `rag`.

```
git clone https://github.com/Nuvindu/sample-ai-agents <dataset-repo-dir>
./postgres/setup.sh <dataset-repo-dir>
```

The script reads the Salesforce settings and the reader password from `Config.toml`, starts the container, loads `full-scale/postgresql/hhm_consulting.sql`, applies the id link SQL and creates the reader role, then runs `postgres/setup_vectors.sh`. It runs the dataset loader with `--dry-run --link-sql`, so it only reads from Salesforce and fails if the full-scale dataset is not already in the org. Before loading, `postgres/check_org_duplicates.py` queries the org (read-only) for Accounts or Opportunities that share a name; the script prints the counts and exits non-zero if any exist, since the link SQL would then be ambiguous. The loader is run with the system CA bundle (`SSL_CERT_FILE=/etc/ssl/cert.pem` when unset).

Settings (environment overrides `Config.toml`):

| Purpose | Environment variable | Config.toml key |
| --- | --- | --- |
| Salesforce org URL | `SALESFORCE_BASE_URL` | `salesforceBaseUrl` |
| Salesforce client id | `SALESFORCE_CLIENT_ID` | `salesforceClientId` |
| Salesforce client secret | `SALESFORCE_CLIENT_SECRET` | `salesforceClientSecret` |
| `hhm_reader` password | `HHM_PG_READER_PASSWORD` | `postgresPassword` |
| `hhm_indexer` password | `HHM_PG_INDEXER_PASSWORD` | `vectorStorePassword` |
| `hhm` owner password (random if unset; the script uses the container socket) | `HHM_PG_PASSWORD` | |

### Vector store

`postgres/setup_vectors.sh` is idempotent and also runs at the end of `setup.sh`. To add it to an existing database, generate a password, put it in `Config.toml` as `vectorStorePassword`, switch the container to the pgvector image (`HHM_PG_PASSWORD=<password> docker compose -f postgres/docker-compose.yml up -d` from this folder, which keeps the volume; Compose needs `HHM_PG_PASSWORD` set, and the existing database keeps its original password) and run `./postgres/setup_vectors.sh`. It enables the `vector` extension, creates the `hhm_indexer` login role (search path `rag, public`) and the schema `rag` owned by it, and revokes access to `rag` from everyone else. The agent creates `rag.vector_store` (1536 dimensions, `text-embedding-3-small`) and `rag.indexed_files` itself on first start.

To force a full re-index, drop the schema content: `HHM_PG_PASSWORD=<password> docker compose -f postgres/docker-compose.yml exec postgres psql -U hhm -d hhm -c 'DROP SCHEMA rag CASCADE'`, then run `./postgres/setup_vectors.sh` to recreate it.

To reset and re-run setup, run `HHM_PG_PASSWORD=<password> docker compose -f postgres/docker-compose.yml down -v` from this folder, then `./postgres/setup.sh <dataset-repo-dir>` again.

## Run

```
bal run
```

Syncs the Drive PDFs into the vector store, then serves `POST http://localhost:8001/chat`. On each start the agent lists the PDFs in the Drive folder tree and compares them with `rag.indexed_files`: new files are indexed, files whose modified time, name or folder changed are re-indexed, files gone from Drive are removed, and the rest are skipped. A file is recorded only after its chunks are stored, so a PDF that fails is skipped with a warning and retried on the next start. Up to 4 PDFs are indexed concurrently, each embedded in one batch. The log ends the sync with `Synced documents: N added, N updated, N removed, N unchanged, N failed (M chunks total)`. If Drive cannot be listed, the agent serves the existing index with a warning; with an empty index it fails to start. Needs the Drive settings in `Config.toml` and the vector store setup above.

### Chat in Agent Builder

To chat with the agent inside Agent Builder, open the `hhmRagAgent` node's menu and pick **Chat**. Agent Builder adds `_agent_chat.bal`, a test-only chat service on the default HTTP listener (port 9090), and opens a chat panel. Restart the agent so the new service starts. The default listener times out after 60 seconds, and many answers take longer, so raise its timeout in `Config.toml`:

```toml
[ballerina.http.defaultListenerConfig]
timeout = 300.0
```

`_agent_chat.bal` is gitignored. It is for local testing only.

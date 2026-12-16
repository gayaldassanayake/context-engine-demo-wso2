import ballerina/ai;
import ballerina/mcp.v2 as mcp;
import ballerinax/ai.openai;

final openai:ModelProvider modelProvider = check new (openAiApiKey, model);

final mcp:StreamableHttpClient contextEngine = check connectContextEngine();

isolated function connectContextEngine() returns mcp:StreamableHttpClient|error {
    mcp:StreamableHttpClient engine = check new (hhmContextEngineUrl,
            httpConfig = {auth: {token: hhmContextEngineToken}, timeout: hhmContextEngineTimeout});
    _ = check engine->connect({name: "hhm-hr-agent", version: "1.0.0"});
    return engine;
}

# Searches HHM's Context Engine and returns the statements that answer the query, in rank order, with the evidence behind each.
# + query - What to look up, in plain words
# + return - The matching statements and their evidence
@ai:AgentTool
isolated function getContext(string query) returns mcp:CallToolResult|error {
    return contextEngine->callTool({name: "get_context", arguments: {"query": query}});
}

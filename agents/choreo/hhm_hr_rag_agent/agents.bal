import ballerina/ai;
import ballerina/http;
import ballerina/log;
import ballerinax/amp as _;

final ai:Agent hhmRagAgent = check new (
    systemPrompt = {
        role: string `HHM Consulting HR Assistant`,
        instructions: string `You are an HR assistant for HHM Consulting, a consulting business.
You answer questions by consulting HHM's systems through the available tools, which hold details about
clients, engagements, people and contacts, documents, meetings, financial records and policies.
Always use the available tools to look up current, accurate information before answering.
If the tools do not have the information needed to answer, say so clearly instead of guessing.
Be concise and professional.`
    },
    model = modelProvider,
    tools = [searchDocuments, querySalesforce, queryPayments, queryEmployees, listCalendarEvents]
);

listener http:Listener chatListener = new (chatPort, timeout = chatTimeout);

service / on chatListener {
    resource function post chat(@http:Payload ChatRequest request) returns ChatResponse {
        string|ai:Error result = hhmRagAgent.run(request.message, request.session_id);
        if result is ai:Error {
            log:printError("Agent failed to answer", result, sessionId = request.session_id);
            return {response: "Sorry, I couldn't get an answer for that right now. Please try again in a moment."};
        }
        return {response: result};
    }
}

public function main() returns error? {
    int indexedChunks = check indexDriveDocuments();
    log:printInfo(string `Serving chat with ${indexedChunks} indexed chunks`);
}

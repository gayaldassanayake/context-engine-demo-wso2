import ballerina/ai;
import ballerina/http;
import ballerina/log;
import ballerinax/amp as _;

final ai:Agent hhmConsultingAgent = check new (
    systemPrompt = {
        role: string `HHM Consulting HR Assistant`,
        instructions: string `You are an HR assistant for HHM Consulting, a consulting business.
You answer questions by consulting the HHM context engine, which holds details about
clients, engagements, people and contacts, documents, meetings, financial records and policies.
Always use the available tools to look up current, accurate information before answering.
If the context engine does not have the information needed to answer, say so clearly instead of guessing.
Be concise and professional.`
    },
    model = modelProvider,
    tools = [getContext]
);

service / on new http:Listener(chatPort, timeout = chatTimeout) {
    resource function post chat(@http:Payload ChatRequest request) returns ChatResponse|http:BadRequest {
        string? sessionId = request.session_id ?: request.sessionId;
        if sessionId is () {
            return {body: {message: "session_id or sessionId is required"}};
        }
        string|ai:Error result = hhmConsultingAgent.run(request.message, sessionId);
        if result is ai:Error {
            log:printError("Agent failed to answer", result, sessionId = sessionId);
            string fallback = "Sorry, I couldn't get an answer for that right now. Please try again in a moment.";
            return {response: fallback, message: fallback};
        }
        return {response: result, message: result};
    }
}

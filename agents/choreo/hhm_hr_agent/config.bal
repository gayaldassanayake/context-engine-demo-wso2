import ballerinax/ai.openai;

configurable string openAiApiKey = ?;
configurable openai:OPEN_AI_MODEL_NAMES model = "gpt-5.4-mini";
configurable int chatPort = 8000;
configurable decimal chatTimeout = 300;
configurable string hhmContextEngineUrl = ?;
configurable string hhmContextEngineToken = ?;
configurable decimal hhmContextEngineTimeout = 120;

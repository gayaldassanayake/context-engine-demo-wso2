import ballerinax/ai.openai;

configurable string openAiApiKey = ?;
configurable openai:OPEN_AI_MODEL_NAMES model = "gpt-5.4-mini";

configurable int chatPort = 8001;
configurable decimal chatTimeout = 300;

configurable string salesforceBaseUrl = ?;
configurable string salesforceClientId = ?;
configurable string salesforceClientSecret = ?;

configurable string postgresHost = "localhost";
configurable int postgresPort = 5434;
configurable string postgresDatabase = "hhm";
configurable string postgresUser = "hhm_reader";
configurable string postgresPassword = ?;
configurable string vectorStoreUser = "hhm_indexer";
configurable string vectorStorePassword = ?;

configurable string sfApiHost = ?;
configurable string sfCompanyId = ?;
configurable string sfUsername = ?;
configurable string sfPassword = ?;

configurable string googleCalendarClientId = ?;
configurable string googleCalendarClientSecret = ?;
configurable string googleCalendarRefreshToken = ?;
configurable string googleDriveClientId = "";
configurable string googleDriveClientSecret = "";
configurable string googleDriveRefreshToken = "";
configurable string calendarId = "";
configurable string driveFolderId = "";

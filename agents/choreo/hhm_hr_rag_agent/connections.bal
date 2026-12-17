import ballerina/http;
import ballerinax/ai.openai;
import ballerinax/ai.pgvector;
import ballerinax/postgresql;
import ballerinax/postgresql.driver as _;
import ballerinax/salesforce;

final openai:ModelProvider modelProvider = check new (openAiApiKey, model);

final salesforce:Client salesforceClient = check new ({
    baseUrl: salesforceBaseUrl,
    auth: {
        clientId: salesforceClientId,
        clientSecret: salesforceClientSecret,
        tokenUrl: salesforceBaseUrl + "/services/oauth2/token"
    }
});

final postgresql:Client postgresClient = check new (postgresHost, postgresUser, postgresPassword,
        postgresDatabase, postgresPort);

final http:Client successFactorsClient = check new ("https://" + sfApiHost, auth = {
    username: sfUsername + "@" + sfCompanyId,
    password: sfPassword
});

final http:Client calendarClient = check new ("https://www.googleapis.com/calendar/v3", auth = {
    clientId: googleCalendarClientId,
    clientSecret: googleCalendarClientSecret,
    refreshUrl: "https://oauth2.googleapis.com/token",
    refreshToken: googleCalendarRefreshToken
});

final openai:EmbeddingProvider embeddingProvider = check new (openAiApiKey, "text-embedding-3-small");

final pgvector:VectorStore vectorStore = check new (postgresHost, vectorStoreUser, vectorStorePassword,
        postgresDatabase, "vector_store", postgresPort);

final postgresql:Client vectorDb = check new (postgresHost, vectorStoreUser, vectorStorePassword,
        postgresDatabase, postgresPort, connectionPool = {maxOpenConnections: 5});

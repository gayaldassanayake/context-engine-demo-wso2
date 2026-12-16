# HHM HR agent

A Ballerina agent that answers HR questions from the Context Engine over MCP. It serves `POST /chat` on port 8000. The model is OpenAI, set with `openAiApiKey`.

## Run it locally

Copy `Config.toml.example` to `Config.toml` (gitignored) and fill in the engine URL and token and your OpenAI key, then run:

```bash
bal run
```

## Model provider

The agent uses OpenAI through [`ballerinax/ai.openai`](https://central.ballerina.io/ballerinax/ai.openai/latest), with the model set by `model` in `Config.toml` (default `gpt-5.4-mini`). To use another provider, change `modelProvider` in `connections.bal`:

- **WSO2 default model provider:** `ai:getDefaultModelProvider()` needs no API key of your own. In VS Code, run **Ballerina: Configure default WSO2 model provider**, which adds `[ballerina.ai.wso2ProviderConfig]` to `Config.toml`.
- **Other providers:** [`ballerinax/ai.anthropic`](https://central.ballerina.io/ballerinax/ai.anthropic/latest), [`ballerinax/ai.azure`](https://central.ballerina.io/ballerinax/ai.azure/latest), [`ballerinax/ai.ollama`](https://central.ballerina.io/ballerinax/ai.ollama/latest), [`ballerinax/ai.mistral`](https://central.ballerina.io/ballerinax/ai.mistral/latest) and [`ballerinax/ai.deepseek`](https://central.ballerina.io/ballerinax/ai.deepseek/latest). Each provides a `ModelProvider` you can use in place of the OpenAI one.

The configuration keys, deployment to Choreo Cloud and example questions are in the [Choreo Labs Agent guide](https://gayaldassanayake.github.io/context-engine-demo/connect/choreo-labs-agent).

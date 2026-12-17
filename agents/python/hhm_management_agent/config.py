from __future__ import annotations

import os
from dataclasses import dataclass

# The OpenAI model used when LLM_MODEL is unset.
DEFAULT_MODEL = "gpt-5.4-mini"


def _env(name: str, default: str | None = None) -> str:
    val = os.environ.get(name, default)
    if val is None:
        raise RuntimeError(f"Missing required env var: {name}")
    return val


@dataclass(frozen=True)
class Config:
    additional_guidance: str
    agent_version: str
    use_llm_provider: bool
    llm_model: str
    llm_provider_url: str
    llm_provider_key: str
    engine_url: str
    engine_api_key: str

    @classmethod
    def from_env(cls) -> "Config":
        use_llm_provider = _env("USE_LLM_PROVIDER", "false").lower() == "true"
        llm_provider_url = _env("LLM_PROVIDER_URL", "")
        llm_provider_key = _env("LLM_PROVIDER_KEY", "")

        if use_llm_provider:
            if not llm_provider_url:
                raise RuntimeError(
                    "USE_LLM_PROVIDER is true but LLM_PROVIDER_URL is not set"
                )
            if not llm_provider_key:
                raise RuntimeError(
                    "USE_LLM_PROVIDER is true but LLM_PROVIDER_KEY is not set"
                )

        if not use_llm_provider and not _env("OPENAI_API_KEY", "").strip():
            raise RuntimeError("Set OPENAI_API_KEY, or USE_LLM_PROVIDER=true")

        # The context engine's MCP endpoint and the key its gateway checks. Every
        # answer comes from the engine, so the agent can't start without them.
        engine_url = _env("CONTEXT_ENGINE_MCP_URL", "").strip()
        engine_api_key = _env("CONTEXT_ENGINE_API_KEY", "").strip()
        if not engine_url:
            raise RuntimeError(
                "CONTEXT_ENGINE_MCP_URL is not set "
                "(the engine's MCP endpoint, e.g. https://<host>/v1/mcp)"
            )
        if not engine_api_key:
            raise RuntimeError("CONTEXT_ENGINE_API_KEY is not set")

        return cls(
            additional_guidance=_env("ADDITIONAL_GUIDANCE", ""),
            # Echoed in /health and every chat response so a promotion or a
            # rollback is visible from the outside without reading the console.
            agent_version=_env("AGENT_VERSION", "dev"),
            use_llm_provider=use_llm_provider,
            # The name must be a model the provider serves, and it must support
            # tool calls.
            llm_model=_env("LLM_MODEL", "").strip() or DEFAULT_MODEL,
            llm_provider_url=llm_provider_url,
            llm_provider_key=llm_provider_key,
            engine_url=engine_url,
            engine_api_key=engine_api_key,
        )

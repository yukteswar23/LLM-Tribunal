import { afterEach, describe, expect, it } from "vitest";

import { createLlmProviderFromEnv } from "../lib/llm/provider-factory";

afterEach(() => {
  delete process.env.LLM_PROVIDER;
  delete process.env.NVIDIA_API_KEY;
  delete process.env.NVIDIA_MODEL;
  delete process.env.OPENROUTER_API_KEY;
  delete process.env.OPENROUTER_MODEL;
});

describe("createLlmProviderFromEnv", () => {
  it("uses NVIDIA by default", () => {
    process.env.NVIDIA_API_KEY = "test-key";
    process.env.NVIDIA_MODEL = "nvidia/test-model";

    const provider = createLlmProviderFromEnv();

    expect(provider.id).toBe("nvidia");
    expect(provider.model).toBe("nvidia/test-model");
  });

  it("retains OpenRouter as an explicit alternative", () => {
    process.env.LLM_PROVIDER = "openrouter";
    process.env.OPENROUTER_API_KEY = "test-key";
    process.env.OPENROUTER_MODEL = "openrouter/test-model";

    const provider = createLlmProviderFromEnv();

    expect(provider.id).toBe("openrouter");
    expect(provider.model).toBe("openrouter/test-model");
  });

  it("rejects unsupported provider names", () => {
    process.env.LLM_PROVIDER = "unknown";

    expect(() => createLlmProviderFromEnv()).toThrow(
      "Unsupported LLM_PROVIDER: unknown",
    );
  });
});

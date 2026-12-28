import type { LlmProvider } from "./provider";
import { createNvidiaProviderFromEnv } from "./nvidia-provider";
import { createOpenRouterProviderFromEnv } from "./openrouter-provider";

export type LlmProviderName = "nvidia" | "openrouter";

export function createLlmProviderFromEnv(): LlmProvider {
  const provider = (process.env.LLM_PROVIDER ?? "nvidia").toLowerCase();
  if (provider === "nvidia") return createNvidiaProviderFromEnv();
  if (provider === "openrouter") return createOpenRouterProviderFromEnv();
  throw new Error(`Unsupported LLM_PROVIDER: ${provider}`);
}

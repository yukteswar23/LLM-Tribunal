import type { ProviderCallRequest, ProviderResult } from "../domain/types";
import type { LlmProvider } from "./provider";

const DEFAULT_BASE_URL = "https://integrate.api.nvidia.com/v1";
const DEFAULT_MODEL = "nvidia/nemotron-3.5-super-vl-120b-a12b";
const DEFAULT_TIMEOUT_MS = 90_000;

export interface NvidiaProviderOptions {
  apiKey: string;
  model?: string;
  baseUrl?: string;
  timeoutMs?: number;
  fetchImpl?: typeof fetch;
}

export class NvidiaProvider implements LlmProvider {
  readonly id = "nvidia";
  readonly model: string;
  private readonly apiKey: string;
  private readonly endpoint: string;
  private readonly timeoutMs: number;
  private readonly fetchImpl: typeof fetch;

  constructor({
    apiKey,
    model = DEFAULT_MODEL,
    baseUrl = DEFAULT_BASE_URL,
    timeoutMs = DEFAULT_TIMEOUT_MS,
    fetchImpl = fetch,
  }: NvidiaProviderOptions) {
    if (!apiKey.trim()) throw new Error("NVIDIA_API_KEY is required");
    this.apiKey = apiKey;
    this.model = model;
    this.endpoint = `${baseUrl.replace(/\/$/u, "")}/chat/completions`;
    this.timeoutMs = timeoutMs;
    this.fetchImpl = fetchImpl;
  }

  async generate(request: ProviderCallRequest): Promise<ProviderResult> {
    try {
      const response = await this.fetchImpl(this.endpoint, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${this.apiKey}`,
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify({
          model: this.model,
          messages: [{ role: "user", content: request.prompt }],
          response_format: responseFormatFor(request.kind),
          temperature: 0.2,
          max_tokens: request.kind === "advocate" ? 900 : 750,
          stream: false,
          chat_template_kwargs: { enable_thinking: false },
        }),
        signal: AbortSignal.timeout(this.timeoutMs),
      });
      if (!response.ok) return { ok: false, error: "provider_error" };
      const payload: unknown = await response.json();
      const content = readContent(payload);
      return content
        ? { ok: true, text: content }
        : { ok: false, error: "provider_error" };
    } catch (error) {
      if (error instanceof DOMException && error.name === "TimeoutError") {
        return { ok: false, error: "timeout" };
      }
      return { ok: false, error: "provider_error" };
    }
  }
}

const stringField = { type: "string", minLength: 1 } as const;

function responseFormatFor(kind: ProviderCallRequest["kind"]) {
  const schema =
    kind === "advocate"
      ? {
          type: "object",
          properties: {
            position: stringField,
            argument: {
              type: "array",
              items: stringField,
              minItems: 3,
              maxItems: 3,
            },
            strongest_point_against: stringField,
            doubt: stringField,
            closing: stringField,
          },
          required: [
            "position",
            "argument",
            "strongest_point_against",
            "doubt",
            "closing",
          ],
          additionalProperties: false,
        }
      : {
          type: "object",
          properties: {
            verdict: {
              type: "string",
              enum: ["JUSTIFIED", "NOT JUSTIFIED"],
            },
            main_principle: stringField,
            reasons: {
              type: "array",
              items: stringField,
              minItems: 2,
            },
            strongest_objection: stringField,
            doubt: stringField,
          },
          required: [
            "verdict",
            "main_principle",
            "reasons",
            "strongest_objection",
            "doubt",
          ],
          additionalProperties: false,
        };

  return {
    type: "json_schema",
    json_schema: {
      name: `${kind}_output`,
      strict: true,
      schema,
    },
  };
}

function readContent(payload: unknown): string | undefined {
  if (!payload || typeof payload !== "object") return undefined;
  const choices = (payload as { choices?: unknown }).choices;
  if (!Array.isArray(choices)) return undefined;
  const message = choices[0] as { message?: { content?: unknown } } | undefined;
  return typeof message?.message?.content === "string"
    ? message.message.content
    : undefined;
}

export function createNvidiaProviderFromEnv(): NvidiaProvider {
  return new NvidiaProvider({
    apiKey: process.env.NVIDIA_API_KEY ?? "",
    model: process.env.NVIDIA_MODEL ?? DEFAULT_MODEL,
    baseUrl: process.env.NVIDIA_BASE_URL ?? DEFAULT_BASE_URL,
  });
}

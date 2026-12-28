import { describe, expect, it, vi } from "vitest";

import { NvidiaProvider } from "../lib/llm/nvidia-provider";

const request = {
  role: "jon-snow" as const,
  kind: "advocate" as const,
  prompt: "Return structured JSON.",
};

describe("NvidiaProvider", () => {
  it("sends an OpenAI-compatible structured request without leaking the key", async () => {
    const fetchImpl = vi.fn(
      async (url: string | URL | Request, init?: RequestInit) => {
        expect(url).toBe(
          "https://integrate.api.nvidia.com/v1/chat/completions",
        );
        expect(init?.headers).toMatchObject({
          Authorization: "Bearer private-test-key",
        });
        expect(init?.body).not.toContain("private-test-key");
        expect(JSON.parse(String(init?.body))).toMatchObject({
          model: "nvidia/test-model",
          messages: [{ role: "user", content: request.prompt }],
          response_format: {
            type: "json_schema",
            json_schema: {
              name: "advocate_output",
              strict: true,
              schema: {
                properties: {
                  argument: {
                    type: "array",
                    minItems: 3,
                    maxItems: 3,
                  },
                },
                additionalProperties: false,
              },
            },
          },
          max_tokens: 900,
          stream: false,
          chat_template_kwargs: { enable_thinking: false },
        });
        return Response.json({
          choices: [{ message: { content: '{"position":"ok"}' } }],
        });
      },
    );
    const provider = new NvidiaProvider({
      apiKey: "private-test-key",
      model: "nvidia/test-model",
      fetchImpl: fetchImpl as typeof fetch,
    });

    await expect(provider.generate(request)).resolves.toEqual({
      ok: true,
      text: '{"position":"ok"}',
    });
    expect(fetchImpl).toHaveBeenCalledOnce();
  });

  it("turns HTTP and malformed-response failures into provider errors", async () => {
    const httpFailure = new NvidiaProvider({
      apiKey: "test",
      fetchImpl: vi.fn(
        async () => new Response("busy", { status: 429 }),
      ) as typeof fetch,
    });
    const malformed = new NvidiaProvider({
      apiKey: "test",
      fetchImpl: vi.fn(async () =>
        Response.json({ choices: [] }),
      ) as typeof fetch,
    });

    await expect(httpFailure.generate(request)).resolves.toEqual({
      ok: false,
      error: "provider_error",
    });
    await expect(malformed.generate(request)).resolves.toEqual({
      ok: false,
      error: "provider_error",
    });
  });

  it("maps an aborted timeout to the public timeout error", async () => {
    const provider = new NvidiaProvider({
      apiKey: "test",
      fetchImpl: vi.fn(async () => {
        throw new DOMException("timed out", "TimeoutError");
      }) as typeof fetch,
    });

    await expect(provider.generate(request)).resolves.toEqual({
      ok: false,
      error: "timeout",
    });
  });
});

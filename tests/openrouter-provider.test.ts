import { describe, expect, it, vi } from "vitest";

import { OpenRouterProvider } from "../lib/llm/openrouter-provider";

const request = {
  role: "jon-snow" as const,
  kind: "advocate" as const,
  prompt: "Return structured JSON.",
};

describe("OpenRouterProvider", () => {
  it("keeps the key in the authorization header and returns model content", async () => {
    const fetchImpl = vi.fn(
      async (_url: string | URL | Request, init?: RequestInit) => {
        expect(init?.headers).toMatchObject({
          Authorization: "Bearer private-test-key",
        });
        expect(init?.body).not.toContain("private-test-key");
        return new Response(
          JSON.stringify({
            choices: [{ message: { content: '{"position":"ok"}' } }],
          }),
          { status: 200 },
        );
      },
    );
    const provider = new OpenRouterProvider({
      apiKey: "private-test-key",
      model: "openrouter/free",
      fetchImpl: fetchImpl as typeof fetch,
    });

    await expect(provider.generate(request)).resolves.toEqual({
      ok: true,
      text: '{"position":"ok"}',
    });
    expect(fetchImpl).toHaveBeenCalledOnce();
  });

  it("turns HTTP and malformed-response failures into provider errors", async () => {
    const httpFailure = new OpenRouterProvider({
      apiKey: "test",
      fetchImpl: vi.fn(
        async () => new Response("busy", { status: 429 }),
      ) as typeof fetch,
    });
    const malformed = new OpenRouterProvider({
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
});

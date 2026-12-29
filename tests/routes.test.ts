import { afterEach, describe, expect, it, vi } from "vitest";

import { POST as runAdvocateRoute } from "../app/api/tribunal/advocates/route";
import { POST as runJudgeRoute } from "../app/api/tribunal/judges/route";
import { ADVOCATE_ROLES } from "../lib/domain/types";

const advocateOutput = {
  position: "The killing was justified as a last resort.",
  argument: [
    "Danger was demonstrated.",
    "Restraint had failed.",
    "Delay risked further harm.",
  ],
  strongest_point_against:
    "There was no trial; functioning public authority was unavailable.",
  doubt: "A feasible restraint option would change the answer.",
  closing: "The danger made this tragic act necessary.",
};

afterEach(() => {
  delete process.env.LLM_PROVIDER;
  delete process.env.NVIDIA_API_KEY;
  delete process.env.NVIDIA_MODEL;
  delete process.env.NVIDIA_BASE_URL;
  delete process.env.OPENROUTER_API_KEY;
  vi.unstubAllGlobals();
});

function configureNvidiaProvider() {
  process.env.LLM_PROVIDER = "nvidia";
  process.env.NVIDIA_API_KEY = "server-only-test-key";
  process.env.NVIDIA_MODEL = "nvidia/test-model";
}

describe("Tribunal routes", () => {
  it("rejects malformed role requests without contacting a provider", async () => {
    const fetchMock = vi.fn();
    vi.stubGlobal("fetch", fetchMock);
    const response = await runAdvocateRoute(
      new Request("http://test/api/tribunal/advocates", {
        method: "POST",
        body: JSON.stringify({ roles: ["unknown-role"] }),
      }),
    );
    expect(response.status).toBe(400);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("rejects partial advocate requests missing existing results", async () => {
    const fetchMock = vi.fn();
    vi.stubGlobal("fetch", fetchMock);
    const response = await runAdvocateRoute(
      new Request("http://test/api/tribunal/advocates", {
        method: "POST",
        body: JSON.stringify({ roles: ["jon-snow"] }),
      }),
    );
    expect(response.status).toBe(400);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("runs exactly four advocates through the server provider boundary", async () => {
    configureNvidiaProvider();
    const fetchMock = vi.fn(async () =>
      Response.json({
        choices: [{ message: { content: JSON.stringify(advocateOutput) } }],
      }),
    );
    vi.stubGlobal("fetch", fetchMock);

    const response = await runAdvocateRoute(
      new Request("http://test/api/tribunal/advocates", {
        method: "POST",
        body: JSON.stringify({}),
      }),
    );
    const body = await response.json();

    expect(response.status).toBe(200);
    expect(fetchMock).toHaveBeenCalledTimes(4);
    expect(Object.keys(body.results)).toEqual(ADVOCATE_ROLES);
  });

  it("blocks judges without four valid advocate outputs and makes no model call", async () => {
    configureNvidiaProvider();
    const fetchMock = vi.fn();
    vi.stubGlobal("fetch", fetchMock);
    const advocates = Object.fromEntries(
      ADVOCATE_ROLES.map((role) => [
        role,
        {
          role,
          kind: "advocate",
          state: role === "jon-snow" ? "failed" : "succeeded",
          output: role === "jon-snow" ? undefined : advocateOutput,
        },
      ]),
    );

    const response = await runJudgeRoute(
      new Request("http://test/api/tribunal/judges", {
        method: "POST",
        body: JSON.stringify({ advocates }),
      }),
    );

    expect(response.status).toBe(409);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("does not trust a client-supplied succeeded state with invalid output", async () => {
    configureNvidiaProvider();
    const fetchMock = vi.fn();
    vi.stubGlobal("fetch", fetchMock);
    const advocates = Object.fromEntries(
      ADVOCATE_ROLES.map((role) => [
        role,
        {
          role,
          kind: "advocate",
          state: "succeeded",
          output: { position: "forged" },
        },
      ]),
    );

    const response = await runJudgeRoute(
      new Request("http://test/api/tribunal/judges", {
        method: "POST",
        body: JSON.stringify({ advocates }),
      }),
    );

    expect(response.status).toBe(409);
    expect(fetchMock).not.toHaveBeenCalled();
  });
});

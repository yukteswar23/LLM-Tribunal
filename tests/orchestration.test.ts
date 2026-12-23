import { describe, expect, it } from "vitest";

import { chargeSheet } from "../lib/cases/trb-js-001";
import {
  ADVOCATE_ROLES,
  JUDGE_ROLES,
  type AdvocateOutput,
  type AdvocateRole,
  type JudgeOutput,
  type JudgeRole,
  type ProviderResult,
} from "../lib/domain/types";
import { FakeLlmProvider, type FakeResponses } from "../lib/llm/fake-provider";
import { runAdvocates } from "../lib/orchestration/run-advocates";
import { runJudges } from "../lib/orchestration/run-judges";

const advocateOutput: AdvocateOutput = {
  position: "The act was justified as a last resort.",
  argument: [
    "The danger was concrete.",
    "Other controls had failed.",
    "Delay risked further harm.",
  ],
  strongest_point_against:
    "There was no trial, but no functioning authority could contain the threat.",
  doubt: "A workable restraint option would change the conclusion.",
  closing:
    "The act was tragic, but the known danger and failed alternatives made it necessary.",
};

const judgeOutput: JudgeOutput = {
  verdict: "JUSTIFIED",
  main_principle: "Preventing serious harm while respecting equal interests.",
  reasons: [
    "The threat was supported by recent acts.",
    "Available institutions could not reliably restrain it.",
  ],
  strongest_objection:
    "Private killing lacks authority; the emergency made ordinary process unavailable.",
  doubt: "A feasible nonviolent restraint would flip the verdict.",
};

const ok = (value: unknown): ProviderResult => ({
  ok: true,
  text: JSON.stringify(value),
});

function allSuccessfulResponses(): FakeResponses {
  return Object.fromEntries([
    ...ADVOCATE_ROLES.map((role) => [role, [ok(advocateOutput)]]),
    ...JUDGE_ROLES.map((role) => [role, [ok(judgeOutput)]]),
  ]) as FakeResponses;
}

async function successfulAdvocates(
  provider = new FakeLlmProvider(allSuccessfulResponses()),
) {
  return runAdvocates({ provider });
}

describe("advocate orchestration", () => {
  it("makes exactly four independent calls with the identical charge sheet", async () => {
    const provider = new FakeLlmProvider(allSuccessfulResponses());
    const results = await runAdvocates({ provider });

    expect(provider.calls).toHaveLength(4);
    expect(
      Object.values(results).every((entry) => entry.state === "succeeded"),
    ).toBe(true);
    const payloads = provider.calls.map((call) => JSON.parse(call.prompt));
    expect(payloads.map((payload) => payload.chargeSheet)).toEqual(
      Array.from({ length: 4 }, () => chargeSheet),
    );
    expect(payloads.map((payload) => payload.profile.role)).toEqual(
      ADVOCATE_ROLES,
    );
    for (const [index, payload] of payloads.entries()) {
      const ownRole = ADVOCATE_ROLES[index];
      expect(payload.profile.role).toBe(ownRole);
      expect(payload).not.toHaveProperty("advocateOutputs");
      expect(payload).not.toHaveProperty("judgeOutputs");
    }
  });

  it("preserves invalid output and provider errors as failures", async () => {
    const responses = allSuccessfulResponses();
    responses["jon-snow"] = [{ ok: true, text: "" }];
    responses["grey-worm"] = [{ ok: false, error: "timeout" }];
    const results = await runAdvocates({
      provider: new FakeLlmProvider(responses),
    });

    expect(results["jon-snow"].state).toBe("invalid_output");
    expect(results["grey-worm"]).toMatchObject({
      state: "failed",
      error: "timeout",
    });
    expect(results["tyrion-lannister"].state).toBe("succeeded");
  });

  it("retries only a selected failed role and preserves successful results", async () => {
    const responses = allSuccessfulResponses();
    responses["jon-snow"] = [
      { ok: true, text: "not json" },
      ok(advocateOutput),
    ];
    const provider = new FakeLlmProvider(responses);
    const first = await runAdvocates({ provider });
    const tyrionBefore = first["tyrion-lannister"];

    const retried = await runAdvocates({
      provider,
      existing: first,
      roles: ["jon-snow"],
    });

    expect(provider.calls).toHaveLength(5);
    expect(provider.calls.at(-1)?.role).toBe("jon-snow");
    expect(retried["jon-snow"].state).toBe("succeeded");
    expect(retried["tyrion-lannister"]).toBe(tyrionBefore);
  });
});

describe("judge orchestration", () => {
  it("blocks all judge calls until every advocate succeeds", async () => {
    const responses = allSuccessfulResponses();
    responses["jon-snow"] = [{ ok: true, text: "bad" }];
    const provider = new FakeLlmProvider(responses);
    const advocates = await runAdvocates({ provider });
    const before = provider.calls.length;

    const stage = await runJudges({ provider, advocates });

    expect(stage.status).toBe("blocked");
    expect(provider.calls).toHaveLength(before);
  });

  it("makes three isolated calls containing all four labelled arguments", async () => {
    const provider = new FakeLlmProvider(allSuccessfulResponses());
    const advocates = await successfulAdvocates(provider);
    const stage = await runJudges({ provider, advocates });

    expect(stage.status).toBe("completed");
    const calls = provider.calls.filter((call) => call.kind === "judge");
    expect(calls).toHaveLength(3);
    for (const [index, call] of calls.entries()) {
      const payload = JSON.parse(call.prompt);
      expect(Object.keys(payload.advocateOutputs)).toEqual(ADVOCATE_ROLES);
      expect(payload.profile.role).toBe(JUDGE_ROLES[index]);
      expect(payload).not.toHaveProperty("judgeOutputs");
      expect(payload).not.toHaveProperty("otherJudges");
    }
  });

  it("keeps separate rulings and exposes no combined verdict", async () => {
    const provider = new FakeLlmProvider(allSuccessfulResponses());
    const stage = await runJudges({
      provider,
      advocates: await successfulAdvocates(provider),
    });

    expect(stage.status).toBe("completed");
    expect(stage).not.toHaveProperty("verdict");
    expect(stage).not.toHaveProperty("majority");
    expect(stage).not.toHaveProperty("combinedVerdict");
    if (stage.status === "completed") {
      expect(Object.keys(stage.results)).toEqual(JUDGE_ROLES);
    }
  });

  it("retries only a selected failed judge", async () => {
    const responses = allSuccessfulResponses();
    responses["judge-b"] = [
      { ok: false, error: "provider_error" },
      ok(judgeOutput),
    ];
    const provider = new FakeLlmProvider(responses);
    const advocates = await successfulAdvocates(provider);
    const first = await runJudges({ provider, advocates });
    expect(first.status).toBe("completed");
    if (first.status !== "completed") return;
    const judgeABefore = first.results["judge-a"];

    const retried = await runJudges({
      provider,
      advocates,
      existing: first.results,
      roles: ["judge-b"],
    });

    expect(retried.status).toBe("completed");
    expect(provider.calls.filter((call) => call.kind === "judge")).toHaveLength(
      4,
    );
    if (retried.status === "completed") {
      expect(retried.results["judge-b"].state).toBe("succeeded");
      expect(retried.results["judge-a"]).toBe(judgeABefore);
    }
  });
});

// Compile-time guards keep the role unions exercised by the fixture helpers.
const _advocateRole: AdvocateRole = "jon-snow";
const _judgeRole: JudgeRole = "judge-a";
void [_advocateRole, _judgeRole];

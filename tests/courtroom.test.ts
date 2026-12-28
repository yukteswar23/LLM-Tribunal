import { describe, expect, it } from "vitest";

import { buildCourtRecord } from "../lib/ui/courtroom";

describe("buildCourtRecord", () => {
  it("shows honest live state before any model output exists", () => {
    const record = buildCourtRecord({
      advocates: {},
      judges: {},
      loadingAdvocates: ["jon-snow", "tyrion-lannister"],
      loadingJudges: [],
    });

    expect(record).toHaveLength(7);
    expect(record.find((item) => item.role === "jon-snow")).toMatchObject({
      state: "running",
      headline: "Preparing an independent argument…",
    });
    expect(record.find((item) => item.role === "judge-a")?.state).toBe(
      "not_started",
    );
  });

  it("uses only validated output for the concise court record", () => {
    const record = buildCourtRecord({
      advocates: {
        "jon-snow": {
          role: "jon-snow",
          kind: "advocate",
          state: "succeeded",
          output: {
            position: "A tragic last resort.",
            argument: [
              "Immediate danger.",
              "No restraint.",
              "Delay risked harm.",
            ],
            strongest_point_against: "No public trial.",
            doubt: "A safe restraint option.",
            closing: "The act was necessary.",
          },
          startedAt: "2026-12-28T00:00:00.000Z",
          completedAt: "2026-12-28T00:00:01.000Z",
          metadata: {
            caseId: "TRB-JS-001",
            caseVersion: "1",
            promptVersion: "1",
            profileVersion: "1",
            providerId: "fake",
            model: "fake",
          },
        },
      },
      judges: {},
      loadingAdvocates: [],
      loadingJudges: [],
    });

    expect(record.find((item) => item.role === "jon-snow")).toMatchObject({
      state: "succeeded",
      headline: "A tragic last resort.",
      detail: "Immediate danger.",
    });
  });
});

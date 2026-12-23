import { describe, expect, it } from "vitest";

import {
  MAX_CLOSING_WORDS,
  countWords,
  parseAdvocateOutput,
  parseJudgeOutput,
} from "../lib/domain/schemas";

const validAdvocate = {
  position: "The act was justified.",
  argument: ["First point", "Second point", "Third point"],
  strongest_point_against: "The prisoner was unarmed.",
  doubt: "The available choices remain disputed.",
  closing: "Judge the act using the agreed facts only.",
};

const validJudge = {
  verdict: "JUSTIFIED",
  main_principle: "Necessity must be proportionate.",
  reasons: ["The threat was immediate.", "The response was constrained."],
  strongest_objection: "Other options may have existed.",
  doubt: "The record cannot show every alternative.",
};

describe("advocate output validation", () => {
  it("accepts the required five-field output", () => {
    expect(parseAdvocateOutput(JSON.stringify(validAdvocate))).toEqual({
      ok: true,
      value: validAdvocate,
    });
  });

  it("rejects an argument that does not have exactly three points", () => {
    const result = parseAdvocateOutput(
      JSON.stringify({ ...validAdvocate, argument: ["Only one"] }),
    );
    expect(result.ok).toBe(false);
  });

  it("rejects a closing longer than the word limit", () => {
    const closing = Array.from(
      { length: MAX_CLOSING_WORDS + 1 },
      () => "word",
    ).join(" ");
    expect(countWords(closing)).toBe(MAX_CLOSING_WORDS + 1);
    expect(
      parseAdvocateOutput(JSON.stringify({ ...validAdvocate, closing })).ok,
    ).toBe(false);
  });
});

describe("judge output validation", () => {
  it("accepts an allowed verdict with at least two reasons", () => {
    expect(parseJudgeOutput(JSON.stringify(validJudge))).toEqual({
      ok: true,
      value: validJudge,
    });
  });

  it("rejects prose and unsupported verdicts", () => {
    expect(parseJudgeOutput("JUSTIFIED because...").ok).toBe(false);
    expect(
      parseJudgeOutput(JSON.stringify({ ...validJudge, verdict: "UNDECIDED" }))
        .ok,
    ).toBe(false);
  });
});

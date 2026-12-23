/**
 * Runtime validation for charge sheets, advocate outputs, and judge outputs.
 *
 * Model output is never trusted merely because a prompt requested a format.
 * Every response must pass these Zod schemas before it can become a
 * `succeeded` result.
 */

import { z } from "zod";

import type { AdvocateOutput, ChargeSheet, JudgeOutput } from "./types";

const MAX_CLOSING_WORDS = 120;

export function countWords(text: string): number {
  const trimmed = text.trim();
  if (trimmed.length === 0) {
    return 0;
  }
  return trimmed.split(/\s+/u).length;
}

const nonEmptyString = z.string().trim().min(1, "must not be blank");

const verdictSchema = z.enum(["JUSTIFIED", "NOT JUSTIFIED"]);

export const chargeSheetSchema: z.ZodType<ChargeSheet> = z.object({
  caseId: nonEmptyString,
  source: nonEmptyString,
  defendant: nonEmptyString,
  deceased: nonEmptyString,
  act: nonEmptyString,
  exactQuestion: nonEmptyString,
  allowedVerdicts: z.array(verdictSchema).min(1),
  judgmentType: nonEmptyString,
  agreedFacts: z.array(nonEmptyString).min(1),
  openQuestions: z.array(nonEmptyString).min(1),
  evidenceRules: z.array(nonEmptyString).min(1),
  evidenceExclusions: z.array(nonEmptyString).min(1),
});

export const advocateOutputSchema: z.ZodType<AdvocateOutput> = z.object({
  position: nonEmptyString,
  argument: z.tuple([nonEmptyString, nonEmptyString, nonEmptyString]),
  strongest_point_against: nonEmptyString,
  doubt: nonEmptyString,
  closing: nonEmptyString.refine(
    (value) => countWords(value) <= MAX_CLOSING_WORDS,
    `closing must be ${MAX_CLOSING_WORDS} words or fewer`,
  ),
});

export const judgeOutputSchema: z.ZodType<JudgeOutput> = z.object({
  verdict: verdictSchema,
  main_principle: nonEmptyString,
  reasons: z
    .array(nonEmptyString)
    .min(2, "reasons must contain at least two entries"),
  strongest_objection: nonEmptyString,
  doubt: nonEmptyString,
});

export type AdvocateOutputParsed = z.infer<typeof advocateOutputSchema>;
export type JudgeOutputParsed = z.infer<typeof judgeOutputSchema>;

export type ParseResult<T> =
  { ok: true; value: T } | { ok: false; error: string };

interface ParseIssue {
  path: readonly PropertyKey[];
  message: string;
}

/**
 * Normalise raw model text and validate it. The raw text may be JSON (possibly
 * wrapped in code fences); anything else is treated as malformed.
 */
export function parseAdvocateOutput(raw: string): ParseResult<AdvocateOutput> {
  return validate(advocateOutputSchema, raw);
}

export function parseJudgeOutput(raw: string): ParseResult<JudgeOutput> {
  return validate(judgeOutputSchema, raw);
}

/** Parse JSON, tolerating a surrounding ```json ... ``` fence. */
export function extractJson(raw: string): ParseResult<unknown> {
  const trimmed = raw.trim();
  if (trimmed.length === 0) {
    return { ok: false, error: "response was blank" };
  }

  const fenced = /^```(?:json)?\s*([\s\S]*?)```$/u.exec(trimmed);
  const candidate = fenced ? fenced[1].trim() : trimmed;

  try {
    return { ok: true, value: JSON.parse(candidate) };
  } catch {
    return { ok: false, error: "response was not valid JSON" };
  }
}

function validate<T>(schema: z.ZodType<T>, raw: string): ParseResult<T> {
  const extracted = extractJson(raw);
  if (!extracted.ok) {
    return extracted;
  }
  const parsed = schema.safeParse(extracted.value);
  if (!parsed.success) {
    return { ok: false, error: formatIssues(parsed.error.issues) };
  }
  return { ok: true, value: parsed.data };
}

function formatIssues(issues: readonly ParseIssue[]): string {
  return issues
    .map((issue) => {
      const path = issue.path.length > 0 ? issue.path.join(".") : "(root)";
      return `${path}: ${issue.message}`;
    })
    .join("; ");
}

export { MAX_CLOSING_WORDS, verdictSchema };

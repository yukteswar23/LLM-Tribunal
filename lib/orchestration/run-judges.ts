import {
  CASE_VERSION,
  JUDGE_PROMPT_VERSION,
  chargeSheet,
  judgeProfiles,
} from "../cases/trb-js-001";
import { advocateOutputSchema, parseJudgeOutput } from "../domain/schemas";
import {
  ADVOCATE_ROLES,
  JUDGE_ROLES,
  type AdvocateRunResult,
  type JudgeRole,
  type JudgeRunEntry,
  type JudgeRunResult,
} from "../domain/types";
import type { LlmProvider } from "../llm/provider";
import {
  buildJudgePrompt,
  type LabelledAdvocateOutputs,
} from "../prompts/judges";

export type JudgeStageResult =
  | { status: "blocked"; reason: string }
  | { status: "completed"; results: JudgeRunResult };

export interface RunJudgesOptions {
  provider: LlmProvider;
  advocates: AdvocateRunResult;
  existing?: Partial<JudgeRunResult>;
  roles?: readonly JudgeRole[];
}

export async function runJudges({
  provider,
  advocates,
  existing = {},
  roles = JUDGE_ROLES,
}: RunJudgesOptions): Promise<JudgeStageResult> {
  const outputs = getAdvocateOutputs(advocates);
  if (!outputs) {
    return {
      status: "blocked",
      reason: "All four advocates must succeed before judges can run.",
    };
  }

  const selected = new Set(roles);
  const entries = await Promise.all(
    JUDGE_ROLES.map(async (role): Promise<[JudgeRole, JudgeRunEntry]> => {
      const prior = existing[role];
      if (!selected.has(role) || prior?.state === "succeeded") {
        if (!prior) {
          throw new Error(`No existing result for unselected judge ${role}`);
        }
        return [role, prior];
      }
      return [role, await runOneJudge(provider, role, outputs)];
    }),
  );
  return {
    status: "completed",
    results: Object.fromEntries(entries) as JudgeRunResult,
  };
}

function getAdvocateOutputs(
  advocates: AdvocateRunResult,
): LabelledAdvocateOutputs | undefined {
  const pairs = ADVOCATE_ROLES.map((role) => {
    const entry = advocates[role];
    if (entry?.state !== "succeeded") return undefined;
    const parsed = advocateOutputSchema.safeParse(entry.output);
    return parsed.success ? ([role, parsed.data] as const) : undefined;
  });
  if (pairs.some((pair) => pair === undefined)) return undefined;
  return Object.fromEntries(
    pairs as [string, unknown][],
  ) as LabelledAdvocateOutputs;
}

async function runOneJudge(
  provider: LlmProvider,
  role: JudgeRole,
  outputs: LabelledAdvocateOutputs,
): Promise<JudgeRunEntry> {
  const startedAt = new Date().toISOString();
  const metadata = {
    caseId: chargeSheet.caseId,
    caseVersion: CASE_VERSION,
    promptVersion: JUDGE_PROMPT_VERSION,
    profileVersion: judgeProfiles[role].profileVersion,
    providerId: provider.id,
    model: provider.model,
  };
  try {
    const response = await provider.generate({
      role,
      kind: "judge",
      prompt: buildJudgePrompt(chargeSheet, outputs, judgeProfiles[role]),
    });
    const completedAt = new Date().toISOString();
    if (!response.ok) {
      return {
        role,
        kind: "judge",
        state: "failed",
        error: response.error,
        startedAt,
        completedAt,
        metadata,
      };
    }
    const parsed = parseJudgeOutput(response.text);
    if (!parsed.ok) {
      return {
        role,
        kind: "judge",
        state: "invalid_output",
        error: parsed.error,
        startedAt,
        completedAt,
        metadata,
      };
    }
    return {
      role,
      kind: "judge",
      state: "succeeded",
      output: parsed.value,
      startedAt,
      completedAt,
      metadata,
    };
  } catch {
    return {
      role,
      kind: "judge",
      state: "failed",
      error: "provider_error",
      startedAt,
      completedAt: new Date().toISOString(),
      metadata,
    };
  }
}

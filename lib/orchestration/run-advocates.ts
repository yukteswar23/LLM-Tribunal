import {
  ADVOCATE_PROMPT_VERSION,
  CASE_VERSION,
  advocateProfiles,
  chargeSheet,
} from "../cases/trb-js-001";
import { parseAdvocateOutput } from "../domain/schemas";
import {
  ADVOCATE_ROLES,
  type AdvocateRole,
  type AdvocateRunEntry,
  type AdvocateRunResult,
} from "../domain/types";
import type { LlmProvider } from "../llm/provider";
import { buildAdvocatePrompt } from "../prompts/advocates";

export interface RunAdvocatesOptions {
  provider: LlmProvider;
  existing?: Partial<AdvocateRunResult>;
  roles?: readonly AdvocateRole[];
}

export async function runAdvocates({
  provider,
  existing = {},
  roles = ADVOCATE_ROLES,
}: RunAdvocatesOptions): Promise<AdvocateRunResult> {
  const selected = new Set(roles);
  const entries = await Promise.all(
    ADVOCATE_ROLES.map(
      async (role): Promise<[AdvocateRole, AdvocateRunEntry]> => {
        const prior = existing[role];
        if (!selected.has(role) || prior?.state === "succeeded") {
          if (!prior) {
            throw new Error(
              `No existing result for unselected advocate ${role}`,
            );
          }
          return [role, prior];
        }
        return [role, await runOneAdvocate(provider, role)];
      },
    ),
  );
  return Object.fromEntries(entries) as AdvocateRunResult;
}

async function runOneAdvocate(
  provider: LlmProvider,
  role: AdvocateRole,
): Promise<AdvocateRunEntry> {
  const startedAt = new Date().toISOString();
  const metadata = {
    caseId: chargeSheet.caseId,
    caseVersion: CASE_VERSION,
    promptVersion: ADVOCATE_PROMPT_VERSION,
    profileVersion: advocateProfiles[role].profileVersion,
    providerId: provider.id,
    model: provider.model,
  };
  try {
    const response = await provider.generate({
      role,
      kind: "advocate",
      prompt: buildAdvocatePrompt(chargeSheet, advocateProfiles[role]),
    });
    const completedAt = new Date().toISOString();
    if (!response.ok) {
      return {
        role,
        kind: "advocate",
        state: "failed",
        error: response.error,
        startedAt,
        completedAt,
        metadata,
      };
    }
    const parsed = parseAdvocateOutput(response.text);
    if (!parsed.ok) {
      return {
        role,
        kind: "advocate",
        state: "invalid_output",
        error: parsed.error,
        startedAt,
        completedAt,
        metadata,
      };
    }
    return {
      role,
      kind: "advocate",
      state: "succeeded",
      output: parsed.value,
      startedAt,
      completedAt,
      metadata,
    };
  } catch {
    return {
      role,
      kind: "advocate",
      state: "failed",
      error: "provider_error",
      startedAt,
      completedAt: new Date().toISOString(),
      metadata,
    };
  }
}

import { JUDGE_PROMPT_VERSION } from "../cases/trb-js-001";
import type {
  AdvocateOutput,
  AdvocateRole,
  ChargeSheet,
  JudgeProfile,
} from "../domain/types";

export type LabelledAdvocateOutputs = Record<AdvocateRole, AdvocateOutput>;

export function buildJudgePrompt(
  chargeSheet: ChargeSheet,
  advocateOutputs: LabelledAdvocateOutputs,
  profile: JudgeProfile,
): string {
  return JSON.stringify({
    protocol: "the-tribunal-judge",
    promptVersion: JUDGE_PROMPT_VERSION,
    instructions: {
      independence:
        "Rule independently. You have no other judge's prompt, output, status, verdict, or reasoning.",
      philosophy:
        "Apply ideas from the profile without claiming to reproduce what the named thinker personally would decide.",
      output:
        "Return JSON only with verdict, main_principle, reasons (at least two), strongest_objection, and doubt.",
    },
    chargeSheet,
    advocateOutputs,
    profile,
  });
}

import { ADVOCATE_PROMPT_VERSION } from "../cases/trb-js-001";
import type { AdvocateProfile, ChargeSheet } from "../domain/types";

export function buildAdvocatePrompt(
  chargeSheet: ChargeSheet,
  profile: AdvocateProfile,
): string {
  return JSON.stringify({
    protocol: "the-tribunal-advocate",
    promptVersion: ADVOCATE_PROMPT_VERSION,
    instructions: {
      evidence:
        "Use only the charge sheet and permitted evidence. Label predictions and counterfactuals.",
      isolation:
        "You are an independent advocate. Do not infer or write another advocate's argument.",
      output:
        "Return JSON only with position, argument (exactly three strings), strongest_point_against, doubt, and closing (120 words maximum).",
    },
    chargeSheet,
    profile,
  });
}

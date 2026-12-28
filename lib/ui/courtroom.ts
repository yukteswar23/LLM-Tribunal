import { advocateProfiles, judgeProfiles } from "@/lib/cases/trb-js-001";
import {
  ADVOCATE_ROLES,
  JUDGE_ROLES,
  type AdvocateRole,
  type AdvocateRunResult,
  type JudgeRole,
  type JudgeRunResult,
  type RunState,
} from "@/lib/domain/types";

export interface CourtRecordItem {
  role: AdvocateRole | JudgeRole;
  name: string;
  monogram: string;
  kind: "advocate" | "judge";
  side?: "defence" | "prosecution";
  state: RunState;
  headline: string;
  detail?: string;
}

export function buildCourtRecord({
  advocates,
  judges,
  loadingAdvocates,
  loadingJudges,
}: {
  advocates: Partial<AdvocateRunResult>;
  judges: Partial<JudgeRunResult>;
  loadingAdvocates: readonly AdvocateRole[];
  loadingJudges: readonly JudgeRole[];
}): CourtRecordItem[] {
  const advocateItems = ADVOCATE_ROLES.map((role): CourtRecordItem => {
    const profile = advocateProfiles[role];
    const entry = advocates[role];
    const running = loadingAdvocates.includes(role);
    return {
      role,
      name: profile.name,
      monogram: initials(profile.name),
      kind: "advocate",
      side: profile.side,
      state: running ? "running" : (entry?.state ?? "not_started"),
      headline: running
        ? "Preparing an independent argument…"
        : (entry?.output?.position ?? profile.task),
      detail: entry?.output?.argument[0],
    };
  });

  const judgeItems = JUDGE_ROLES.map((role): CourtRecordItem => {
    const profile = judgeProfiles[role];
    const entry = judges[role];
    const running = loadingJudges.includes(role);
    return {
      role,
      name: profile.name,
      monogram: role.replace("judge-", "").toUpperCase(),
      kind: "judge",
      state: running ? "running" : (entry?.state ?? "not_started"),
      headline: running
        ? `Deliberating through ${profile.framework}…`
        : (entry?.output?.verdict ?? profile.focus),
      detail: entry?.output?.main_principle,
    };
  });

  return [...judgeItems, ...advocateItems];
}

function initials(name: string): string {
  return name
    .split(" ")
    .map((part) => part[0])
    .join("");
}

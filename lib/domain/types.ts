/**
 * Framework-independent domain types for The Tribunal.
 *
 * The Tribunal runs four advocate agents independently and then three judge
 * agents independently. Each agent's run state is tracked separately so that a
 * single failure can never be mistaken for a verdict.
 */

export const ADVOCATE_ROLES = [
  "jon-snow",
  "tyrion-lannister",
  "daenerys-targaryen",
  "grey-worm",
] as const;

export const JUDGE_ROLES = ["judge-a", "judge-b", "judge-c"] as const;

export type AdvocateRole = (typeof ADVOCATE_ROLES)[number];
export type JudgeRole = (typeof JUDGE_ROLES)[number];
export type AgentRole = AdvocateRole | JudgeRole;

export type AgentKind = "advocate" | "judge";

/**
 * The explicit lifecycle state of any single agent run.
 *
 * A blank or malformed model response is `invalid_output`, never `succeeded`.
 * A transport/provider error is `failed`. Both are surfaced as failures.
 */
export type RunState =
  | "not_started"
  | "queued"
  | "running"
  | "succeeded"
  | "failed"
  | "invalid_output";

/** Terminal states that a completed orchestration step can produce. */
export type CompletedRunState = Extract<
  RunState,
  "succeeded" | "failed" | "invalid_output"
>;

export type Verdict = "JUSTIFIED" | "NOT JUSTIFIED";

/** Structured charge sheet supplied to every agent and identical for all. */
export interface ChargeSheet {
  caseId: string;
  source: string;
  defendant: string;
  deceased: string;
  act: string;
  exactQuestion: string;
  allowedVerdicts: readonly Verdict[];
  judgmentType: string;
  agreedFacts: readonly string[];
  openQuestions: readonly string[];
  evidenceRules: readonly string[];
  evidenceExclusions: readonly string[];
}

/** A versioned advocate role profile (the only profile an advocate receives). */
export interface AdvocateProfile {
  role: AdvocateRole;
  side: "defence" | "prosecution";
  name: string;
  archetype: string;
  task: string;
  background: string;
  values: readonly string[];
  keyEvidence: readonly string[];
  howToArgue: string;
  mustAdmit: readonly string[];
  blindSpots: readonly string[];
  tone: string;
  mustNot: readonly string[];
  profileVersion: string;
}

/** A versioned judge role profile (the only profile a judge receives). */
export interface JudgeProfile {
  role: JudgeRole;
  name: string;
  framework: string;
  focus: string;
  books: readonly { title: string; takeaway: string }[];
  questions: readonly string[];
  whatMattersMost: string;
  limits: string;
  rulingInstruction: string;
  profileVersion: string;
}

/** Validated advocate output required by the specification. */
export interface AdvocateOutput {
  position: string;
  argument: readonly [string, string, string];
  strongest_point_against: string;
  doubt: string;
  closing: string;
}

/** Validated judge output required by the specification. */
export interface JudgeOutput {
  verdict: Verdict;
  main_principle: string;
  reasons: readonly string[];
  strongest_objection: string;
  doubt: string;
}

/** Provider error categories surfaced to orchestration as failures. */
export type ProviderErrorKind = "provider_error" | "timeout" | "cancelled";

/** A single request handed to an LLM provider. */
export interface ProviderCallRequest {
  role: AgentRole;
  kind: AgentKind;
  prompt: string;
}

/** A provider either returns raw text or reports a failure. */
export type ProviderResult =
  { ok: true; text: string } | { ok: false; error: ProviderErrorKind };

/** Audit metadata recorded for every agent run, per the specification. */
export interface AgentRunMetadata {
  caseId: string;
  caseVersion: string;
  promptVersion: string;
  profileVersion: string;
  providerId: string;
  model: string;
}

/** A completed advocate run outcome. */
export interface AdvocateRunEntry {
  role: AdvocateRole;
  kind: "advocate";
  state: CompletedRunState;
  output?: AdvocateOutput;
  error?: string;
  startedAt: string;
  completedAt: string;
  metadata: AgentRunMetadata;
}

/** A completed judge run outcome. */
export interface JudgeRunEntry {
  role: JudgeRole;
  kind: "judge";
  state: CompletedRunState;
  output?: JudgeOutput;
  error?: string;
  startedAt: string;
  completedAt: string;
  metadata: AgentRunMetadata;
}

/** A map of the four advocate outcomes keyed by role. */
export type AdvocateRunResult = {
  [role in AdvocateRole]: AdvocateRunEntry;
};

/** A map of the three judge outcomes keyed by role. */
export type JudgeRunResult = {
  [role in JudgeRole]: JudgeRunEntry;
};

export function isAdvocateRole(value: string): value is AdvocateRole {
  return (ADVOCATE_ROLES as readonly string[]).includes(value);
}

export function isJudgeRole(value: string): value is JudgeRole {
  return (JUDGE_ROLES as readonly string[]).includes(value);
}

# Verification log

Append verification evidence after each meaningful implementation step.

## 2026-12-21 — First-draft documentation baseline

- Checked that the specification defines four independent advocates and three independent judges.
- Checked that required advocate and judge output fields match the supplied case pack.
- Checked that the design includes successful, failed, invalid, loading, and retry states.
- Checked that the repository context requires a commit before every OpenCode run.
- Application commands, executable tests, production build, and deployment are pending implementation.

## 2026-12-21 — OpenCode planning run 1

- Scope: Planning only; file changes were explicitly prohibited.
- Configured model reported by OpenCode: `ollama/gemma4:e4b`.
- Outcome: Failed before producing a plan with `ECONNREFUSED` while connecting to the model API.
- Repository impact: No files were changed by OpenCode.
- Follow-up: Use an available configured provider for the next planning run; keep implementation blocked until a plan is reviewed.

## 2026-12-21 — OpenCode planning run 2

- Scope: Planning only; file changes were explicitly prohibited.
- Model: `opencode/deepseek-v4.1-flash-free`.
- Outcome: The process connected and started, but produced no plan after several minutes and was stopped manually.
- Repository impact: No files were changed by OpenCode.
- Follow-up: Resolve OpenCode provider responsiveness before the first implementation run. The committed specification remains the implementation baseline.

## 2026-12-21 — OpenCode planning run 3

- Scope: Planning only; file changes were explicitly prohibited.
- Model: `opencode/big-pickle`.
- Outcome: The hosted model started but produced no plan output and was stopped manually after the stall was confirmed.
- Environment finding: The configured local Ollama models cannot run because the Ollama executable is not installed.
- Repository impact: No files were changed by OpenCode.
- Follow-up: Configure a responsive OpenCode provider or install Ollama before implementation begins.

## 2026-12-21 — Local model setup and OpenCode planning run 4

- Environment: 13.9 GB RAM, NVIDIA RTX 2050 with 4 GB VRAM, and limited free system-drive space.
- Installed model: `ollama/qwen3.5:4b`, 3.3 GB. No additional local model was installed.
- Smoke test: The model loaded across CPU and GPU and returned the requested response successfully.
- OpenCode scope: Planning only; file changes were explicitly prohibited.
- Outcome: OpenCode reached the local model, but rejected the request because the model's default 4,096-token context was smaller than the repository prompt and required context.
- Repository impact: No files were changed by OpenCode.
- Follow-up: Create a larger-context configuration of the installed model and retry after this audit entry is committed.

## 2026-12-21 — OpenCode planning run 5

- Scope: Planning only; file changes were explicitly prohibited.
- Model requested: `ollama/tribunal-planner:latest`, reusing the installed Qwen weights with a 16,384-token context.
- Outcome: OpenCode returned an internal server error because its static Ollama configuration had not registered the new alias, although the alias ran successfully through Ollama's API.
- Repository impact: No files were changed by OpenCode.
- Follow-up: Add a project-level `opencode.json` that registers the alias and declares matching input, output, and context limits.

## 2026-12-21 — OpenCode planning run 6

- Scope: Planning only; file changes were explicitly prohibited.
- Model: Project-registered `ollama/tribunal-planner:latest` with a 16,384-token context.
- Outcome: OpenCode and Ollama accepted the request and the model remained active across CPU and GPU, but reasoning mode produced no completed plan within the bounded review window. The run was stopped manually.
- Repository impact: No files were changed by OpenCode.
- Follow-up: Reduce the output allowance and request Qwen non-thinking mode for a concise planning response.

## 2026-12-21 — OpenCode planning run 7

- Scope: Planning only; file changes were explicitly prohibited.
- Model: `ollama/tribunal-planner:latest` in non-thinking mode with bounded output.
- Outcome: Successful local OpenCode operation. The agent read `CLAUDE.md`, `SPECIFICATION.md`, `README.md`, and discovered all four `docs/*.md` files. It correctly summarized the independent advocate and judge protocol, but returned a menu asking which task to perform instead of completing the requested implementation plan.
- Repository impact: No files were changed by OpenCode.
- Follow-up: Continue the same OpenCode session with the explicit selection to produce the implementation plan.

## 2026-12-21 — OpenCode planning run 8

- Scope: Continued planning-only session; file changes were explicitly prohibited.
- Outcome: OpenCode triggered automatic compaction repeatedly because its default reserve was too large for the 16,384-token local window. The compaction summary preserved most core protocol rules but incorrectly described the evidence cutoff as Season 6 instead of Season 8, Episode 6. The summary was rejected and the run stopped.
- Repository impact: No files were changed by OpenCode.
- Follow-up: Disable automatic and background compaction for the bounded one-shot planning review, use a fresh session, and verify every proposed plan item against the source specification.

## 2026-12-21 — OpenCode planning run 9

- Scope: Fresh, one-shot planning-only review with compaction disabled; file changes were explicitly prohibited.
- Model: `ollama/tribunal-planner:latest` in non-thinking mode with bounded output.
- Successful checks: OpenCode read `SPECIFICATION.md`, `docs/design-specification.md`, `docs/decisions.md`, and `docs/test-plan.md`; it also inspected the repository and confirmed that no application source exists yet.
- Environment issue: The agent first tried Unix-style shell syntax in PowerShell, received visible command errors, then recovered with `Get-ChildItem` and obtained the correct repository inventory.
- Outcome: The model used its bounded output on document and environment inspection and exited without returning the requested implementation plan.
- Repository impact: No files were changed by OpenCode.
- Checkpoint assessment: This does not block the initial submission, whose explicit deliverables are the specification, context file, public repository, and first commits. A reviewed architecture plan remains required before implementation begins.

## 2026-12-23 — OpenCode implementation run 1 and recovery checkpoint

- Scope: Turn 1 only—application scaffold, validated domain model, fixed case data, seven role profiles, provider abstraction, orchestration, and tests. Live OpenRouter calls and commits were prohibited.
- Model: `openrouter/openrouter/free` selected through OpenCode.
- Outcome: OpenCode scaffolded Next.js and wrote the domain types and Zod schemas, then its free-model request stopped producing output or file changes and was terminated after the stall was confirmed. The case data, profiles, provider, and orchestration were not produced in this run.
- Recovery: Corrected the generated layout type and schema declarations, added executable schema tests, and excluded TypeScript build metadata.
- Verification: `npm test` passed 5 tests; `npm run lint`, `npx tsc --noEmit`, and `npm run build` all passed.
- Follow-up: Commit this green recovery checkpoint before directing the next OpenCode run to complete the remaining Turn 1 modules and orchestration tests.

## 2026-12-23 — OpenCode implementation run 2

- Scope: Complete the remaining Turn 1 case data, profiles, provider abstraction, orchestration, and tests without live model calls or UI work.
- Model requested: `openrouter/prime-intellect/intellect-4:free`.
- Outcome: OpenRouter rejected the request because the free model was temporarily rate-limited upstream. The agent did not begin repository work.
- Repository impact: No application files were changed.
- Follow-up: Commit this audit entry, then retry the same bounded task with a different concrete free model.

## 2026-12-23 — OpenCode implementation run 3

- Scope: The same bounded remaining Turn 1 implementation from run 2.
- Model requested: `openrouter/google/gemma-4-26b-a4b-it:free`.
- Outcome: OpenRouter reported that the Google free model was temporarily rate-limited upstream before agent work began.
- Repository impact: No application files were changed.
- Follow-up: Commit the provider failure and make one final attempt with a different available free model before reconsidering the provider choice.

## 2026-12-23 — OpenCode implementation run 4 and completed Turn 1

- Scope: The same bounded remaining Turn 1 implementation from runs 2 and 3.
- Model requested: `openrouter/nvidia/nemotron-3.5-lightning:free`.
- Outcome: The agent read the committed project context and source files, but OpenRouter stopped the run when the account reached its daily free-model request limit. It made no repository changes.
- Decision: Do not enable unlimited credit or make paid inference calls for deterministic application code. Complete the remaining fixed data, provider abstraction, prompts, orchestration, and tests locally from the approved specification and supplied case pack.
- Implemented: TRB-JS-001 charge sheet; four advocate and three judge profiles; provider interface and recording fake; isolated, versioned prompts; advocate/judge stage orchestration; blocking, validation, explicit failure states, and scoped retry behavior.
- Verification: `npm test` passed 12 tests across 2 files; `npm run lint`, `npx tsc --noEmit`, and `npm run build` all passed.
- Security check: No live provider or credential handling was added in Turn 1; `.env.local` remains ignored and untracked.

## 2026-12-23 — Turn 2 interface and server integration

- Implemented: Responsive Tribunal interface, expandable agreed record, four advocate panels, three independent judge panels, accessible status text, stage gating, and per-role retries.
- Server boundary: Added POST route handlers for advocates and judges plus a server-only OpenRouter provider with a 45-second timeout, bounded output, sanitized failures, and no credential logging.
- Tests: Added provider and route tests for server-only authorization, HTTP failure handling, malformed requests, exact four-call behavior, and judge-stage blocking.
- Verification: `npm test` passed 18 tests across 4 files; `npm run lint`, `npx tsc --noEmit`, and `npm run build` passed. The production build contains the page and two dynamic route handlers.
- Local smoke test: The development page returned HTTP 200 and contained the expected Tribunal title and central question.
- Limitation: The browser preview host was unavailable, so screenshot-based visual inspection remains pending. Live inference is also pending because the OpenRouter free daily limit was exhausted during agent runs.

## 2026-12-23 — Production deployment

- Vercel project: `ymantha23-6000/llm-tribunal` using the Next.js preset and Node.js 24.x.
- Production URL: `https://llm-tribunal.vercel.app`.
- Environment: `OPENROUTER_API_KEY` is stored as a sensitive Vercel Secret; `OPENROUTER_MODEL=openrouter/free` is stored as Config. Neither value is delivered to the browser or committed.
- Deployment result: Vercel build completed successfully and the public production alias returned HTTP 200 with the expected Tribunal title and question.
- API verification: A malformed role request returned HTTP 400.
- Live inference smoke: One four-advocate production request ran after the daily free quota had been exhausted. All four entries returned explicit `failed` / `provider_error` states; none was marked successful and no output was fabricated. A successful seven-call hearing remains to be checked after the free quota resets.

## 2026-12-28 — NVIDIA provider integration

- Provider discovery: The authenticated NVIDIA model catalogue listed both Nemotron 3.5 Bolt and Super. Bolt did not complete within a 180-second smoke-test window; `nvidia/nemotron-3.5-super-vl-120b-a12b` returned the requested response in approximately 1.2 seconds.
- Implemented: Added a server-only NVIDIA NIM adapter, explicit environment-based provider selection, and retained OpenRouter as an alternative adapter. Automatic mid-run provider fallback is intentionally disabled so run metadata remains consistent and auditable.
- Tests: Added coverage for NVIDIA request shape, authorization-key isolation, response parsing, provider and timeout failures, provider selection, and NVIDIA-backed route orchestration.
- Verification: `npm test` passed 24 tests across 6 files; `npm run lint`, `npx tsc --noEmit`, and `npm run build` all passed. The production build contains the static page and both dynamic Tribunal route handlers.
- Security: The real NVIDIA key remains only in ignored local environment configuration. No live keys are present in tracked source or example files.
- First production smoke: All four advocate calls reached NVIDIA and returned JSON, but each response contained more than the required three `argument` entries. Runtime validation correctly marked every result `invalid_output` and blocked the judge stage.
- Correction: Replaced unconstrained JSON mode with NVIDIA's supported strict `json_schema` response format, including an exact three-item advocate argument array and the allowed judge verdict enum. The 24-test, lint, type-check, and production-build gate passed again before redeployment.
- Final production smoke: Deployed commit `0162207` with NVIDIA credentials stored as Vercel server-side environment variables. A complete hearing succeeded: all four advocates returned schema-valid outputs with exactly three arguments, and all three judges returned schema-valid independent verdicts. All seven result records identify provider `nvidia` and model `nvidia/nemotron-3.5-super-vl-120b-a12b`; no combined verdict was generated.

## 2026-12-28 — Courtroom interface enhancement

- Implemented: Added a responsive courtroom diagram with three labelled judge icons, separate defence and prosecution tables, state-driven speaking animation, completion marks, and a concise accessible live court record derived only from validated outputs.
- Typography: Replaced generic system/Georgia usage with bundled Source Sans 3 for interface text and Cormorant Garamond for judicial display text.
- Accessibility: Preserved textual run states, `aria-live` updates, keyboard-visible controls, complete output panels, and reduced-motion support. Animation is decorative and never substitutes for status text.
- Automated verification: `npm test` passed 26 tests across 7 files; lint, TypeScript, and the Next.js production build passed.
- Visual verification: Inspected the initial, four-advocate running, and four-advocate completed states in Chrome. Verified the responsive courtroom at a 375-pixel viewport with the bench, record, and counsel areas fitting without horizontal scrolling.
- Production: Deployed commit `b3a4ca3` to `https://llm-tribunal.vercel.app`; the public response contains the new live court record, chamber heading, and original case question.

## 2026-12-29 — Edge-case fix, liquid-glass UI redesign, and contrast audit

- API validation fix (`2622d95`): Updated `app/api/tribunal/advocates/route.ts` to reject partial `roles` requests missing `existing` results with HTTP `400` instead of throwing into the `503` handler. Added a matching test in `tests/routes.test.ts`.
- UI redesign (`e504a3f`, `a803416`, `f6ddb2f`, `58281bb`): Consolidated the Tribunal into a single-screen floating liquid-glass terminal window with tabbed views (`Chamber`, `Advocates`, `Judges`, `Charge`), keyboard `Enter` trigger, metallic chrome action button, iridescent animated backdrop, darker obsidian theme, yellow typography, and colored window dots. All protocol rules, explicit failure states, and independent verdicts remain unchanged.
- Contrast audit: Darkened translucent glass card backdrops (`rgba(10, 11, 18, 0.62–0.78)`) and strengthened muted label colors (`rgba(254, 240, 138, 0.82–0.88)` and dock ink `#2f3138`) so text remains comfortably readable over the iridescent gradients across all tabs.
- Automated verification: `npm test` passed 27 tests across 7 files; `npm run lint`, `npx tsc --noEmit`, and `npm run build` passed.
- Production end-to-end verification (`https://llm-tribunal.vercel.app`):
  - Frontend returns HTTP `200` with the single-screen liquid-glass shell and updated CSS (`#0d0e14`, `#fde047`, `#ff5f57`, `liquid-drift`).
  - Partial advocate request without `existing` returns HTTP `400`; blocked judge request returns HTTP `409`.
  - Complete seven-agent hearing succeeded in 20 seconds (advocates: 4/4 `succeeded` in 9s, each with `args=3`; judges: 3/3 `succeeded` in 11s with independent verdicts), all identifying `nvidia/nemotron-3.5-super-vl-120b-a12b`.
- Repository spread note: Genuine commits now span four distinct days (`2026-12-21`, `2026-12-23`, `2026-12-28`, `2026-12-29`). Commit timestamps were never altered or backdated.

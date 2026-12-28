# Decision log

Record material product and engineering choices chronologically. Do not rewrite old decisions; supersede them with a new entry.

## D-001 — Preserve independent rulings

- Date: 2026-12-21
- Status: Accepted
- Decision: The system will expose three independent judge rulings and will not produce a majority, average, winner, or synthesized verdict.
- Reason: Preserving disagreement is the central product and course requirement.

## D-002 — Use OpenRouter through a server boundary

- Date: 2026-12-21
- Status: Accepted
- Decision: All OpenRouter calls will be made from server-side code. Provider access will be wrapped behind an application-owned interface so tests can use a fake implementation.
- Reason: This protects credentials and makes orchestration tests deterministic.

## D-003 — Start with one preloaded case

- Date: 2026-12-21
- Status: Accepted
- Decision: The first release will run the supplied Jon Snow case. A general charge-sheet editor is deferred.
- Reason: A fixed first case allows the team to verify orchestration, isolation, output validation, and failure behavior within the course schedule.

## D-004 — Application stack

- Date: 2026-12-21
- Status: Proposed
- Decision: Use a TypeScript full-stack web framework suitable for one-repository deployment. OpenCode must propose the exact framework, deployment target, package versions, and commands before implementation.
- Reason: The protocol and audit requirements should be fixed before selecting version-sensitive implementation details.

## D-005 — Initial persistence

- Date: 2026-12-21
- Status: Proposed
- Decision: Begin with per-run application state without a database unless the OpenCode plan demonstrates that persistence is necessary for the first release.
- Reason: The course definition of done requires a working auditable application but does not explicitly require user accounts or saved run history.

## D-006 — Local model for OpenCode planning

- Date: 2026-12-21
- Status: Accepted
- Decision: Use one local `qwen3.5:4b` model for the initial OpenCode specification and architecture review. Reuse its weights through a `tribunal-planner` Ollama alias with a 16,384-token context.
- Reason: The laptop can run a 4B model across CPU and GPU, the default 4,096-token context is too small for the repository instructions, and the checkpoint does not justify installing multiple or larger local models.

## D-007 — Web stack and deployment

- Date: 2026-12-23
- Status: Proposed for customer approval; approved as the working implementation direction
- Decision: Build with Next.js App Router and TypeScript, deploy to Vercel, and keep provider calls in server route handlers.
- Reason: One repository can hold the interface, server boundary, tests, and deployment configuration while ensuring the OpenRouter key never reaches browser code.

## D-008 — First-release case scope

- Date: 2026-12-23
- Status: Proposed for customer approval; approved as the working implementation direction
- Decision: Preload TRB-JS-001 and require the user to review and submit that agreed charge sheet. Do not accept arbitrary cases in the first release.
- Reason: The supplied four advocate profiles are specific to the Jon Snow case. General case submission would require a different advocate-definition workflow and substantially broader validation.

## D-009 — Inference and testing strategy

- Date: 2026-12-23
- Status: Accepted
- Decision: Begin with `openrouter/free`, use a strict server-side key boundary, and use a deterministic fake provider for all automated tests. Move to paid inference only if free-model reliability is inadequate.
- Reason: One complete Tribunal needs seven model calls. Free access is sufficient for a limited demonstration, while deterministic tests preserve quota and make protocol verification repeatable.

## D-010 — Use NVIDIA NIM as the primary inference provider

- Date: 2026-12-28
- Status: Accepted; supersedes the provider-choice portion of D-002 and D-009
- Decision: Use NVIDIA NIM with `nvidia/nemotron-3.5-super-vl-120b-a12b` as the primary deployed provider. Keep OpenRouter available through the same server-side `LlmProvider` interface as an explicit configuration alternative. Do not switch providers automatically during a Tribunal run.
- Reason: The configured OpenRouter free quota was exhausted, while an authenticated NVIDIA smoke test returned successfully. Explicit provider selection keeps each run's provider and model metadata consistent and auditable. Deterministic automated tests continue to use fakes and do not consume inference quota.

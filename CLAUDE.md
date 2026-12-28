# Coding-agent context: LLM Tribunal

## Purpose

Build an auditable web application called **The Tribunal**. It runs four advocates and three judges as separate LLM calls. The product must preserve disagreement rather than synthesize it. The final judgment belongs to the user.

The first supported case is `TRB-JS-001`, concerning whether Jon Snow was justified in killing Daenerys Targaryen.

## Sources of truth

Read these in order before proposing or making changes:

1. `SPECIFICATION.md`
2. `docs/design-specification.md`
3. `docs/decisions.md`
4. `docs/test-plan.md`
5. `rules.md`
6. The supplied Jon Snow case asset pack and Session 4 slide deck

If the sources conflict, stop and report the conflict. Do not silently choose one.

## Non-negotiable protocol

- Run exactly four advocates independently on the same charge sheet.
- The advocates are Jon Snow, Tyrion Lannister, Daenerys Targaryen, and Grey Worm.
- Run exactly three judges independently after the four advocate outputs are available.
- Give every judge the charge sheet and all four advocate arguments.
- Never give a judge another judge's prompt, output, verdict, or reasoning.
- Never merge, average, rank, vote on, or summarize the three verdicts into a single answer.
- Show a failed or malformed run as a failure, never as a verdict.
- Preserve the required advocate and judge output fields.
- Do not expose LLM-provider credentials to browser code, logs, repository files, or error messages.
- Do not commit secrets or local environment files.

## Evidence rules for TRB-JS-001

- Use only the agreed charge-sheet facts and events from the HBO television series through Season 8, Episode 6.
- Exclude novel-only material, actor or writer interviews, fan theories, and modern criminal law.
- Label predictions and counterfactual alternatives as uncertain.
- Judge Jon using what he could reasonably know at the time.
- Do not turn an advocate's unsupported statement into evidence.

## Engineering expectations

- Propose an ordered plan before implementation.
- Keep changes small enough to review and verify.
- Use TypeScript unless a recorded decision approves another language.
- Put all LLM-provider communication behind a server-side boundary.
- Validate model output at runtime; do not trust formatting merely because the prompt requests it.
- Represent partial completion explicitly so one failure cannot masquerade as a successful Tribunal.
- Add or update automated tests for every behavioral change.
- Prefer deterministic tests with a fake LLM provider over live model calls.
- Keep prompts versioned in the repository and test their assembly.
- Provide accessible labels, keyboard operation, and readable status messages.
- Run formatting, static checks, tests, and a production build before declaring work complete.

## Audit requirements

- There must be a Git commit before each OpenCode run.
- Commit messages must explain what changed and why; avoid messages such as `fix` or `update`.
- Record material decisions in `docs/decisions.md`.
- Record verification commands and outcomes in `docs/verification-log.md`.
- Do not rewrite or delete the audit history to hide failed approaches.

## Definition of done

Work is complete only when it satisfies `SPECIFICATION.md`, relevant tests pass, failures are rendered honestly, documentation matches the implementation, the public repository contains the audit trail, and the deployed application is reachable.

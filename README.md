# LLM Tribunal

The Tribunal is a web application that presents one charge to four independent advocates and then asks three independent judges to rule on it. The application preserves every ruling separately. It never averages or merges the judges' verdicts, and it leaves the final judgment to the user.

The initial course case is **TRB-JS-001: Was Jon Snow justified in killing Daenerys Targaryen?**

## Project status

This repository is at the first-draft checkpoint. It currently contains the product specification, agent context, interface specification, decision log, and verification plan. Application code and executable tests will be added through documented OpenCode runs.

## Required workflow

1. Read `CLAUDE.md`, `SPECIFICATION.md`, and the relevant files in `docs/`.
2. Before every OpenCode run, make a Git commit whose message explains what changed and why.
3. Ask OpenCode for a plan before allowing implementation.
4. Verify the resulting work against the written specification.
5. Record important decisions and verification results in `docs/`.

## Repository contents

- `CLAUDE.md` — persistent context and constraints for the coding agent.
- `SPECIFICATION.md` — checkable product and protocol requirements.
- `docs/design-specification.md` — user flow, hierarchy, interaction, and feedback behavior.
- `docs/decisions.md` — chronological architectural and product decisions.
- `docs/test-plan.md` — required automated and manual verification.
- `docs/verification-log.md` — evidence from completed checks.
- `rules.md` — course-specific repository and audit rules.
- Course slide deck and Jon Snow case asset pack — supplied reference material.

## Running the application

The implementation stack and commands will be recorded here after the first OpenCode planning run. A completed repository must provide exact install, development, test, and production commands in this section.

## Submission requirements

- Public GitHub repository with a meaningful history.
- Root-level `CLAUDE.md` maintained from the beginning.
- Automated tests and recorded verification.
- Deployed web application.
- Final submission includes the deployed application address.

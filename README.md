# LLM Tribunal

The Tribunal is a web application that presents one charge to four independent advocates and then asks three independent judges to rule on it. The application preserves every ruling separately. It never averages or merges the judges' verdicts, and it leaves the final judgment to the user.

The initial course case is **TRB-JS-001: Was Jon Snow justified in killing Daenerys Targaryen?**

## Deployed application

Production: https://llm-tribunal.vercel.app

The public application uses NVIDIA NIM with `nvidia/nemotron-3.5-super-vl-120b-a12b`. Provider capacity and trial limits can cause individual agents to fail; the interface reports those failures explicitly and allows scoped retries rather than inventing results. OpenRouter remains an explicit configuration alternative.

## Project status

The tested application, independent-agent protocol, server routes, and responsive courtroom interface are implemented and deployed. A complete seven-agent production hearing has passed schema and metadata verification.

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

Requirements: Node.js 24 or a compatible current LTS release, npm, and an NVIDIA API key.

```powershell
git clone https://github.com/yukteswar23/LLM-Tribunal.git
cd LLM-Tribunal
npm install
Copy-Item .env.example .env.local
```

Edit `.env.local` and replace the placeholder value. The key stays on the server and must never use a `NEXT_PUBLIC_` prefix.

```text
LLM_PROVIDER=nvidia
NVIDIA_API_KEY=your-key
NVIDIA_MODEL=nvidia/nemotron-3.5-super-vl-120b-a12b
NVIDIA_BASE_URL=https://integrate.api.nvidia.com/v1
```

Start development:

```powershell
npm run dev
```

Open `http://localhost:3000`. Provider trial capacity and request limits appear as explicit failed agent states and can be retried later. Paid or unlimited credit is not required for the configured trial workflow.

Run the full local verification gate:

```powershell
npm test
npm run lint
npx tsc --noEmit
npm run build
```

Start the production build locally:

```powershell
npm start
```

## Architecture

- Next.js App Router and TypeScript
- Server-only NVIDIA and OpenRouter adapters behind an `LlmProvider` interface
- Zod validation for every model response
- Four isolated advocate prompts followed by three isolated judge prompts
- In-memory browser state for the first release; no accounts or database
- Vitest coverage for schema rules, isolation, failures, retries, routes, and key handling

## Submission requirements

- Public GitHub repository with a meaningful history.
- Root-level `CLAUDE.md` maintained from the beginning.
- Automated tests and recorded verification.
- Deployed web application.
- Final submission includes the deployed application address.

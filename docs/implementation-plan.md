# Implementation plan

Status: Approved working proposal pending customer feedback

## Architecture

- Next.js with the App Router and TypeScript.
- Vercel deployment using server-side route handlers.
- OpenRouter behind an application-owned `LlmProvider` interface.
- `OpenRouterProvider` for deployed inference and `FakeLlmProvider` for tests and local deterministic demonstrations.
- Zod schemas validate every advocate and judge response before it can become a successful result.
- Run state remains in the browser for the first release; no database or user accounts.
- The supplied TRB-JS-001 charge sheet is preloaded. The user reviews and submits that agreed charge sheet; arbitrary cases are outside the first release because the advocate profiles are case-specific.

## Smallest end-to-end vertical slice

1. Render the TRB-JS-001 question and charge-sheet summary.
2. Let the user submit the preloaded charge sheet.
3. Run four deterministic fake advocates independently and validate their structured outputs.
4. Run three deterministic fake judges only after all four advocates succeed.
5. Display the three rulings separately with no combined verdict.
6. Demonstrate one visible failed-agent state and a scoped retry.

This slice establishes the protocol and tests before live OpenRouter calls are enabled.

## Proposed repository structure

```text
app/
  api/tribunal/advocates/route.ts
  api/tribunal/judges/route.ts
  page.tsx
  globals.css
components/
  AdvocatePanel.tsx
  ChargeSheet.tsx
  JudgePanel.tsx
  TribunalRun.tsx
lib/
  cases/trb-js-001.ts
  domain/schemas.ts
  domain/types.ts
  llm/fake-provider.ts
  llm/openrouter-provider.ts
  llm/provider.ts
  orchestration/run-advocates.ts
  orchestration/run-judges.ts
  prompts/advocates.ts
  prompts/judges.ts
tests/
  orchestration.test.ts
  validation.test.ts
  routes.test.ts
```

## Ordered build turns

### Turn 1 — Tested protocol skeleton

- Scaffold Next.js and the test runner.
- Add domain types, Zod schemas, the fixed case record, provider interface, and fake provider.
- Implement advocate and judge orchestration as framework-independent functions.
- Test call counts, identical charge-sheet input, judge isolation, stage blocking, schema validation, and failure preservation.

### Turn 2 — Server routes and interface

- Add server routes for advocate and judge stages.
- Add the complete responsive interface and explicit agent states.
- Add scoped retries that preserve successful unrelated results.
- Add route and component tests.

### Turn 3 — OpenRouter integration

- Add the server-only OpenRouter provider using `OPENROUTER_API_KEY` and `OPENROUTER_MODEL`.
- Bound timeouts, output tokens, and retries.
- Parse and validate JSON defensively.
- Add mocked integration tests; automated tests never call OpenRouter.

### Turn 4 — Verification and deployment

- Run formatting, linting, type checking, tests, and production build.
- Perform a limited live smoke test using `openrouter/free`.
- Deploy to Vercel and configure environment variables.
- Verify the deployed failure and success paths and update the README and verification log.

## Required test evidence

- Exactly four independent advocate calls receive the identical charge sheet.
- Advocates cannot see other advocates' outputs.
- Judges cannot start with fewer than four valid advocate results.
- Exactly three independent judge calls receive all four arguments.
- No judge receives another judge's prompt, status, output, or ruling.
- Invalid or blank responses become `invalid_output`, never success.
- Provider errors and timeouts become visible failures.
- Retrying one role does not overwrite successful unrelated roles.
- No code path produces a majority, synthesis, winner, or combined verdict.
- Client bundles and logs do not contain the OpenRouter key.

## Risks and alternatives

- Free OpenRouter endpoints can be rate-limited or unavailable. The UI must expose failure and retry without disguising it; paid inference can be substituted without changing the architecture.
- Free routing can select models with different formatting behavior. Runtime schemas and restrained retries are mandatory.
- A general charge-sheet editor would require generic advocate definitions, additional validation, and broader evidence rules. It is deferred unless the customer requires it.
- Persistent run history would require a database, retention decisions, and privacy controls. It is deferred unless the customer requires it.

# Verification and test plan

## Automated protocol tests

- Exactly four advocate calls are created.
- Every advocate receives the identical charge sheet.
- Each advocate receives only its own profile and no other advocate output.
- Judges do not start until four valid advocate outputs exist.
- Exactly three judge calls are created.
- Every judge receives all four advocate outputs.
- Each judge receives only its own profile.
- No judge input contains another judge's output, verdict, or reasoning.
- Results contain no synthesized, majority, or averaged verdict.

## Output-validation tests

- Advocate results require all five fields.
- Advocate argument contains exactly three points.
- Advocate closing is no more than 120 words.
- Judge verdict accepts only `JUSTIFIED` and `NOT JUSTIFIED`.
- Judge results require at least two reasons.
- Missing, malformed, or blank content becomes `invalid_output`, not `succeeded`.

## Failure and retry tests

- Provider errors are represented as `failed`.
- Timeouts are represented as `failed`.
- One failed advocate prevents judging but preserves successful advocate results.
- Retrying one advocate does not rerun successful advocates.
- One failed judge does not erase successful judge rulings.
- Retrying one judge does not send it another judge's ruling.

## Security tests

- Client bundles do not contain any LLM-provider API key.
- Logs and user-visible errors do not contain authorization headers or secrets.
- Missing server configuration produces a safe and actionable error.
- `.env` is ignored and `.env.example` contains placeholders only.

## Interface tests

- All actions are keyboard reachable.
- Status is conveyed with text and not color alone.
- Loading, failure, invalid-output, and empty states are distinguishable.
- Narrow layouts preserve judge order and equal visual treatment.
- The final view explicitly says the rulings are not combined.

## Manual acceptance check

Run one complete Tribunal using a deliberately controlled fake provider, inspect the assembled prompts, and verify that each role received only the permitted context. Then run a provider-backed smoke test without recording credentials or sensitive headers.

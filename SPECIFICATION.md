# The Tribunal — product specification

Status: First draft

Initial case: `TRB-JS-001`

Primary LLM gateway: NVIDIA NIM, with OpenRouter retained as a configured alternative

## 1. Intent

The Tribunal helps a user examine a difficult moral and political decision through structured disagreement. Four advocates argue separately. Three judges then apply different philosophical frameworks and rule separately. The system makes the reasoning legible without pretending that disagreement can be collapsed into one authoritative answer.

## 2. Actors

### User

Submits or selects a valid charge sheet, starts a Tribunal run, observes progress and failures, reads all arguments and rulings, and makes the final judgment.

### Advocates

1. Jon Snow — defence, the reluctant protector.
2. Tyrion Lannister — defence, the strategist who weighs outcomes.
3. Daenerys Targaryen — prosecution, the betrayed queen.
4. Grey Worm — prosecution, the soldier who demands justice.

### Judges

1. Judge A — Duty and Right, using principles drawn from Kant.
2. Judge B — Harm and Liberty, using principles drawn from Mill.
3. Judge C — Power and Responsibility, using principles drawn from Arendt.

The profiles apply ideas from the named thinkers. They must not claim to reproduce what those thinkers personally would have decided.

## 3. Charge-sheet contract

A charge sheet must contain:

- Case ID
- Source and evidence boundary
- Defendant
- Deceased or affected party, when applicable
- Act or decision being judged
- Exact question
- Allowed verdicts
- Type and scope of judgment
- Agreed factual record
- Open questions
- Evidence rules and exclusions

The first release may ship with TRB-JS-001 as a fixed, preloaded case. Any editable or user-supplied charge-sheet feature is an extension unless a later recorded decision makes it part of the first release.

## 4. Tribunal protocol

### 4.1 Advocate stage

- Start four separate advocate runs.
- Give every advocate the same charge sheet plus only that advocate's profile.
- Do not give an advocate another advocate's output.
- Store each result and its status separately.
- Do not start judging until all four advocate runs have succeeded.

Each advocate result must contain:

1. `position`: one sentence stating whether the killing was justified and why.
2. `argument`: exactly three points, each backed by permitted facts.
3. `strongest_point_against`: a fair statement of the strongest opposing point and an answer.
4. `doubt`: one unclear fact or counterfactual that could change the outcome.
5. `closing`: no more than 120 words and no verdict on behalf of the judges.

### 4.2 Judge stage

- Start three separate judge runs only after all four valid advocate results exist.
- Give each judge the same charge sheet, all four advocate results, and only that judge's profile.
- Never give a judge another judge's prompt, output, status, verdict, or reasoning.
- Store each result and its status separately.

Each judge result must contain:

1. `verdict`: exactly `JUSTIFIED` or `NOT JUSTIFIED`.
2. `main_principle`: the principle from that judge's profile that matters most.
3. `reasons`: at least two reasons grounded in permitted facts.
4. `strongest_objection`: the strongest objection and the judge's answer.
5. `doubt`: the assumption most likely to flip the verdict if wrong.

### 4.3 Result stage

- Show the three rulings side by side with equal visual status.
- Keep the reasoning attached to the corresponding verdict.
- Do not calculate a majority result.
- Do not generate a combined judgment, consensus, recommendation, score, or winner.
- State clearly that the final judgment remains with the user.

## 5. Failure and state requirements

Every run has an explicit state: `not_started`, `queued`, `running`, `succeeded`, `failed`, or `invalid_output`.

- A blank output is not success.
- A transport error, provider error, timeout, cancellation, or schema failure must be shown as a failure.
- A failed advocate blocks the judge stage until the advocate is retried successfully.
- A failed judge occupies its own result position and must not be replaced with a guessed verdict.
- Retrying one agent must not silently rerun or overwrite successful unrelated agents.
- Provider and validation errors shown to the user must be useful but must not disclose secrets.

## 6. Evidence rules for TRB-JS-001

- Permitted facts come from the agreed charge sheet and the HBO series through Season 8, Episode 6.
- Predictions must be identified as predictions and tied to known facts.
- Proposed alternatives must be treated as counterfactuals and assessed for feasibility, available time, control of forces, and cost of failure.
- Earlier good deeds and later wrongdoing must both remain available for consideration; neither automatically cancels the other.
- Exclude events found only in the novels, interviews, fan theories, and modern criminal law.

## 7. Security and privacy

- LLM-provider credentials exist only in server-side environment configuration.
- Browser-delivered assets must not contain provider credentials.
- Logs must not contain secrets or complete authorization headers.
- The repository must include a safe `.env.example`, never a real `.env` file.
- User-visible error messages must not expose stack traces or internal credentials.

## 8. Auditability

For a Tribunal run, the implementation should retain enough structured information to identify:

- Case and prompt/profile versions
- Agent role
- Start and completion timestamps
- Run status
- Validation outcome
- Provider/model identifier
- Result or sanitized failure information

The first release may keep run state in memory if the limitation is explicit. Persistent storage requires a recorded architectural decision.

## 9. Accessibility and usability

- The primary workflow must be usable with a keyboard.
- Status must not be communicated by color alone.
- Progress and failure messages must be announced or otherwise available to assistive technology.
- Advocate and judge panels must have meaningful headings.
- The interface must remain understandable without familiarity with agentic-system terminology.

## 10. Acceptance criteria

The release is acceptable when:

1. A user can start TRB-JS-001 from the interface.
2. Four advocates run independently on the same charge sheet.
3. Each valid advocate output satisfies its required schema and closing-word limit.
4. Three judges run independently with all four arguments.
5. No judge receives another judge's ruling.
6. Each valid judge output satisfies its required schema and allowed verdicts.
7. The three verdicts and reasons appear separately and are never combined.
8. Failed and invalid runs are visibly failures, never verdicts.
9. Automated tests demonstrate protocol isolation, validation, retry behavior, and secret handling.
10. The repository is public and auditable, its README contains exact run instructions, and the application is deployed.

## 11. Out of scope for the first release

- Determining a winning judge or majority verdict
- Generating a final synthesized answer
- Claims about real-world criminal liability
- Novel-only evidence
- Multi-user accounts or collaboration
- A general marketplace for new advocate or judge profiles
- Billing or payment functionality

# Interface design specification

## Design principle

The interface must teach the protocol through its structure. At every moment, the user should understand what the system is doing, what has completed, what failed, and what action is available next.

## User flow

### Successful path

1. The user lands on the case-introduction screen.
2. The interface identifies the case, exact question, evidence boundary, and two allowed verdicts.
3. The user opens the charge-sheet details if desired.
4. The user selects **Convene the Tribunal**.
5. The interface shows four advocate panels with independent progress states.
6. When all four arguments are valid, the interface starts or enables the three judge runs.
7. The interface shows three judge panels with independent progress states.
8. When judging is complete, the interface displays all three rulings side by side.
9. The page states that the rulings are not combined and the final judgment belongs to the user.

### Advocate-failure path

1. The failed advocate panel displays `Failed` or `Invalid output` and a concise explanation.
2. Successful advocate panels remain intact.
3. The judge stage explains that it is waiting for four valid arguments.
4. The user may retry only the failed advocate.

### Judge-failure path

1. Successful rulings remain visible and unchanged.
2. The failed judge's panel remains in its expected position and displays failure, not an empty verdict.
3. The user may retry only the failed judge.
4. The interface does not infer a combined outcome from the available judges.

## Information hierarchy

### Before a run

1. Exact question being judged
2. Short case summary and evidence boundary
3. Primary action
4. Expandable charge sheet
5. Explanation of four advocates and three independent judges

### Courtroom visualization

- A lightweight chamber diagram places the three judges on a shared bench and the defence and prosecution at separate counsel tables.
- Each participant has a labelled icon and visible text state; the visualization never relies on animation or color alone.
- During a provider call, only the roles actually running receive a subtle speaking motion and the live record says that their argument or deliberation is in progress.
- After validation, the live record shows a concise position or verdict and one supporting point. It never displays speculative token-by-token text; the complete validated output remains in the panels below.
- Cormorant Garamond supplies the judicial display typography, while Source Sans 3 keeps controls, status text, and longer arguments readable.

### During a run

1. Current stage and plain-language status
2. Four advocate states and outputs
3. Judge-stage availability or progress
4. Retry controls and error explanations

### After a run

1. Three separate verdicts
2. Each judge's principle and reasons
3. Objection and doubt for each judge
4. Expandable advocate arguments
5. Reminder that the verdicts are not merged

## Interaction model

- One primary action starts the Tribunal.
- Disclosure controls reveal longer case and argument details without navigating away.
- Retry actions are scoped to the failed agent displayed beside them.
- A new full run requires an explicit action and must not occur accidentally during reading.
- The user is not asked to configure model parameters in the first release.

## Feedback and system states

- `Not started`: neutral label with no progress animation.
- `Queued`: explains that the run is waiting.
- `Running`: names the active role and uses a non-blocking progress indication.
- `Succeeded`: displays validated structured content.
- `Failed`: gives a concise reason and retry action.
- `Invalid output`: explains that a response arrived but did not meet the required format.
- Empty results never resemble successful cards.
- Status text accompanies icons and colors.

## Content and tone

- Use neutral, judicial language rather than game-like scoring language.
- Call the two sides `Defence` and `Prosecution` consistently.
- Do not call one judge more authoritative than another.
- Avoid claims that Kant, Mill, or Arendt personally issued the ruling.
- Avoid technical provider terminology unless it helps explain a failure.

## Responsive behavior

- On wide screens, the three judge rulings appear in equal-width columns.
- On narrow screens, they stack in the fixed order A, B, C with equal visual treatment.
- Advocate panels may use a two-column layout on wide screens and a single column on narrow screens.
- Long arguments wrap naturally and remain readable without horizontal scrolling.
- The courtroom diagram reflows into a two-column counsel layout on narrow screens and preserves all three judges on the bench without horizontal scrolling.
- Motion is disabled when the user has enabled reduced-motion preferences.

import { judgeProfiles } from "@/lib/cases/trb-js-001";
import type { JudgeRole, JudgeRunEntry } from "@/lib/domain/types";
import { Status } from "./AdvocatePanel";

export function JudgePanel({
  role,
  entry,
  loading,
  onRetry,
}: {
  role: JudgeRole;
  entry?: JudgeRunEntry;
  loading: boolean;
  onRetry: (role: JudgeRole) => void;
}) {
  const profile = judgeProfiles[role];
  const state = loading ? "running" : (entry?.state ?? "not_started");
  return (
    <article className="judge-card" aria-labelledby={`${role}-title`}>
      <div className="agent-heading">
        <div>
          <span className="eyebrow">{profile.framework}</span>
          <h3 id={`${role}-title`}>{profile.name}</h3>
        </div>
        <Status state={state} />
      </div>
      {entry?.output ? (
        <div className="agent-output">
          <div
            className={`verdict ${entry.output.verdict === "JUSTIFIED" ? "justified" : "not-justified"}`}
          >
            {entry.output.verdict}
          </div>
          <p className="principle">{entry.output.main_principle}</p>
          <ol>
            {entry.output.reasons.map((reason) => (
              <li key={reason}>{reason}</li>
            ))}
          </ol>
          <details>
            <summary>Objection and doubt</summary>
            <p>
              <strong>Strongest objection:</strong>{" "}
              {entry.output.strongest_objection}
            </p>
            <p>
              <strong>Doubt:</strong> {entry.output.doubt}
            </p>
          </details>
        </div>
      ) : entry &&
        (entry.state === "failed" || entry.state === "invalid_output") ? (
        <div className="failure" role="alert">
          <p>
            {entry.state === "invalid_output"
              ? "This ruling failed format validation."
              : "This judge could not return a ruling."}
          </p>
          <button
            className="text-button"
            onClick={() => onRetry(role)}
            disabled={loading}
          >
            Retry this judge
          </button>
        </div>
      ) : (
        <p className="empty-copy">
          {loading ? "Applying this framework independently…" : profile.focus}
        </p>
      )}
    </article>
  );
}

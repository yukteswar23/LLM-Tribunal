import { advocateProfiles } from "@/lib/cases/trb-js-001";
import type { AdvocateRole, AdvocateRunEntry } from "@/lib/domain/types";

export function AdvocatePanel({
  role,
  entry,
  loading,
  onRetry,
}: {
  role: AdvocateRole;
  entry?: AdvocateRunEntry;
  loading: boolean;
  onRetry: (role: AdvocateRole) => void;
}) {
  const profile = advocateProfiles[role];
  const state = loading ? "running" : (entry?.state ?? "not_started");
  return (
    <article
      className={`agent-card ${profile.side}`}
      aria-labelledby={`${role}-title`}
    >
      <div className="agent-heading">
        <div>
          <span className="eyebrow">{profile.side}</span>
          <h3 id={`${role}-title`}>{profile.name}</h3>
          <p>{profile.archetype}</p>
        </div>
        <Status state={state} />
      </div>
      {entry?.output ? (
        <div className="agent-output">
          <p className="position">{entry.output.position}</p>
          <ol>
            {entry.output.argument.map((point) => (
              <li key={point}>{point}</li>
            ))}
          </ol>
          <details>
            <summary>Challenge and doubt</summary>
            <p>
              <strong>Strongest point against:</strong>{" "}
              {entry.output.strongest_point_against}
            </p>
            <p>
              <strong>Doubt:</strong> {entry.output.doubt}
            </p>
          </details>
          <blockquote>{entry.output.closing}</blockquote>
        </div>
      ) : entry &&
        (entry.state === "failed" || entry.state === "invalid_output") ? (
        <div className="failure" role="alert">
          <p>
            {entry.state === "invalid_output"
              ? "The response did not match the required format."
              : "The model could not complete this argument."}
          </p>
          <button
            className="text-button"
            onClick={() => onRetry(role)}
            disabled={loading}
          >
            Retry this advocate
          </button>
        </div>
      ) : (
        <p className="empty-copy">
          {loading ? "Preparing an independent argument…" : profile.task}
        </p>
      )}
    </article>
  );
}

export function Status({ state }: { state: string }) {
  return (
    <span className={`status status-${state}`} aria-live="polite">
      {state.replace("_", " ")}
    </span>
  );
}

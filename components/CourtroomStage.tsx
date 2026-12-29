import type {
  AdvocateRole,
  AdvocateRunResult,
  JudgeRole,
  JudgeRunResult,
} from "@/lib/domain/types";
import { buildCourtRecord, type CourtRecordItem } from "@/lib/ui/courtroom";

export function CourtroomStage({
  advocates,
  judges,
  loadingAdvocates,
  loadingJudges,
}: {
  advocates: Partial<AdvocateRunResult>;
  judges: Partial<JudgeRunResult>;
  loadingAdvocates: readonly AdvocateRole[];
  loadingJudges: readonly JudgeRole[];
}) {
  const record = buildCourtRecord({
    advocates,
    judges,
    loadingAdvocates,
    loadingJudges,
  });
  const judgesRecord = record.filter((item) => item.kind === "judge");
  const advocatesRecord = record.filter((item) => item.kind === "advocate");
  const active = record.filter((item) => item.state === "running");
  const completed = record.filter((item) => item.state === "succeeded");
  const completedJudges = judgesRecord.filter(
    (item) => item.state === "succeeded",
  );
  const completedAdvocates = advocatesRecord.filter(
    (item) => item.state === "succeeded",
  );
  const featured =
    active[0] ?? completedJudges.at(-1) ?? completedAdvocates.at(-1);

  return (
    <section className="courtroom" aria-labelledby="courtroom-title">
      <div className="terminal-chrome">
        <div className="terminal-dots" aria-hidden="true">
          <span />
          <span />
          <span />
        </div>
        <span className="terminal-title" id="courtroom-title">
          chamber.log — TRB-JS-001
        </span>
        <span className="terminal-state">
          <i
            className={`state-dot ${active.length > 0 ? "is-live" : completed.length > 0 ? "is-done" : ""}`}
            aria-hidden="true"
          />
          {active.length > 0
            ? `${active.length} active`
            : completed.length > 0
              ? `${completed.length}/7 logged`
              : "standby"}
        </span>
      </div>

      <div className="courtroom-scene">
        <div className="bench" aria-label="Three independent judges">
          <span className="bench-label">the_bench · 03 judges</span>
          <div className="bench-agents">
            {judgesRecord.map((item) => (
              <CourtAgent key={item.role} item={item} />
            ))}
          </div>
        </div>

        <div className="court-floor">
          <div className="counsel counsel-defence">
            <span className="counsel-label">defence</span>
            {advocatesRecord
              .filter((item) => item.side === "defence")
              .map((item) => (
                <CourtAgent key={item.role} item={item} />
              ))}
          </div>

          <div className="counsel counsel-prosecution">
            <span className="counsel-label">prosecution</span>
            {advocatesRecord
              .filter((item) => item.side === "prosecution")
              .map((item) => (
                <CourtAgent key={item.role} item={item} />
              ))}
          </div>
        </div>

        <div className="court-record" aria-live="polite" aria-atomic="true">
          <span className="record-seal" aria-hidden="true">
            $
          </span>
          {featured ? (
            <div className="record-body">
              <span className="record-speaker">
                {featured.name} · {featured.state.replace("_", " ")}
              </span>
              <strong>{featured.headline}</strong>
              {featured.detail && <p>{featured.detail}</p>}
            </div>
          ) : (
            <div className="record-body">
              <span className="record-speaker">court.idle</span>
              <strong>Seven independent voices ready to convene.</strong>
              <p>Live highlights stream here. Full rulings stay below.</p>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

function CourtAgent({ item }: { item: CourtRecordItem }) {
  return (
    <div
      className={`court-agent court-agent-${item.kind} ${item.side ? `court-agent-${item.side}` : ""} court-agent-${item.state}`}
      title={`${item.name}: ${item.state.replace("_", " ")}`}
    >
      <div className="avatar" aria-hidden="true">
        <svg viewBox="0 0 64 64" role="img">
          <circle cx="32" cy="21" r="11" />
          <path d="M13 57c1-15 8-22 19-22s18 7 19 22" />
          {item.kind === "judge" && <path d="M18 17h28M22 11h20" />}
        </svg>
        <span>{item.monogram}</span>
      </div>
      <span className="agent-mini-name">
        {item.kind === "judge"
          ? `Judge ${item.monogram}`
          : shortName(item.name)}
      </span>
      <span className="sr-only">{item.state.replace("_", " ")}</span>
    </div>
  );
}

function shortName(name: string): string {
  return name.replace("Judge ", "Judge ").split(" ").at(-1) ?? name;
}

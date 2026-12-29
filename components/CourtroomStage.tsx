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
  const completedJudges = judgesRecord.filter(
    (item) => item.state === "succeeded",
  );
  const completedAdvocates = advocatesRecord.filter(
    (item) => item.state === "succeeded",
  );
  const featured =
    active[0] ?? completedJudges.at(-1) ?? completedAdvocates.at(-1);

  return (
    <section className="chamber-stage" aria-label="Live chamber">
      <div className="chamber-row">
        <div className="chamber-group" aria-label="Three independent judges">
          <span className="group-label">bench · 03</span>
          <div className="medallion-row">
            {judgesRecord.map((item) => (
              <CourtAgent key={item.role} item={item} />
            ))}
          </div>
        </div>

        <div className="chamber-divider" aria-hidden="true" />

        <div className="chamber-group" aria-label="Four independent advocates">
          <span className="group-label">counsel · 04</span>
          <div className="medallion-row">
            {advocatesRecord.map((item) => (
              <CourtAgent key={item.role} item={item} />
            ))}
          </div>
        </div>
      </div>

      <div className="live-ticker" aria-live="polite" aria-atomic="true">
        <span className="ticker-prompt" aria-hidden="true">
          &gt;
        </span>
        {featured ? (
          <div className="ticker-copy">
            <span className="ticker-speaker">
              {featured.name} · {featured.state.replace("_", " ")}
            </span>
            <strong>{featured.headline}</strong>
          </div>
        ) : (
          <div className="ticker-copy">
            <span className="ticker-speaker">standby</span>
            <strong>
              Convene the Tribunal to hear 4 advocates and 3 judges.
            </strong>
          </div>
        )}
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
        <span>{item.monogram}</span>
      </div>
      <span className="agent-mini-name">
        {item.kind === "judge" ? `J.${item.monogram}` : shortName(item.name)}
      </span>
      <span className="sr-only">{item.state.replace("_", " ")}</span>
    </div>
  );
}

function shortName(name: string): string {
  return name.split(" ").at(-1) ?? name;
}

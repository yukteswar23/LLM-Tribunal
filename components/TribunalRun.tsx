"use client";

import { useState } from "react";

import {
  ADVOCATE_ROLES,
  JUDGE_ROLES,
  type AdvocateRole,
  type AdvocateRunResult,
  type JudgeRole,
  type JudgeRunResult,
} from "@/lib/domain/types";
import { AdvocatePanel } from "./AdvocatePanel";
import { ChargeSheet } from "./ChargeSheet";
import { CourtroomStage } from "./CourtroomStage";
import { JudgePanel } from "./JudgePanel";

export function TribunalRun() {
  const [advocates, setAdvocates] = useState<Partial<AdvocateRunResult>>({});
  const [judges, setJudges] = useState<Partial<JudgeRunResult>>({});
  const [loadingAdvocates, setLoadingAdvocates] = useState<AdvocateRole[]>([]);
  const [loadingJudges, setLoadingJudges] = useState<JudgeRole[]>([]);
  const [error, setError] = useState<string>();
  const advocatesReady = ADVOCATE_ROLES.every(
    (role) => advocates[role]?.state === "succeeded",
  );

  async function requestAdvocates(roles: AdvocateRole[] = [...ADVOCATE_ROLES]) {
    const isFullRun = roles.length === ADVOCATE_ROLES.length;
    setError(undefined);
    setLoadingAdvocates(roles);
    try {
      const response = await fetch("/api/tribunal/advocates", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          roles,
          existing: isFullRun ? {} : advocates,
        }),
      });
      const body = await response.json();
      if (!response.ok) throw new Error(body.error);
      setAdvocates(body.results);
      if (isFullRun) setJudges({});
    } catch (cause) {
      setError(
        cause instanceof Error ? cause.message : "The advocate request failed.",
      );
    } finally {
      setLoadingAdvocates([]);
    }
  }

  async function requestJudges(roles: JudgeRole[] = [...JUDGE_ROLES]) {
    const isFullRun = roles.length === JUDGE_ROLES.length;
    setError(undefined);
    setLoadingJudges(roles);
    try {
      const response = await fetch("/api/tribunal/judges", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          roles,
          advocates,
          existing: isFullRun ? {} : judges,
        }),
      });
      const body = await response.json();
      if (!response.ok || body.status !== "completed") {
        throw new Error(body.error ?? body.reason);
      }
      setJudges(body.results);
    } catch (cause) {
      setError(
        cause instanceof Error ? cause.message : "The judge request failed.",
      );
    } finally {
      setLoadingJudges([]);
    }
  }

  return (
    <main>
      <header className="hero">
        <nav>
          <span className="mark">T</span>
          <span>The Tribunal</span>
          <span className="case-id">TRB–JS–001</span>
        </nav>
        <div className="hero-copy">
          <span className="kicker">A structured moral inquiry</span>
          <h1>
            Was Jon Snow justified
            <br />
            in killing Daenerys?
          </h1>
          <p>
            Four advocates argue separately. Three judges apply different
            philosophical frameworks. Their rulings remain independent—and the
            final judgment remains yours.
          </p>
        </div>
        <div className="verdict-key">
          <span>Allowed rulings</span>
          <strong>JUSTIFIED</strong>
          <i>or</i>
          <strong>NOT JUSTIFIED</strong>
        </div>
      </header>

      <div className="content-shell">
        <section className="case-intro">
          <div>
            <span className="section-number">01</span>
            <span className="eyebrow">The agreed record</span>
            <h2>One question. A fixed body of evidence.</h2>
          </div>
          <p>
            Every participant receives the same charge sheet. Predictions must
            be labelled, alternatives tested, and modern criminal law left
            outside the room.
          </p>
        </section>
        <ChargeSheet />
        {error && (
          <div className="global-error" role="alert">
            {error}
          </div>
        )}

        <CourtroomStage
          advocates={advocates}
          judges={judges}
          loadingAdvocates={loadingAdvocates}
          loadingJudges={loadingJudges}
        />

        <section className="stage-heading">
          <div>
            <span className="section-number">02</span>
            <span className="eyebrow">The advocates</span>
            <h2>Four voices. No shared drafts.</h2>
          </div>
          <button
            className="primary-button"
            onClick={() => requestAdvocates()}
            disabled={loadingAdvocates.length > 0}
          >
            {loadingAdvocates.length
              ? "Arguments in progress…"
              : Object.keys(advocates).length
                ? "Start a new hearing"
                : "Begin the Tribunal"}
          </button>
        </section>
        <div className="advocate-grid">
          {ADVOCATE_ROLES.map((role) => (
            <AdvocatePanel
              key={role}
              role={role}
              entry={advocates[role]}
              loading={loadingAdvocates.includes(role)}
              onRetry={(selected) => requestAdvocates([selected])}
            />
          ))}
        </div>

        <section className="stage-heading judge-heading">
          <div>
            <span className="section-number">03</span>
            <span className="eyebrow">The judges</span>
            <h2>Three frameworks. Three separate rulings.</h2>
          </div>
          <button
            className="primary-button light"
            onClick={() => requestJudges()}
            disabled={!advocatesReady || loadingJudges.length > 0}
          >
            {loadingJudges.length
              ? "Deliberation in progress…"
              : advocatesReady
                ? "Convene the judges"
                : "Awaiting four arguments"}
          </button>
        </section>
        <div className="judge-grid">
          {JUDGE_ROLES.map((role) => (
            <JudgePanel
              key={role}
              role={role}
              entry={judges[role]}
              loading={loadingJudges.includes(role)}
              onRetry={(selected) => requestJudges([selected])}
            />
          ))}
        </div>

        <footer>
          <p>
            There is no majority verdict, combined score, or machine-made final
            answer.
          </p>
          <strong>The judgment remains with you.</strong>
        </footer>
      </div>
    </main>
  );
}

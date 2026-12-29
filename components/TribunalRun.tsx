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
  const succeededAdvocates = ADVOCATE_ROLES.filter(
    (role) => advocates[role]?.state === "succeeded",
  ).length;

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
      <header className="topbar">
        <div className="topbar-inner">
          <div className="brand">
            <span className="mark" aria-hidden="true">
              T
            </span>
            <span>The Tribunal</span>
          </div>
          <div className="topbar-meta">
            <span className="meta-pill">4 advocates · 3 judges</span>
            <span className="case-id">TRB-JS-001</span>
          </div>
        </div>
      </header>

      <div className="content-shell">
        <section className="hero-bento">
          <div className="hero-card">
            <span className="kicker">
              <i className="kicker-dot" aria-hidden="true" />
              Structured moral inquiry
            </span>
            <h1>Was Jon Snow justified in killing Daenerys?</h1>
            <p>
              Four advocates argue independently. Three philosophical judges
              rule without seeing each other&apos;s drafts. No majority, no
              averaging—the final verdict stays yours.
            </p>
            <div className="hero-actions">
              <button
                className="primary-button"
                onClick={() => requestAdvocates()}
                disabled={loadingAdvocates.length > 0}
              >
                {loadingAdvocates.length
                  ? "Arguments running…"
                  : Object.keys(advocates).length
                    ? "New hearing ↻"
                    : "Begin Tribunal →"}
              </button>
              <button
                className="secondary-button"
                onClick={() => requestJudges()}
                disabled={!advocatesReady || loadingJudges.length > 0}
              >
                {loadingJudges.length
                  ? "Judges ruling…"
                  : advocatesReady
                    ? "Convene judges →"
                    : `Judges locked (${succeededAdvocates}/4)`}
              </button>
            </div>
            <div className="verdict-key">
              <span>allowed_verdicts:</span>
              <strong>JUSTIFIED</strong>
              <i>|</i>
              <strong>NOT JUSTIFIED</strong>
            </div>
          </div>

          <CourtroomStage
            advocates={advocates}
            judges={judges}
            loadingAdvocates={loadingAdvocates}
            loadingJudges={loadingJudges}
          />
        </section>

        <ChargeSheet />

        {error && (
          <div className="global-error" role="alert">
            {error}
          </div>
        )}

        <section className="stage-heading">
          <div>
            <span className="section-number">01</span>
            <span className="eyebrow">Advocates · isolated prompts</span>
            <h2>Four voices. No shared drafts.</h2>
          </div>
          <button
            className="primary-button compact-btn"
            onClick={() => requestAdvocates()}
            disabled={loadingAdvocates.length > 0}
          >
            {loadingAdvocates.length
              ? "Running…"
              : Object.keys(advocates).length
                ? "Re-run advocates"
                : "Run 4 advocates"}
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

        <section className="judge-console">
          <div className="stage-heading judge-heading">
            <div>
              <span className="section-number">02</span>
              <span className="eyebrow">Judges · independent rulings</span>
              <h2>Three frameworks. Never merged.</h2>
            </div>
            <button
              className="primary-button light compact-btn"
              onClick={() => requestJudges()}
              disabled={!advocatesReady || loadingJudges.length > 0}
            >
              {loadingJudges.length
                ? "Deliberating…"
                : advocatesReady
                  ? "Convene 3 judges"
                  : "Awaiting 4 advocates"}
            </button>
          </div>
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
        </section>

        <footer>
          <span>no_majority · no_score · human_final_verdict</span>
          <strong>The judgment remains with you.</strong>
        </footer>
      </div>
    </main>
  );
}

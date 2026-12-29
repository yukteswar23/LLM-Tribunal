"use client";

import { useCallback, useEffect, useState } from "react";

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

type ViewTab = "chamber" | "advocates" | "judges" | "charge";

export function TribunalRun() {
  const [tab, setTab] = useState<ViewTab>("chamber");
  const [advocates, setAdvocates] = useState<Partial<AdvocateRunResult>>({});
  const [judges, setJudges] = useState<Partial<JudgeRunResult>>({});
  const [loadingAdvocates, setLoadingAdvocates] = useState<AdvocateRole[]>([]);
  const [loadingJudges, setLoadingJudges] = useState<JudgeRole[]>([]);
  const [error, setError] = useState<string>();

  const succeededAdvocates = ADVOCATE_ROLES.filter(
    (role) => advocates[role]?.state === "succeeded",
  ).length;
  const failedAdvocates = ADVOCATE_ROLES.filter(
    (role) =>
      advocates[role]?.state === "failed" ||
      advocates[role]?.state === "invalid_output",
  ).length;
  const succeededJudges = JUDGE_ROLES.filter(
    (role) => judges[role]?.state === "succeeded",
  ).length;
  const failedJudges = JUDGE_ROLES.filter(
    (role) =>
      judges[role]?.state === "failed" ||
      judges[role]?.state === "invalid_output",
  ).length;

  const advocatesReady = succeededAdvocates === ADVOCATE_ROLES.length;
  const isBusy = loadingAdvocates.length > 0 || loadingJudges.length > 0;
  const hasRun =
    Object.keys(advocates).length > 0 || Object.keys(judges).length > 0;

  const requestAdvocates = useCallback(
    async (roles: AdvocateRole[] = [...ADVOCATE_ROLES]) => {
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
        if (isFullRun) {
          setJudges({});
          setTab("advocates");
        }
      } catch (cause) {
        setError(
          cause instanceof Error
            ? cause.message
            : "The advocate request failed.",
        );
      } finally {
        setLoadingAdvocates([]);
      }
    },
    [advocates],
  );

  const requestJudges = useCallback(
    async (roles: JudgeRole[] = [...JUDGE_ROLES]) => {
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
        if (isFullRun) setTab("judges");
      } catch (cause) {
        setError(
          cause instanceof Error ? cause.message : "The judge request failed.",
        );
      } finally {
        setLoadingJudges([]);
      }
    },
    [advocates, judges],
  );

  const handlePrimaryAction = useCallback(() => {
    if (isBusy) return;
    if (!advocatesReady) {
      void requestAdvocates();
    } else if (succeededJudges < JUDGE_ROLES.length) {
      void requestJudges();
    } else {
      void requestAdvocates();
    }
  }, [advocatesReady, isBusy, requestAdvocates, requestJudges, succeededJudges]);

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if (event.key !== "Enter" || event.metaKey || event.ctrlKey) return;
      const target = event.target as HTMLElement | null;
      if (
        target &&
        ["BUTTON", "A", "SUMMARY", "INPUT", "TEXTAREA", "SELECT"].includes(
          target.tagName,
        )
      ) {
        return;
      }
      event.preventDefault();
      handlePrimaryAction();
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [handlePrimaryAction]);

  const primaryLabel = loadingAdvocates.length
    ? "Running…"
    : loadingJudges.length
      ? "Ruling…"
      : !advocatesReady
        ? "Run ↵"
        : succeededJudges < JUDGE_ROLES.length
          ? "Judges ↵"
          : "Re-run ↵";

  const dockHint = loadingAdvocates.length
    ? "Running 4 isolated advocates"
    : loadingJudges.length
      ? "Running 3 independent judges"
      : !advocatesReady
        ? "Press"
        : succeededJudges < JUDGE_ROLES.length
          ? "Advocates ready · press"
          : "All 7 rulings logged · press";

  return (
    <main className="studio-canvas">
      <div className="liquid-window" role="application" aria-label="The Tribunal">
        <div className="liquid-bg" aria-hidden="true" />

        <div className="liquid-inner">
          <header className="window-bar">
            <div className="window-left">
              <div className="terminal-dots" aria-hidden="true">
                <span />
                <span />
                <span />
              </div>
              <span className="window-prompt">
                tribunal@trb-js-001 ~ zsh
              </span>
            </div>

            <nav className="window-tabs" aria-label="Tribunal views">
              <button
                type="button"
                className={`tab-btn ${tab === "chamber" ? "is-active" : ""}`}
                onClick={() => setTab("chamber")}
                aria-pressed={tab === "chamber"}
              >
                Chamber
              </button>
              <button
                type="button"
                className={`tab-btn ${tab === "advocates" ? "is-active" : ""}`}
                onClick={() => setTab("advocates")}
                aria-pressed={tab === "advocates"}
              >
                Advocates
                <span
                  className={`tab-count ${failedAdvocates > 0 ? "is-err" : advocatesReady ? "is-ok" : ""}`}
                >
                  {succeededAdvocates}/4
                </span>
              </button>
              <button
                type="button"
                className={`tab-btn ${tab === "judges" ? "is-active" : ""}`}
                onClick={() => setTab("judges")}
                aria-pressed={tab === "judges"}
              >
                Judges
                <span
                  className={`tab-count ${failedJudges > 0 ? "is-err" : succeededJudges === 3 ? "is-ok" : ""}`}
                >
                  {succeededJudges}/3
                </span>
              </button>
              <button
                type="button"
                className={`tab-btn ${tab === "charge" ? "is-active" : ""}`}
                onClick={() => setTab("charge")}
                aria-pressed={tab === "charge"}
              >
                Charge
              </button>
            </nav>
          </header>

          {error && (
            <div className="global-error" role="alert">
              {error}
            </div>
          )}

          <div className="window-stage">
            {tab === "chamber" && (
              <div className="chamber-view">
                <div className="chamber-intro">
                  <span className="comment-line">
                    # TRB-JS-001 · 4 advocates · 3 independent judges
                  </span>
                  <h1>
                    ~ $ <span>Was Jon Snow justified in killing Daenerys?</span>
                  </h1>
                  <p>
                    Four advocates argue separately. Three judges rule under
                    different moral frameworks. Verdicts are never merged—the
                    final judgment remains yours.
                  </p>
                </div>

                <CourtroomStage
                  advocates={advocates}
                  judges={judges}
                  loadingAdvocates={loadingAdvocates}
                  loadingJudges={loadingJudges}
                />
              </div>
            )}

            {tab === "advocates" && (
              <div className="panel-view">
                <div className="panel-meta">
                  <span># four isolated prompts · no shared drafts</span>
                  {hasRun && (
                    <button
                      type="button"
                      className="text-button"
                      onClick={() => requestAdvocates()}
                      disabled={isBusy}
                    >
                      re-run all 4
                    </button>
                  )}
                </div>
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
              </div>
            )}

            {tab === "judges" && (
              <div className="panel-view">
                <div className="panel-meta">
                  <span>
                    # three independent frameworks · no majority or score
                  </span>
                  {advocatesReady && (
                    <button
                      type="button"
                      className="text-button"
                      onClick={() => requestJudges()}
                      disabled={isBusy}
                    >
                      re-run all 3
                    </button>
                  )}
                </div>
                {!advocatesReady && succeededJudges === 0 && (
                  <p className="lock-note">
                    Judges are locked until all 4 advocates succeed (
                    {succeededAdvocates}/4 ready).
                  </p>
                )}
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
              </div>
            )}

            {tab === "charge" && (
              <div className="panel-view charge-view">
                <ChargeSheet defaultOpen />
              </div>
            )}
          </div>

          <footer className="glass-dock">
            <div className="dock-hint">
              <span>{dockHint}</span>
              {!isBusy && (
                <>
                  <kbd className="keycap">return ↵</kbd>
                  <span>to run</span>
                </>
              )}
            </div>
            <div className="dock-actions">
              {hasRun && !isBusy && (
                <button
                  type="button"
                  className="ghost-reset"
                  onClick={() => {
                    setAdvocates({});
                    setJudges({});
                    setError(undefined);
                    setTab("chamber");
                  }}
                >
                  reset
                </button>
              )}
              <button
                type="button"
                className="chrome-button"
                onClick={handlePrimaryAction}
                disabled={isBusy}
              >
                {primaryLabel}
              </button>
            </div>
          </footer>
        </div>
      </div>
    </main>
  );
}

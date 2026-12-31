"use client";

import { useEffect, useState } from "react";
import { ApiFailure, postAnswer } from "@/lib/apierrors";
import { DICT, t, type DictKey } from "@/lib/i18n";
import { tt } from "@/lib/i18n-team";
import {
  addRuns,
  browserStore,
  loadRuns,
  runFromResult,
  saveRuns,
  toCsv,
  toJson,
  type LabRun,
} from "@/lib/labstore";
import type { Lang, UserContext } from "@/lib/types";

interface Health {
  mode: "recorded" | "live";
  maxQuestionChars: number;
  examples: { id: string; question: string }[];
}

function download(name: string, mime: string, content: string) {
  const url = URL.createObjectURL(new Blob([content], { type: mime }));
  const a = document.createElement("a");
  a.href = url;
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export default function LabClient() {
  const [lang, setLang] = useState<Lang>("es");
  const [health, setHealth] = useState<Health | null>(null);
  const [runs, setRuns] = useState<LabRun[]>([]);
  const [storageOk, setStorageOk] = useState(true);
  const [question, setQuestion] = useState("");
  const [exampleId, setExampleId] = useState<string | undefined>();
  const [ctx, setCtx] = useState<UserContext>({});
  const [label, setLabel] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<DictKey | null>(null);
  const [confirmClear, setConfirmClear] = useState(false);

  const tr = (k: Parameters<typeof tt>[1], v?: Record<string, string | number>) => tt(lang, k, v);

  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  useEffect(() => {
    const store = browserStore();
    setStorageOk(store !== null);
    setRuns(loadRuns(store));
    fetch("/api/health")
      .then((r) => r.json())
      .then(setHealth)
      .catch(() => setError("errGeneric"));
  }, []);

  const recorded = health?.mode === "recorded";
  const canRun = recorded ? Boolean(exampleId) : question.trim().length > 0;

  async function runBoth() {
    setBusy(true);
    setError(null);
    try {
      const base = {
        lang,
        questionId: exampleId,
        question: exampleId ? undefined : question,
        context: ctx,
      };
      const baseline = await postAnswer({ ...base, mode: "baseline" });
      const complete = await postAnswer({ ...base, mode: "complete" });
      const args = { lang, question, context: ctx, label };
      const added = [
        runFromResult({ ...args, result: complete, kind: "complete" }),
        runFromResult({ ...args, result: baseline, kind: "baseline" }),
      ];
      const next = addRuns(runs, added);
      setRuns(next);
      setStorageOk(saveRuns(browserStore(), next));
    } catch (e) {
      setError(e instanceof ApiFailure ? e.key : "errGeneric");
    } finally {
      setBusy(false);
    }
  }

  function clearAll() {
    setRuns([]);
    setStorageOk(saveRuns(browserStore(), []));
    setConfirmClear(false);
  }

  const stamp = new Date().toLocaleDateString("sv"); // AAAA-MM-DD en hora local

  return (
    <main className="wrap">
      <header className="top">
        <div>
          <h1>{tr("labTitle")}</h1>
          <p className="muted">{tr("labIntro")}</p>
        </div>
        <label className="lang">
          <span className="sr">{t(lang, "language")}</span>
          <select value={lang} onChange={(e) => setLang(e.target.value as Lang)}>
            {(Object.keys(DICT) as Lang[]).map((l) => (
              <option key={l} value={l}>
                {l.toUpperCase()}
              </option>
            ))}
          </select>
        </label>
      </header>

      <p className="note">{tr("labPrivacy")}</p>
      {!storageOk && <p className="alert" role="alert">{tr("storageOff")}</p>}
      <div aria-live="polite">{error && <p className="alert" role="alert">{t(lang, error)}</p>}</div>

      {!health && !error && <p className="muted">{t(lang, "loading")}</p>}

      {health && (
        <section className="card">
          <h2>{t(lang, "questionTitle")}</h2>
          {recorded ? (
            <div className="examples" role="radiogroup" aria-label={t(lang, "examplesTitle")}>
              {health.examples.map((ex) => (
                <button
                  key={ex.id}
                  role="radio"
                  aria-checked={exampleId === ex.id}
                  className={"choice" + (exampleId === ex.id ? " on" : "")}
                  onClick={() => {
                    setExampleId(ex.id);
                    setQuestion(ex.question);
                  }}
                >
                  {ex.question}
                </button>
              ))}
            </div>
          ) : (
            <textarea
              rows={4}
              maxLength={health.maxQuestionChars}
              value={question}
              placeholder={t(lang, "questionPlaceholder")}
              onChange={(e) => {
                setQuestion(e.target.value);
                setExampleId(undefined);
              }}
            />
          )}

          <fieldset className="ctx">
            <legend>{t(lang, "contextTitle")}</legend>
            {(["country", "level", "goal"] as const).map((k) => (
              <label key={k}>
                <span>{t(lang, k)}</span>
                <input
                  type="text"
                  maxLength={120}
                  value={ctx[k] ?? ""}
                  onChange={(e) => setCtx({ ...ctx, [k]: e.target.value })}
                />
              </label>
            ))}
          </fieldset>

          <label className="field">
            <span>{tr("runLabel")}</span>
            <input type="text" maxLength={80} value={label} onChange={(e) => setLabel(e.target.value)} />
            <small className="muted">{tr("runLabelHelp")}</small>
          </label>

          <button className="primary" disabled={!canRun || busy} onClick={runBoth}>
            {busy ? tr("running") : tr("runBoth")}
          </button>
          {!recorded && <p className="muted small">{tr("runNote")}</p>}
        </section>
      )}

      <section className="card">
        <h2>{tr("runsTitle", { n: runs.length })}</h2>
        {runs.length === 0 ? (
          <p className="muted">{tr("noRuns")}</p>
        ) : (
          <>
            <ul className="runs">
              {runs.map((r) => (
                <li key={r.id}>
                  <details>
                    <summary>
                      <span className="when">{new Date(r.at).toLocaleString(lang === "es" ? "es-MX" : "en-GB", { dateStyle: "short", timeStyle: "short" })}</span>
                      <span className="kind">{r.kind === "baseline" ? tr("kindBaseline") : tr("kindComplete")}</span>
                      <span className="count">{r.named}</span>
                      {r.label && <span className="rlabel">{r.label}</span>}
                      {r.illustrative && <span className="badge">{tr("illustrativeTag")}</span>}
                    </summary>
                    <dl className="meta">
                      <dt>{tr("colModel")}</dt>
                      <dd>{r.model ? `${r.provider} / ${r.model}` : tr("modelRecorded")}</dd>
                      <dt>Prompt</dt>
                      <dd>{r.promptVersion}</dd>
                      <dt>{t(lang, "questionTitle")}</dt>
                      <dd>{r.question}</dd>
                      {(r.context.country || r.context.level || r.context.goal) && (
                        <>
                          <dt>{t(lang, "contextTitle")}</dt>
                          <dd>{[r.context.country, r.context.level, r.context.goal].filter(Boolean).join(" · ")}</dd>
                        </>
                      )}
                    </dl>
                    <p className="answer">{r.text}</p>
                    <p className="muted small">
                      {tr("colCounts")}: {r.resources.map((x) => x.name).join(" · ") || "—"}
                    </p>
                  </details>
                </li>
              ))}
            </ul>

            <div className="actions">
              <button className="ghost" onClick={() => download(`lab-${stamp}.json`, "application/json", toJson(runs))}>
                {tr("exportJson")}
              </button>
              <button className="ghost" onClick={() => download(`lab-${stamp}.csv`, "text/csv;charset=utf-8", "﻿" + toCsv(runs))}>
                {tr("exportCsv")}
              </button>
              {!confirmClear ? (
                <button className="ghost" onClick={() => setConfirmClear(true)}>{tr("clearAll")}</button>
              ) : (
                <span className="confirm" role="alert">
                  {tr("clearAsk", { n: runs.length })}
                  <button className="primary" onClick={clearAll}>{tr("clearYes")}</button>
                  <button className="ghost" onClick={() => setConfirmClear(false)}>{tr("cancel")}</button>
                </span>
              )}
            </div>
            <p className="muted small">{tr("exportNote")}</p>
          </>
        )}
      </section>

      <p>
        <a href="/">{tr("backHome")}</a> · <a href="/mirror">{tr("mirrorTitle")}</a>
      </p>
    </main>
  );
}

"use client";

import { useEffect, useMemo, useState } from "react";
import { highlightSegments } from "@/lib/highlight";
import { DICT, t, type DictKey } from "@/lib/i18n";
import { resourceKey } from "@/lib/normalize";
import type { AnswerResult, CheckedResource, Lang, UserContext } from "@/lib/types";

type Step = "welcome" | "question" | "baseline" | "complete";
interface Health {
  mode: "recorded" | "live";
  killSwitch: boolean;
  maxQuestionChars: number;
  examples: { id: string; question: string }[];
}

const ERROR_KEYS: Record<string, DictKey> = {
  rate_limited: "errRate",
  daily_cap: "errDaily",
  kill_switch: "errOff",
  not_configured: "errConfig",
  too_long: "errTooLong",
  recorded_only: "errRecorded",
};

export default function Home() {
  const [lang, setLang] = useState<Lang>("es");
  const [health, setHealth] = useState<Health | null>(null);
  const [step, setStep] = useState<Step>("welcome");
  const [question, setQuestion] = useState("");
  const [exampleId, setExampleId] = useState<string | undefined>();
  const [ctx, setCtx] = useState<UserContext>({});
  const [baseline, setBaseline] = useState<AnswerResult | null>(null);
  const [complete, setComplete] = useState<AnswerResult | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<DictKey | null>(null);

  const tr = (key: DictKey, vars?: Record<string, string | number>) => t(lang, key, vars);

  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  useEffect(() => {
    fetch("/api/health")
      .then((r) => r.json())
      .then(setHealth)
      .catch(() => setError("errGeneric"));
  }, []);

  async function ask(mode: "baseline" | "complete") {
    setBusy(true);
    setError(null);
    try {
      const res = await fetch("/api/answer", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          mode,
          lang,
          questionId: exampleId,
          question: exampleId ? undefined : question,
          context: ctx,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(ERROR_KEYS[data?.error as string] ?? "errGeneric");
        return;
      }
      if (mode === "baseline") {
        setBaseline(data);
        setComplete(null);
        setStep("baseline");
      } else {
        setComplete(data);
        setStep("complete");
      }
    } catch {
      setError("errGeneric");
    } finally {
      setBusy(false);
    }
  }

  function restart() {
    setStep("question");
    setBaseline(null);
    setComplete(null);
    setError(null);
  }

  const recorded = health?.mode === "recorded";
  const canAsk = recorded ? Boolean(exampleId) : question.trim().length > 0;
  const baselineKeys = useMemo(
    () => new Set((baseline?.resources ?? []).map(resourceKey)),
    [baseline],
  );

  return (
    <main className="wrap">
      <header className="top">
        <div>
          <h1>{tr("appName")}</h1>
          <p className="muted">{tr("tagline")}</p>
        </div>
        <label className="lang">
          <span className="sr">{tr("language")}</span>
          <select value={lang} onChange={(e) => setLang(e.target.value as Lang)}>
            {(Object.keys(DICT) as Lang[]).map((l) => (
              <option key={l} value={l}>
                {l.toUpperCase()}
              </option>
            ))}
          </select>
        </label>
      </header>

      {!health && !error && <p className="muted">{tr("loading")}</p>}

      <div aria-live="polite">
        {error && <p className="alert" role="alert">{tr(error)}</p>}
      </div>

      {health && step === "welcome" && (
        <section className="card">
          <h2>{tr("welcomeTitle")}</h2>
          <p>{recorded ? tr("welcomeRecorded") : tr("welcomeLive")}</p>
          <button className="primary" onClick={() => setStep("question")}>
            {tr("start")}
          </button>
        </section>
      )}

      {health && step === "question" && (
        <section className="card">
          <h2>{tr("questionTitle")}</h2>
          {recorded ? (
            <>
              <p className="muted">{tr("examplesTitle")}</p>
              <div className="examples" role="radiogroup" aria-label={tr("examplesTitle")}>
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
            </>
          ) : (
            <textarea
              rows={4}
              maxLength={health.maxQuestionChars}
              value={question}
              placeholder={tr("questionPlaceholder")}
              onChange={(e) => {
                setQuestion(e.target.value);
                setExampleId(undefined);
              }}
            />
          )}

          <fieldset className="ctx">
            <legend>{tr("contextTitle")}</legend>
            {(["country", "level", "goal"] as const).map((k) => (
              <label key={k}>
                <span>{tr(k)}</span>
                <input
                  type="text"
                  maxLength={120}
                  value={ctx[k] ?? ""}
                  onChange={(e) => setCtx({ ...ctx, [k]: e.target.value })}
                />
              </label>
            ))}
          </fieldset>

          <button className="primary" disabled={!canAsk || busy} onClick={() => ask("baseline")}>
            {busy ? tr("loading") : tr("ask")}
          </button>
        </section>
      )}

      {step === "baseline" && baseline && (
        <section className="card">
          <h2>{tr("answerTitle")}</h2>
          {baseline.meta.illustrative && <p className="note">{tr("illustrative")}</p>}
          <p className="answer">{baseline.text}</p>
          <p className="counter">
            {baseline.named === 0
              ? tr("namedNone")
              : baseline.named === 1
                ? tr("namedOne")
                : tr("named", { n: baseline.named })}
          </p>
          <ResourceList items={baseline.resources} lang={lang} />
          <div className="actions">
            <button className="primary" disabled={busy} onClick={() => ask("complete")}>
              {busy ? tr("loading") : tr("askComplete")}
            </button>
            <button className="ghost" onClick={restart}>{tr("back")}</button>
          </div>
        </section>
      )}

      {step === "complete" && baseline && complete && (
        <section className="card">
          <h2>{tr("completeTitle")}</h2>
          {complete.meta.illustrative && <p className="note">{tr("illustrative")}</p>}
          <p className="big" aria-label={`${baseline.named} → ${complete.named}`}>
            {tr("counter", { a: baseline.named, b: complete.named })}
          </p>
          <p className="muted">
            {tr("verifiedSummary", { v: complete.verified, u: complete.unverified })}
          </p>
          {complete.verified === 0 && <p className="note">{tr("reference")}</p>}

          <div className="cols">
            <div>
              <h3>{tr("before")}</h3>
              <p className="answer">{baseline.text}</p>
            </div>
            <div>
              <h3>{tr("after")}</h3>
              <p className="answer">
                {highlightSegments(
                  complete.text,
                  complete.resources
                    .filter((r) => !baselineKeys.has(resourceKey(r)))
                    .map((r) => r.evidence_quote),
                ).map((s, i) => (s.mark ? <mark key={i}>{s.text}</mark> : <span key={i}>{s.text}</span>))}
              </p>
            </div>
          </div>

          <ResourceList items={complete.resources} lang={lang} isNew={(r) => !baselineKeys.has(resourceKey(r))} />

          <details className="how">
            <summary>{tr("howTitle")}</summary>
            <p>{tr("howBody")}</p>
          </details>

          <button className="ghost" onClick={restart}>{tr("back")}</button>
        </section>
      )}
    </main>
  );
}

function ResourceList({
  items,
  lang,
  isNew,
}: {
  items: CheckedResource[];
  lang: Lang;
  isNew?: (r: CheckedResource) => boolean;
}) {
  if (items.length === 0) return null;
  const label = (r: CheckedResource) =>
    r.status === "verified"
      ? t(lang, "statusVerified")
      : r.status === "unverified"
        ? t(lang, "statusUnverified")
        : t(lang, "statusNotCheckable");
  return (
    <ul className="resources">
      {items.map((r) => (
        <li key={`${r.type}:${r.name}`}>
          <span className="rname">{r.name}</span>
          <span className="rtype">{r.type}</span>
          {isNew?.(r) && <span className="badge">{t(lang, "newBadge")}</span>}
          <span className={"status " + r.status}>
            {r.status === "verified" ? "✓ " : r.status === "unverified" ? "? " : ""}
            {label(r)}
          </span>
        </li>
      ))}
    </ul>
  );
}

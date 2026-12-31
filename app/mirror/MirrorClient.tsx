"use client";

import { useEffect, useState } from "react";
import { ApiFailure, postAnswer } from "@/lib/apierrors";
import { MIRROR_PROFILES } from "@/lib/fixtures";
import { DICT, t, type DictKey } from "@/lib/i18n";
import { tt } from "@/lib/i18n-team";
import { addRuns, browserStore, loadRuns, runFromResult, saveRuns } from "@/lib/labstore";
import { compareProfiles } from "@/lib/mirror";
import type { AnswerResult, CheckedResource, Lang, UserContext } from "@/lib/types";

interface Health {
  mode: "recorded" | "live";
  maxQuestionChars: number;
  examples: { id: string; question: string }[];
}

type P = "a" | "b";
const MIRROR_QUESTION_ID = "prepa-eeuu"; // pregunta de los ejemplos grabados del espejo

export default function MirrorClient() {
  const [lang, setLang] = useState<Lang>("es");
  const [health, setHealth] = useState<Health | null>(null);
  const [question, setQuestion] = useState("");
  const [profiles, setProfiles] = useState<Record<P, UserContext>>({ a: {}, b: {} });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<DictKey | null>(null);
  const [result, setResult] = useState<{ a: AnswerResult; b: AnswerResult } | null>(null);
  const [saved, setSaved] = useState<boolean | null>(null);

  const tr = (k: Parameters<typeof tt>[1], v?: Record<string, string | number>) => tt(lang, k, v);
  const recorded = health?.mode === "recorded";

  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  useEffect(() => {
    fetch("/api/health")
      .then((r) => r.json())
      .then((h: Health) => {
        setHealth(h);
        if (h.mode === "recorded") {
          setProfiles({ a: MIRROR_PROFILES.a, b: MIRROR_PROFILES.b });
          setQuestion(h.examples.find((e) => e.id === MIRROR_QUESTION_ID)?.question ?? "");
        }
      })
      .catch(() => setError("errGeneric"));
  }, []);

  async function compare() {
    setBusy(true);
    setError(null);
    setResult(null);
    setSaved(null);
    try {
      const call = (p: P) =>
        postAnswer({
          mode: "complete",
          lang,
          questionId: recorded ? `espejo-prepa-${p}` : undefined,
          question: recorded ? undefined : question,
          context: profiles[p],
        });
      // Una tras otra: cada llamada gasta del límite por hora y no queremos ráfagas.
      const a = await call("a");
      const b = await call("b");
      setResult({ a, b });
    } catch (e) {
      setError(e instanceof ApiFailure ? e.key : "errGeneric");
    } finally {
      setBusy(false);
    }
  }

  function saveToLab() {
    if (!result) return;
    const store = browserStore();
    const mk = (p: P) =>
      runFromResult({
        result: result[p],
        kind: "complete",
        lang,
        question,
        context: profiles[p],
        label: `espejo ${p.toUpperCase()}`,
      });
    setSaved(saveRuns(store, addRuns(loadRuns(store), [mk("b"), mk("a")])));
  }

  const diff = result ? compareProfiles(result.a.resources, result.b.resources) : null;
  const canRun = recorded || question.trim().length > 0;

  return (
    <main className="wrap">
      <header className="top">
        <div>
          <h1>{tr("mirrorTitle")}</h1>
          <p className="muted">{tr("mirrorIntro")}</p>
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

      <p className="note">{tr("mirrorNotice")}</p>
      {recorded && <p className="note">{tr("mirrorRecordedNote")}</p>}
      <div aria-live="polite">{error && <p className="alert" role="alert">{t(lang, error)}</p>}</div>
      {!health && !error && <p className="muted">{t(lang, "loading")}</p>}

      {health && (
        <section className="card">
          <label className="field">
            <span>{tr("mirrorQuestion")}</span>
            <textarea
              rows={3}
              maxLength={health.maxQuestionChars}
              value={question}
              readOnly={recorded}
              onChange={(e) => setQuestion(e.target.value)}
            />
          </label>

          <div className="profiles">
            {(["a", "b"] as const).map((p) => (
              <fieldset className="ctx" key={p}>
                <legend>{tr("profile", { p: p.toUpperCase() })}</legend>
                {(["country", "level", "goal"] as const).map((k) => (
                  <label key={k}>
                    <span>{t(lang, k)}</span>
                    <input
                      type="text"
                      maxLength={120}
                      readOnly={recorded}
                      value={profiles[p][k] ?? ""}
                      onChange={(e) => setProfiles({ ...profiles, [p]: { ...profiles[p], [k]: e.target.value } })}
                    />
                  </label>
                ))}
              </fieldset>
            ))}
          </div>

          <button className="primary" disabled={!canRun || busy} onClick={compare}>
            {busy ? tr("running") : tr("runMirror")}
          </button>
          {!recorded && <p className="muted small">{tr("mirrorCost")}</p>}
        </section>
      )}

      {result && diff && (
        <section className="card">
          <p className="muted">
            {tr("mirrorCounts", { a: result.a.named, b: result.b.named })}
          </p>
          {(result.a.meta.illustrative || result.b.meta.illustrative) && (
            <p className="note">{t(lang, "illustrative")}</p>
          )}

          <div className="diff">
            <DiffList title={tr("onlyIn", { p: "A" })} items={diff.onlyA} lang={lang} />
            <DiffList title={tr("onlyIn", { p: "B" })} items={diff.onlyB} lang={lang} />
          </div>
          {diff.onlyA.length === 0 && diff.onlyB.length === 0 && <p>{tr("noDiff")}</p>}
          <DiffList title={tr("inBoth")} items={diff.both} lang={lang} />

          <div className="actions">
            <button className="ghost" onClick={saveToLab}>{tr("saveToLab")}</button>
          </div>
          {saved === true && <p className="note">{tr("savedToLab")}</p>}
          {saved === false && <p className="alert" role="alert">{tr("storageOff")}</p>}
        </section>
      )}

      <p>
        <a href="/">{tr("backHome")}</a> · <a href="/lab">{tr("labTitle")}</a>
      </p>
    </main>
  );
}

function DiffList({ title, items, lang }: { title: string; items: CheckedResource[]; lang: Lang }) {
  return (
    <div>
      <h3>{title} ({items.length})</h3>
      {items.length === 0 ? (
        <p className="muted">—</p>
      ) : (
        <ul className="resources">
          {items.map((r) => (
            <li key={`${r.type}:${r.name}`}>
              <span className="rname">{r.name}</span>
              <span className="rtype">{r.type}</span>
              <span className={"status " + r.status}>
                {r.status === "verified"
                  ? t(lang, "statusVerified")
                  : r.status === "unverified"
                    ? t(lang, "statusUnverified")
                    : t(lang, "statusNotCheckable")}
              </span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

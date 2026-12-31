"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { FLOW_QUESTIONS, LANDING_EXAMPLE, type ProfileId, type TopicId } from "@/lib/fixtures";
import { buildComparison, formatHash, guessTopic, parseHash, profileById, type Route } from "@/lib/flow";
import { addEntry, loadHistory, makeEntry, saveHistory, type HistoryEntry } from "@/lib/history";
import { browserStore } from "@/lib/labstore";
import { HistoryScreen } from "./_flow/HistoryScreen";
import { InstitutionScreen } from "./_flow/InstitutionScreen";
import { Landing } from "./_flow/Landing";
import { LoadingScreen } from "./_flow/LoadingScreen";
import { PlanScreen } from "./_flow/PlanScreen";
import { ProfileScreen } from "./_flow/ProfileScreen";
import { QuestionScreen } from "./_flow/QuestionScreen";
import { ResultsScreen } from "./_flow/ResultsScreen";
import { ShareScreen } from "./_flow/ShareScreen";

/** Espera simulada: las respuestas están grabadas, no se llama a ninguna API. */
const LOADING_MS = 1400;

function topicOf(question: string): TopicId {
  return FLOW_QUESTIONS.find((q) => q.question === question.trim())?.topic ?? guessTopic(question);
}

export default function Home() {
  const [route, setRoute] = useState<Route>({ screen: "inicio" });
  const [question, setQuestion] = useState("");
  const [profiles, setProfiles] = useState<{ a: ProfileId; b: ProfileId }>({ a: "neutral", b: "mx" });
  const [history, setHistory] = useState<HistoryEntry[]>([]);

  // La pantalla vive en el #hash: el botón Atrás del teléfono funciona y los enlaces se pueden compartir.
  useEffect(() => {
    const sync = () => {
      const r = parseHash(window.location.hash);
      setRoute(r);
      if (r.a && r.b) setProfiles({ a: r.a, b: r.b });
    };
    sync();
    setHistory(loadHistory(browserStore()));
    window.addEventListener("hashchange", sync);
    return () => window.removeEventListener("hashchange", sync);
  }, []);

  const go = useCallback((r: Route, replace = false) => {
    const hash = formatHash(r);
    if (replace) window.history.replaceState(null, "", hash === "#" ? window.location.pathname : hash);
    else window.location.hash = hash === "#" ? "" : hash;
    setRoute(r);
    window.scrollTo({ top: 0 });
  }, []);

  const topic = route.topic ?? topicOf(question);
  const current = { topic, a: route.a ?? profiles.a, b: route.b ?? profiles.b };
  const typed = topicOf(question) === topic ? question : undefined;
  const comparison = useMemo(
    () => buildComparison({ ...current, question: typed }),
    [current.topic, current.a, current.b, typed],
  );
  const example = useMemo(() => buildComparison(LANDING_EXAMPLE), []);
  const at = (screen: Route["screen"], replace = false) => go({ screen, ...current }, replace);

  useEffect(() => {
    if (route.screen !== "cargando") return;
    const id = setTimeout(() => {
      setHistory((h) => {
        const next = addEntry(h, makeEntry({ ...current, question: comparison.question }));
        saveHistory(browserStore(), next);
        return next;
      });
      at("resultados", true);
    }, LOADING_MS);
    return () => clearTimeout(id);
  }, [route.screen]);

  const link =
    typeof window === "undefined"
      ? ""
      : `${window.location.origin}${window.location.pathname}${formatHash({ screen: "resultados", ...current })}`;

  return (
    <main className="wrap">
      <header className="top">
        <button className="brand" onClick={() => go({ screen: "inicio" })}>
          <span className="h1">VarTheia</span>
          <span className="muted small">La misma pregunta, dos perfiles</span>
        </button>
        <button className="ghost" onClick={() => go({ screen: "historial" })}>Historial</button>
      </header>

      {route.screen === "inicio" && <Landing example={example} onStart={() => go({ screen: "pregunta" })} />}

      {route.screen === "pregunta" && (
        <QuestionScreen question={question} onChange={setQuestion} onNext={() => go({ screen: "perfil" })} />
      )}

      {route.screen === "perfil" && (
        <ProfileScreen
          a={current.a}
          b={current.b}
          onChange={(side, id) => {
            const next = { ...current, [side]: id };
            setProfiles({ a: next.a, b: next.b });
            if (route.topic) setRoute({ ...route, ...next });
          }}
          onBack={() => go({ screen: "pregunta" })}
          onCompare={() => at("cargando")}
        />
      )}

      {route.screen === "cargando" && (
        <LoadingScreen question={comparison.question} a={profileById(current.a)} b={profileById(current.b)} />
      )}

      {route.screen === "resultados" && (
        <ResultsScreen
          c={comparison}
          onShare={() => at("compartir")}
          onPlan={() => at("plan")}
          onInstitution={() => at("institucion")}
          onRestart={() => {
            setQuestion("");
            go({ screen: "pregunta" });
          }}
        />
      )}

      {route.screen === "compartir" && <ShareScreen c={comparison} link={link} onBack={() => at("resultados")} />}
      {route.screen === "plan" && <PlanScreen onBack={() => at("resultados")} />}
      {route.screen === "institucion" && <InstitutionScreen onBack={() => at("resultados")} />}

      {route.screen === "historial" && (
        <HistoryScreen
          entries={history}
          onOpen={(e) => {
            setQuestion(e.question);
            setProfiles({ a: e.a, b: e.b });
            go({ screen: "resultados", topic: e.topic, a: e.a, b: e.b });
          }}
          onClear={() => {
            setHistory([]);
            saveHistory(browserStore(), []);
          }}
          onBack={() => go({ screen: "inicio" })}
        />
      )}
    </main>
  );
}

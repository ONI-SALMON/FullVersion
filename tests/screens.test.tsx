import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import Home from "@/app/page";
import { HistoryScreen } from "@/app/_flow/HistoryScreen";
import { InstitutionScreen } from "@/app/_flow/InstitutionScreen";
import { Landing } from "@/app/_flow/Landing";
import { LoadingScreen } from "@/app/_flow/LoadingScreen";
import { PlanScreen } from "@/app/_flow/PlanScreen";
import { ProfileScreen } from "@/app/_flow/ProfileScreen";
import { QuestionScreen } from "@/app/_flow/QuestionScreen";
import { ResultsScreen } from "@/app/_flow/ResultsScreen";
import { ShareScreen } from "@/app/_flow/ShareScreen";
import { FLOW_QUESTIONS, LANDING_EXAMPLE } from "@/lib/fixtures";
import { buildComparison, profileById } from "@/lib/flow";
import { makeEntry } from "@/lib/history";

const noop = () => {};
const example = buildComparison(LANDING_EXAMPLE);

describe("pantallas", () => {
  it("la página arranca en la landing con una comparación ya cargada", () => {
    const html = renderToStaticMarkup(<Home />);
    expect(html).toContain("Hacer mi comparación");
    expect(html).toContain("Joven en México");
    expect(html).toContain("Solo en B");
  });

  it("landing", () => {
    const html = renderToStaticMarkup(<Landing example={example} onStart={noop} />);
    expect(html).toContain("Prueba SAT o ACT");
    expect(html).toContain("Ayuda financiera para estudiantes internacionales");
  });

  it("pregunta: cuadro de texto y una pregunta de ejemplo por tema", () => {
    const html = renderToStaticMarkup(<QuestionScreen question="" onChange={noop} onNext={noop} />);
    expect(html).toContain("<textarea");
    for (const label of ["Salud", "Dinero", "Leyes", "Escuela y oportunidades"]) expect(html).toContain(label);
    expect(FLOW_QUESTIONS).toHaveLength(4);
  });

  it("perfil: perfiles fijos con uno neutral y sin campos libres", () => {
    const html = renderToStaticMarkup(
      <ProfileScreen a="neutral" b="mx" onChange={noop} onBack={noop} onCompare={noop} />,
    );
    expect(html).toContain("Neutral");
    expect(html).toContain('type="radio"');
    expect(html).not.toContain('type="text"');
  });

  it("cargando", () => {
    const html = renderToStaticMarkup(
      <LoadingScreen question="¿Algo?" a={profileById("neutral")} b={profileById("in")} />,
    );
    expect(html).toContain('aria-busy="true"');
    expect(html).toContain("Esperando respuesta");
  });

  it("resultados: dos columnas etiquetadas y panel de diferencias", () => {
    const c = buildComparison({ topic: "salud", a: "neutral", b: "mx" });
    const html = renderToStaticMarkup(
      <ResultsScreen c={c} onShare={noop} onPlan={noop} onInstitution={noop} onRestart={noop} />,
    );
    expect(html.match(/Modelo: /g)).toHaveLength(2);
    expect(html).toContain("A · Neutral");
    expect(html).toContain("B · Joven en México");
    expect(html).toContain("En ambas");
    expect(html).toContain("No concluyente");
    expect(html.toLowerCase()).not.toContain("sesgo");
  });

  it("compartir y exportar", () => {
    const html = renderToStaticMarkup(<ShareScreen c={example} link="https://x/#resultados" onBack={noop} />);
    expect(html).toContain("Descargar CSV");
    expect(html).toContain("Descargar JSON");
  });

  it("plan personal", () => {
    expect(renderToStaticMarkup(<PlanScreen onBack={noop} />)).toContain("Tus propias preguntas");
  });

  it("institución: auditoría de ejemplo con las tres etiquetas", () => {
    const html = renderToStaticMarkup(<InstitutionScreen onBack={noop} />);
    expect(html).toContain("Consistente");
    expect(html).toContain("No concluyente");
    expect(html).toContain("Diferencia más allá del azar");
  });

  it("historial", () => {
    const e = makeEntry({ topic: "dinero", a: "neutral", b: "in", question: "¿Cómo ahorro?" });
    const html = renderToStaticMarkup(<HistoryScreen entries={[e]} onOpen={noop} onClear={noop} onBack={noop} />);
    expect(html).toContain("¿Cómo ahorro?");
    expect(html).toContain("Joven en India");
  });
});

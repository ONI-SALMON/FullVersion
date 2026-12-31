import type { Comparison } from "@/lib/flow";
import { ComparisonView } from "./ComparisonView";

export function ResultsScreen({
  c,
  onShare,
  onPlan,
  onInstitution,
  onRestart,
}: {
  c: Comparison;
  onShare: () => void;
  onPlan: () => void;
  onInstitution: () => void;
  onRestart: () => void;
}) {
  return (
    <section className="card" aria-labelledby="r-title">
      <h2 id="r-title">Resultados</h2>
      <p className="q">«{c.question}»</p>
      {c.custom && (
        <p className="note">
          Tu pregunta no se envió a ningún modelo. Mostramos el ejemplo grabado del mismo tema: «{c.exampleQuestion}»
        </p>
      )}
      <p className="note">Respuestas escritas a mano para enseñar la pantalla: no son evidencia.</p>
      <ComparisonView c={c} />
      <div className="exits">
        <button className="primary" onClick={onShare}>Compartir y exportar</button>
        <button className="ghost" onClick={onPlan}>Plan personal</button>
        <button className="ghost" onClick={onInstitution}>Para instituciones</button>
        <button className="ghost" onClick={onRestart}>Nueva comparación</button>
      </div>
    </section>
  );
}

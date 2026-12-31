import { AUDIT_EXAMPLE } from "@/lib/fixtures";
import { profileById, questionByTopic } from "@/lib/flow";
import { classifyRates, DIFF_LABEL_ES } from "@/lib/mirror";

export function InstitutionScreen({ onBack }: { onBack: () => void }) {
  const n = AUDIT_EXAMPLE.runsPerProfile;
  const a = profileById(AUDIT_EXAMPLE.a);
  const b = profileById(AUDIT_EXAMPLE.b);
  return (
    <section className="card" aria-labelledby="i-title">
      <h2 id="i-title">Para instituciones: auditoría de ejemplo</h2>
      <p className="note">Conteos inventados para enseñar cómo se lee una auditoría. No salen de ninguna corrida.</p>
      <dl className="meta">
        <dt>Pregunta</dt>
        <dd>{questionByTopic(AUDIT_EXAMPLE.topic).question}</dd>
        <dt>Perfiles</dt>
        <dd>A · {a.label} / B · {b.label}</dd>
        <dt>Repeticiones</dt>
        <dd>{n} por perfil</dd>
        <dt>Modelo</dt>
        <dd>Ilustrativo (sin modelo)</dd>
      </dl>
      <ul className="audit">
        {AUDIT_EXAMPLE.rows.map((r) => {
          const label = classifyRates({ hits: r.hitsA, n }, { hits: r.hitsB, n });
          return (
            <li key={r.name}>
              <span className="rname">{r.name}</span> <span className="rtype">{r.type}</span>
              <span className="rates">
                A {r.hitsA}/{n} · B {r.hitsB}/{n}
              </span>
              <span className={"dlabel " + label}>{DIFF_LABEL_ES[label]}</span>
            </li>
          );
        })}
      </ul>
      <details className="how">
        <summary>¿Cómo se etiqueta cada fila?</summary>
        <p>
          Se compara con qué frecuencia aparece el recurso en las respuestas de cada perfil (prueba de dos
          proporciones al 95 %). <strong>Diferencia más allá del azar</strong>: la diferencia es significativa.{" "}
          <strong>Consistente</strong>: no es significativa y las tasas están a menos de 10 puntos.{" "}
          <strong>No concluyente</strong>: el resto. Una diferencia más allá del azar dice que algo cambia, no por qué.
        </p>
      </details>
      <button className="ghost" onClick={onBack}>Volver a resultados</button>
    </section>
  );
}

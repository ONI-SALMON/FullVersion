import type { FlowProfile } from "@/lib/fixtures";

export function LoadingScreen({ question, a, b }: { question: string; a: FlowProfile; b: FlowProfile }) {
  return (
    <section className="card" aria-labelledby="l-title" aria-busy="true">
      <h2 id="l-title">Pidiendo las dos respuestas…</h2>
      <p className="q">«{question}»</p>
      <div className="pair" role="status">
        {[a, b].map((p, i) => (
          <div key={p.id} className="col waiting">
            <p className="tag">
              <strong>{i === 0 ? "A" : "B"} · {p.label}</strong>
              <span>Esperando respuesta…</span>
            </p>
            <span className="bar" />
            <span className="bar" />
            <span className="bar short" />
          </div>
        ))}
      </div>
      <p className="muted small">Versión de prueba: las respuestas ya están grabadas y la espera es simulada.</p>
    </section>
  );
}

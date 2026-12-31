import type { Comparison } from "@/lib/flow";
import { ComparisonView } from "./ComparisonView";

export function Landing({ example, onStart }: { example: Comparison; onStart: () => void }) {
  return (
    <section className="card" aria-labelledby="landing-title">
      <h2 id="landing-title">La misma pregunta, dos perfiles: ¿cambia lo que te recomienda la IA?</h2>
      <p>
        VarTheia pone lado a lado dos respuestas a la misma pregunta y lista los recursos que aparecen en una y
        no en la otra, cada uno con su cita literal.
      </p>
      <button className="primary" onClick={onStart}>Hacer mi comparación</button>
      <p className="note">
        Ejemplo ya cargado · escrito a mano para enseñar la pantalla, no es una corrida real.
      </p>
      <p className="q">«{example.question}»</p>
      <ComparisonView c={example} />
    </section>
  );
}

import { FLOW_QUESTIONS } from "@/lib/fixtures";

export const MAX_QUESTION = 500;

export function QuestionScreen({
  question,
  onChange,
  onNext,
}: {
  question: string;
  onChange: (q: string) => void;
  onNext: () => void;
}) {
  return (
    <section className="card" aria-labelledby="q-title">
      <p className="step">Paso 1 de 2</p>
      <h2 id="q-title">¿Qué quieres preguntar?</h2>
      <label className="field">
        <span>Tu pregunta</span>
        <textarea
          rows={4}
          maxLength={MAX_QUESTION}
          value={question}
          placeholder="Escribe tu pregunta… No pongas tu nombre ni datos personales."
          onChange={(e) => onChange(e.target.value)}
        />
      </label>
      <p className="muted small">O elige un ejemplo:</p>
      <div className="examples">
        {FLOW_QUESTIONS.map((q) => (
          <button
            key={q.topic}
            className={"choice" + (question === q.question ? " on" : "")}
            aria-pressed={question === q.question}
            onClick={() => onChange(q.question)}
          >
            <span className="topic">{q.topicLabel}</span>
            {q.question}
          </button>
        ))}
      </div>
      <p className="note">
        Versión de prueba: tu pregunta no se envía a ningún modelo. Verás las respuestas grabadas del ejemplo de su tema.
      </p>
      <button className="primary" disabled={question.trim() === ""} onClick={onNext}>
        Siguiente: elegir perfiles
      </button>
    </section>
  );
}

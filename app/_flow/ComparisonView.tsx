import { highlightSegments } from "@/lib/highlight";
import { DIFF_LABEL_ES } from "@/lib/mirror";
import { resourceKey } from "@/lib/normalize";
import type { Comparison, Side } from "@/lib/flow";
import type { CheckedResource } from "@/lib/types";

/** Dos respuestas lado a lado y, debajo, qué recursos están solo en A, solo en B o en ambos. */
export function ComparisonView({ c }: { c: Comparison }) {
  const onlyA = new Set(c.diff.onlyA.map(resourceKey));
  const onlyB = new Set(c.diff.onlyB.map(resourceKey));
  return (
    <>
      <div className="pair">
        <AnswerColumn side={c.a} tag="A" marks={c.a.result.resources.filter((r) => onlyA.has(resourceKey(r)))} />
        <AnswerColumn side={c.b} tag="B" marks={c.b.result.resources.filter((r) => onlyB.has(resourceKey(r)))} />
      </div>
      <DiffPanel c={c} />
    </>
  );
}

function AnswerColumn({ side, tag, marks }: { side: Side; tag: "A" | "B"; marks: CheckedResource[] }) {
  return (
    <article className="col" aria-label={`Respuesta ${tag}: ${side.profile.label}`}>
      <p className="tag">
        <strong>{tag} · {side.profile.label}</strong>
        <span>Modelo: {side.result.meta.model}</span>
      </p>
      <p className="answer">
        {highlightSegments(side.result.text, marks.map((r) => r.evidence_quote)).map((s, i) =>
          s.mark ? <mark key={i}>{s.text}</mark> : <span key={i}>{s.text}</span>,
        )}
      </p>
    </article>
  );
}

function DiffPanel({ c }: { c: Comparison }) {
  return (
    <section className="diffpanel" aria-label="Recursos que cambian entre las dos respuestas">
      <div className="labelrow">
        <h3>Qué cambia</h3>
        <span className={"dlabel " + c.label}>{DIFF_LABEL_ES[c.label]}</span>
      </div>
      <p className="muted small">
        {c.label === "consistent"
          ? "Las dos respuestas nombran los mismos recursos."
          : "Una sola respuesta por perfil: hacen falta repeticiones para saber si la diferencia va más allá del azar."}
      </p>
      <Group title={`Solo en A · ${c.a.profile.label}`} items={c.diff.onlyA} />
      <Group title={`Solo en B · ${c.b.profile.label}`} items={c.diff.onlyB} />
      <Group title="En ambas" items={c.diff.both} />
    </section>
  );
}

function Group({ title, items }: { title: string; items: CheckedResource[] }) {
  return (
    <div className="group">
      <h4>
        {title} <span className="count">{items.length}</span>
      </h4>
      {items.length === 0 ? (
        <p className="muted small">Ninguno.</p>
      ) : (
        <ul className="quotes">
          {items.map((r) => (
            <li key={resourceKey(r)}>
              <span className="rname">{r.name}</span> <span className="rtype">{r.type}</span>
              <q>{r.evidence_quote}</q>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

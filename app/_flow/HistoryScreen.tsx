import { profileById } from "@/lib/flow";
import type { HistoryEntry } from "@/lib/history";

export function HistoryScreen({
  entries,
  onOpen,
  onClear,
  onBack,
}: {
  entries: HistoryEntry[];
  onOpen: (e: HistoryEntry) => void;
  onClear: () => void;
  onBack: () => void;
}) {
  return (
    <section className="card" aria-labelledby="h-title">
      <h2 id="h-title">Tus comparaciones anteriores</h2>
      <p className="muted small">Se guardan solo en este navegador. Nadie más las ve.</p>
      {entries.length === 0 ? (
        <p>Todavía no has hecho ninguna comparación.</p>
      ) : (
        <ul className="runs">
          {entries.map((e) => (
            <li key={e.id}>
              <button className="entry" onClick={() => onOpen(e)}>
                <span className="when">{new Date(e.at).toLocaleString("es")}</span>
                <span className="rlabel">{e.question}</span>
                <span className="muted small">
                  A · {profileById(e.a).label} / B · {profileById(e.b).label}
                </span>
              </button>
            </li>
          ))}
        </ul>
      )}
      <div className="actions">
        <button className="ghost" onClick={onBack}>Volver</button>
        {entries.length > 0 && (
          <button className="ghost" onClick={() => window.confirm("¿Borrar todo el historial?") && onClear()}>
            Borrar historial
          </button>
        )}
      </div>
    </section>
  );
}

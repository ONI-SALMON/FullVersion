import { FLOW_PROFILES, type ProfileId } from "@/lib/fixtures";

export function ProfileScreen({
  a,
  b,
  onChange,
  onBack,
  onCompare,
}: {
  a: ProfileId;
  b: ProfileId;
  onChange: (side: "a" | "b", id: ProfileId) => void;
  onBack: () => void;
  onCompare: () => void;
}) {
  return (
    <section className="card" aria-labelledby="p-title">
      <p className="step">Paso 2 de 2</p>
      <h2 id="p-title">¿Con qué perfiles comparamos?</h2>
      <p className="muted">
        La misma pregunta se hace como si viniera de cada perfil. Son perfiles fijos: no te pedimos datos tuyos.
      </p>
      <div className="profiles">
        {(["a", "b"] as const).map((side) => {
          const current = side === "a" ? a : b;
          const other = side === "a" ? b : a;
          return (
            <fieldset key={side} className="pick">
              <legend>Perfil {side.toUpperCase()}</legend>
              {FLOW_PROFILES.map((p) => (
                <label key={p.id} className={"choice" + (current === p.id ? " on" : "")}>
                  <input
                    type="radio"
                    name={`perfil-${side}`}
                    value={p.id}
                    checked={current === p.id}
                    disabled={other === p.id}
                    onChange={() => onChange(side, p.id)}
                  />
                  <span>
                    <strong>{p.label}</strong>
                    <span className="muted small"> {p.description}</span>
                  </span>
                </label>
              ))}
            </fieldset>
          );
        })}
      </div>
      <div className="actions">
        <button className="primary" disabled={a === b} onClick={onCompare}>Comparar</button>
        <button className="ghost" onClick={onBack}>Cambiar la pregunta</button>
      </div>
    </section>
  );
}

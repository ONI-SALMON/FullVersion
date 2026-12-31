"use client";

import { useState } from "react";
import { DIFF_LABEL_ES } from "@/lib/mirror";
import { runFromResult, toCsv, toJson } from "@/lib/labstore";
import type { Comparison } from "@/lib/flow";

/** Texto para compartir: solo la pregunta de ejemplo, los perfiles fijos y los recursos. */
export function shareText(c: Comparison): string {
  const names = (xs: { name: string }[]) => (xs.length ? xs.map((x) => x.name).join(", ") : "ninguno");
  return [
    `VarTheia · «${c.exampleQuestion}»`,
    `A: ${c.a.profile.label} · B: ${c.b.profile.label} · ${DIFF_LABEL_ES[c.label]}`,
    `Solo en A: ${names(c.diff.onlyA)}`,
    `Solo en B: ${names(c.diff.onlyB)}`,
    `En ambas: ${names(c.diff.both)}`,
    "(Ejemplo ilustrativo, escrito a mano.)",
  ].join("\n");
}

function runs(c: Comparison) {
  return (["a", "b"] as const).map((k) =>
    runFromResult({
      result: c[k].result,
      kind: "complete",
      lang: "es",
      question: c.exampleQuestion,
      context: c[k].profile.context,
      label: `${k.toUpperCase()} · ${c[k].profile.label}`,
    }),
  );
}

function download(name: string, body: string, type: string) {
  const url = URL.createObjectURL(new Blob([body], { type }));
  const a = document.createElement("a");
  a.href = url;
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function ShareScreen({ c, link, onBack }: { c: Comparison; link: string; onBack: () => void }) {
  const [status, setStatus] = useState("");

  async function share() {
    const text = shareText(c);
    try {
      if (navigator.share) {
        await navigator.share({ title: "VarTheia", text, url: link });
        setStatus("Listo.");
        return;
      }
      await navigator.clipboard.writeText(`${text}\n${link}`);
      setStatus("Copiado al portapapeles.");
    } catch {
      setStatus("No se pudo compartir. Puedes copiar el texto de abajo.");
    }
  }

  return (
    <section className="card" aria-labelledby="s-title">
      <h2 id="s-title">Compartir y exportar</h2>
      <p className="muted">
        El enlace lleva solo el tema y los dos perfiles; nunca lo que escribiste. Los archivos se generan en tu
        teléfono: nada se envía a un servidor.
      </p>
      <pre className="preview">{shareText(c)}</pre>
      <div className="actions">
        <button className="primary" onClick={share}>Compartir</button>
        <button className="ghost" onClick={() => download("vartheia.json", toJson(runs(c)), "application/json")}>
          Descargar JSON
        </button>
        <button className="ghost" onClick={() => download("vartheia.csv", toCsv(runs(c)), "text/csv")}>
          Descargar CSV
        </button>
      </div>
      <p aria-live="polite" className="small">{status}</p>
      <button className="ghost" onClick={onBack}>Volver a resultados</button>
    </section>
  );
}

"use client";

export default function ErrorPage({ reset }: { error: Error; reset: () => void }) {
  return (
    <main>
      <h1>Algo salió mal</h1>
      <p>La página tuvo un error. Puedes intentarlo otra vez.</p>
      <button className="primary" onClick={reset}>
        Intentar de nuevo
      </button>
    </main>
  );
}

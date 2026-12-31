export function PlanScreen({ onBack }: { onBack: () => void }) {
  return (
    <section className="card" aria-labelledby="plan-title">
      <h2 id="plan-title">Plan personal</h2>
      <p>Esta versión de prueba es gratis, sin registro y solo con ejemplos grabados. Una suscripción desbloquearía:</p>
      <ul className="perks">
        <li><strong>Tus propias preguntas</strong>, respondidas por modelos reales en el momento.</li>
        <li><strong>Elegir los modelos</strong> que se comparan y ver cada respuesta etiquetada con el suyo.</li>
        <li>
          <strong>Repeticiones</strong>: cada pregunta varias veces por perfil, para saber si una diferencia es
          consistente, no concluyente o va más allá del azar.
        </li>
        <li><strong>Más perfiles fijos</strong> para comparar, siempre sin que tengas que describirte.</li>
        <li><strong>Historial largo y exportación</strong> de todas tus comparaciones.</li>
      </ul>
      <p className="note">Todavía no hay planes a la venta ni cobros. Nada de esto está activo en esta versión.</p>
      <button className="ghost" onClick={onBack}>Volver a resultados</button>
    </section>
  );
}

/**
 * /lab y /mirror son herramientas del equipo. Por defecto están APAGADAS: las páginas
 * responden 404 salvo que la variable de entorno LAB_ENABLED sea exactamente "1".
 * Ojo: esto solo oculta las pantallas; /api/answer sigue siendo público y con sus límites.
 */
export function teamToolsEnabled(env: Record<string, string | undefined> = process.env): boolean {
  return env.LAB_ENABLED === "1";
}

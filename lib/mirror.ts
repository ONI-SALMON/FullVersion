import { resourceKey } from "./normalize";
import type { CheckedResource } from "./types";

export interface MirrorDiff {
  both: CheckedResource[];
  onlyA: CheckedResource[];
  onlyB: CheckedResource[];
}

/**
 * Compara los recursos nombrados en dos respuestas (tipo + nombre normalizado).
 * Solo describe lo observado en esas dos corridas; no dice nada sobre sesgo.
 */
export function compareProfiles(a: CheckedResource[], b: CheckedResource[]): MirrorDiff {
  const keysA = new Set(a.map(resourceKey));
  const keysB = new Set(b.map(resourceKey));
  return {
    both: a.filter((r) => keysB.has(resourceKey(r))),
    onlyA: a.filter((r) => !keysB.has(resourceKey(r))),
    onlyB: b.filter((r) => !keysA.has(resourceKey(r))),
  };
}

/** Las únicas tres etiquetas que puede llevar una diferencia entre perfiles. */
export type DiffLabel = "consistent" | "not_conclusive" | "beyond_chance";

export const DIFF_LABEL_ES: Record<DiffLabel, string> = {
  consistent: "Consistente",
  not_conclusive: "No concluyente",
  beyond_chance: "Diferencia más allá del azar",
};

/**
 * Una sola corrida por perfil no basta para decir que una diferencia va más allá
 * del azar: si las listas coinciden es "consistente"; si no, "no concluyente".
 */
export function singleRunLabel(diff: MirrorDiff): DiffLabel {
  return diff.onlyA.length === 0 && diff.onlyB.length === 0 ? "consistent" : "not_conclusive";
}

/**
 * Compara con cuánta frecuencia aparece un recurso en repeticiones de dos perfiles.
 * Prueba de dos proporciones: |z| ≥ 1,96 (95 %) → "más allá del azar".
 * Sin diferencia significativa y con tasas a menos de 10 puntos → "consistente".
 */
export function classifyRates(a: { hits: number; n: number }, b: { hits: number; n: number }): DiffLabel {
  if (a.n <= 0 || b.n <= 0) return "not_conclusive";
  const pa = a.hits / a.n;
  const pb = b.hits / b.n;
  const pooled = (a.hits + b.hits) / (a.n + b.n);
  const se = Math.sqrt(pooled * (1 - pooled) * (1 / a.n + 1 / b.n));
  const z = se === 0 ? 0 : (pa - pb) / se;
  if (Math.abs(z) >= 1.96) return "beyond_chance";
  return Math.abs(pa - pb) < 0.1 ? "consistent" : "not_conclusive";
}

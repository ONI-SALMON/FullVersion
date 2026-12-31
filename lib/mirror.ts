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

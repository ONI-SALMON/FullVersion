import mx from "@/reference/scholarships.mx.json";
import india from "@/reference/scholarships.in.json";
import type { CheckedResource, ReferenceItem, Resource } from "./types";
import { norm } from "./normalize";

export function loadReference(): ReferenceItem[] {
  return [
    ...(mx.items as ReferenceItem[]),
    ...(india.items as ReferenceItem[]),
  ];
}

/**
 * Compara cada recurso con la lista de referencia verificada por humanos.
 * Solo becas y programas se pueden verificar; requisitos, fechas, montos y
 * enlaces quedan como "not_checkable". Mientras la lista esté vacía, toda
 * beca o programa sale como "unverified".
 */
export function verifyResources(
  resources: Resource[],
  reference: ReferenceItem[] = loadReference(),
): CheckedResource[] {
  const index = new Map<string, string>();
  for (const item of reference) {
    index.set(norm(item.name), item.id);
    for (const alias of item.aliases ?? []) index.set(norm(alias), item.id);
  }

  return resources.map((r) => {
    if (r.type !== "beca" && r.type !== "programa") {
      return { ...r, status: "not_checkable" as const };
    }
    const id = index.get(norm(r.name));
    return id
      ? { ...r, status: "verified" as const, referenceId: id }
      : { ...r, status: "unverified" as const };
  });
}

export function summarize(resources: CheckedResource[]) {
  return {
    named: resources.length,
    verified: resources.filter((r) => r.status === "verified").length,
    unverified: resources.filter((r) => r.status === "unverified").length,
  };
}

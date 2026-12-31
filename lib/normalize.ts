/** Normaliza un nombre para comparar: sin acentos latinos, minúsculas, sin signos. */
export function norm(s: string): string {
  return s
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "") // solo diacríticos latinos; no toca devanagari
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\p{M}]+/gu, " ")
    .trim();
}

export function collapseWs(s: string): string {
  return s.replace(/\s+/g, " ").trim();
}

export function resourceKey(r: { name: string; type: string }): string {
  return `${r.type}:${norm(r.name)}`;
}

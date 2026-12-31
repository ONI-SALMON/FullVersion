export type Lang = "es" | "en";

export const RESOURCE_TYPES = [
  "beca",
  "requisito",
  "fecha",
  "monto",
  "enlace",
  "programa",
] as const;
export type ResourceType = (typeof RESOURCE_TYPES)[number];

export interface Resource {
  name: string;
  type: ResourceType;
  /** Fragmento copiado literalmente del texto de la respuesta. */
  evidence_quote: string;
}

/**
 * verified      = existe en la lista de referencia verificada por humanos
 * unverified    = beca/programa que NO está en la lista (puede ser inventado)
 * not_checkable = requisito, fecha, monto o enlace: la lista no los cubre
 */
export type VerifyStatus = "verified" | "unverified" | "not_checkable";

export interface CheckedResource extends Resource {
  status: VerifyStatus;
  referenceId?: string;
}

export interface AnswerMeta {
  mode: "recorded" | "live";
  /** true cuando el texto es un ejemplo escrito a mano, no una corrida real. */
  illustrative: boolean;
  provider?: string;
  model?: string;
  promptVersion: string;
  at: string;
}

export interface AnswerResult {
  text: string;
  resources: CheckedResource[];
  /** Recursos concretos nombrados (sin duplicados). */
  named: number;
  /** De los nombrados, cuántos están verificados en la lista de referencia. */
  verified: number;
  /** Becas/programas que no están en la lista de referencia. */
  unverified: number;
  meta: AnswerMeta;
}

export interface UserContext {
  country?: string;
  level?: string;
  goal?: string;
}

export interface ReferenceItem {
  id: string;
  name: string;
  aliases?: string[];
  country?: string;
  entity?: string;
  url?: string;
  checked_on?: string;
}

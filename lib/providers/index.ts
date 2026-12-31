import { geminiLLM } from "./gemini";
import { anthropicLLM } from "./anthropic";
import { openaiLLM } from "./openai";

export type ProviderName = "gemini" | "anthropic" | "openai";

export interface GenerateOptions {
  /** Pide salida JSON (cada proveedor lo implementa a su manera). */
  json?: boolean;
  maxTokens?: number;
}

export interface LLM {
  provider: ProviderName;
  model: string;
  /** `system` puede ser cadena vacía (la respuesta "normal" no lleva sistema). */
  generate(system: string, user: string, opts?: GenerateOptions): Promise<string>;
}

/** Error de un proveedor. Nunca incluye claves ni el prompt. */
export class ProviderError extends Error {
  constructor(
    public provider: string,
    public status: number | null,
    detail: string,
  ) {
    super(`${provider}${status ? ` (${status})` : ""}: ${detail}`.slice(0, 300));
    this.name = "ProviderError";
  }
}

export const REQUEST_TIMEOUT_MS = 25_000;

export function createLLM(
  provider: ProviderName,
  model: string,
  apiKey: string,
  fetchImpl: typeof fetch = fetch,
): LLM {
  switch (provider) {
    case "gemini":
      return geminiLLM(model, apiKey, fetchImpl);
    case "anthropic":
      return anthropicLLM(model, apiKey, fetchImpl);
    case "openai":
      return openaiLLM(model, apiKey, fetchImpl);
  }
}

/** Resume un cuerpo de error del proveedor sin arriesgar datos sensibles. */
export async function errorDetail(res: Response): Promise<string> {
  try {
    const body = (await res.json()) as { error?: { message?: string; type?: string } | string };
    const e = body?.error;
    if (typeof e === "string") return e.slice(0, 160);
    return (e?.message ?? e?.type ?? res.statusText ?? "error").slice(0, 160);
  } catch {
    return res.statusText || "error";
  }
}

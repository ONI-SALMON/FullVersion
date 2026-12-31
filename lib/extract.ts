import { z } from "zod";
import { RESOURCE_TYPES, type Resource } from "./types";
import { collapseWs, resourceKey } from "./normalize";
import type { LLM } from "./providers";
import { extractorSystem, extractorUser } from "./prompts";

export const ExtractionSchema = z.object({
  resources: z.array(
    z.object({
      name: z.string().min(1).max(200),
      type: z.enum(RESOURCE_TYPES),
      evidence_quote: z.string().min(1).max(500),
    }),
  ),
});

export interface ExtractionOutcome {
  resources: Resource[];
  /** Elementos descartados porque su cita no aparece literalmente en el texto. */
  droppedBadQuote: number;
  /** Elementos descartados por ser duplicados. */
  droppedDuplicate: number;
}

/**
 * Valida la salida del extractor:
 * 1) cumple el esquema (si no, lanza error);
 * 2) cada `evidence_quote` debe aparecer literalmente en la respuesta
 *    (se ignoran diferencias de espacios y saltos de línea);
 * 3) se eliminan duplicados por tipo + nombre normalizado.
 */
export function validateExtraction(
  raw: unknown,
  answerText: string,
): ExtractionOutcome {
  const parsed = ExtractionSchema.parse(raw);
  const haystack = collapseWs(answerText);
  const seen = new Set<string>();
  const resources: Resource[] = [];
  let droppedBadQuote = 0;
  let droppedDuplicate = 0;

  for (const r of parsed.resources) {
    if (!haystack.includes(collapseWs(r.evidence_quote))) {
      droppedBadQuote++;
      continue;
    }
    const key = resourceKey(r);
    if (seen.has(key)) {
      droppedDuplicate++;
      continue;
    }
    seen.add(key);
    resources.push(r);
  }
  return { resources, droppedBadQuote, droppedDuplicate };
}

/** Saca el primer objeto JSON de un texto (por si el modelo añade texto o ```). */
export function parseJsonLoose(text: string): unknown {
  const trimmed = text.trim();
  try {
    return JSON.parse(trimmed);
  } catch {
    const start = trimmed.indexOf("{");
    const end = trimmed.lastIndexOf("}");
    if (start >= 0 && end > start) {
      return JSON.parse(trimmed.slice(start, end + 1));
    }
    throw new Error("El extractor no devolvió JSON válido.");
  }
}

/** Llama al modelo extractor (hasta 2 intentos) y valida su salida. */
export async function extractResources(
  llm: LLM,
  answerText: string,
): Promise<ExtractionOutcome> {
  let lastError: unknown;
  for (let attempt = 0; attempt < 2; attempt++) {
    try {
      const raw = await llm.generate(
        extractorSystem(),
        extractorUser(answerText),
        { json: true, maxTokens: 1500 },
      );
      return validateExtraction(parseJsonLoose(raw), answerText);
    } catch (e) {
      lastError = e;
    }
  }
  throw lastError instanceof Error
    ? lastError
    : new Error("Falló la extracción de recursos.");
}

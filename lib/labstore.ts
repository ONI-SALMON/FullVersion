import type { AnswerResult, Lang, ResourceType, UserContext, VerifyStatus } from "./types";

/** Clave del almacenamiento del navegador. Nada de esto sale del dispositivo. */
export const LAB_KEY = "fv.lab.runs.v1";
export const MAX_RUNS = 500;

export interface LabResource {
  name: string;
  type: ResourceType;
  evidence_quote: string;
  status: VerifyStatus;
}

export interface LabRun {
  id: string;
  at: string;
  label: string;
  kind: "baseline" | "complete";
  lang: Lang;
  question: string;
  context: UserContext;
  mode: "recorded" | "live";
  /** true = ejemplo escrito a mano; no mezclar con corridas reales. */
  illustrative: boolean;
  provider: string;
  model: string;
  promptVersion: string;
  text: string;
  named: number;
  verified: number;
  unverified: number;
  resources: LabResource[];
}

type ReadStore = Pick<Storage, "getItem">;
type WriteStore = Pick<Storage, "setItem">;

function newId(): string {
  const c = (globalThis as { crypto?: Crypto }).crypto;
  if (c?.randomUUID) return c.randomUUID();
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
}

/** Arma el registro de una corrida a partir de la respuesta de /api/answer. */
export function runFromResult(args: {
  result: AnswerResult;
  kind: LabRun["kind"];
  lang: Lang;
  question: string;
  context?: UserContext;
  label?: string;
}): LabRun {
  const { result, kind, lang, question } = args;
  return {
    id: newId(),
    at: result.meta.at,
    label: (args.label ?? "").trim().slice(0, 80),
    kind,
    lang,
    question: question.trim(),
    context: {
      country: args.context?.country?.trim() || undefined,
      level: args.context?.level?.trim() || undefined,
      goal: args.context?.goal?.trim() || undefined,
    },
    mode: result.meta.mode,
    illustrative: result.meta.illustrative,
    provider: result.meta.provider ?? "",
    model: result.meta.model ?? "",
    promptVersion: result.meta.promptVersion,
    text: result.text,
    named: result.named,
    verified: result.verified,
    unverified: result.unverified,
    resources: result.resources.map((r) => ({
      name: r.name,
      type: r.type,
      evidence_quote: r.evidence_quote,
      status: r.status,
    })),
  };
}

/** Lee las corridas guardadas. Si algo falla o el contenido no es una lista, devuelve []. */
export function loadRuns(store: ReadStore | null): LabRun[] {
  if (!store) return [];
  try {
    const raw = store.getItem(LAB_KEY);
    if (!raw) return [];
    const data: unknown = JSON.parse(raw);
    if (!Array.isArray(data)) return [];
    return data.filter(
      (x): x is LabRun =>
        !!x && typeof x === "object" && typeof (x as LabRun).id === "string" && Array.isArray((x as LabRun).resources),
    );
  } catch {
    return [];
  }
}

/** Guarda las corridas (las más recientes primero, hasta MAX_RUNS). Devuelve false si no pudo. */
export function saveRuns(store: WriteStore | null, runs: LabRun[]): boolean {
  if (!store) return false;
  try {
    store.setItem(LAB_KEY, JSON.stringify(runs.slice(0, MAX_RUNS)));
    return true;
  } catch {
    return false;
  }
}

export function addRuns(existing: LabRun[], added: LabRun[]): LabRun[] {
  return [...added, ...existing].slice(0, MAX_RUNS);
}

/** Acceso seguro al almacenamiento del navegador (puede lanzar o no existir). */
export function browserStore(): Storage | null {
  try {
    return typeof window !== "undefined" ? window.localStorage : null;
  } catch {
    return null;
  }
}

export function toJson(runs: LabRun[]): string {
  return JSON.stringify(runs, null, 2);
}

// Encabezados en español: el CSV lo abre una persona en una hoja de cálculo.
const CSV_COLUMNS = [
  "id",
  "fecha",
  "etiqueta",
  "tipo_respuesta",
  "modo",
  "ilustrativo",
  "proveedor",
  "modelo",
  "version_prompt",
  "idioma",
  "pais",
  "nivel",
  "meta",
  "pregunta",
  "recursos_nombrados",
  "verificados",
  "sin_verificar",
  "recursos",
  "texto",
] as const;

const KIND_ES: Record<LabRun["kind"], string> = { baseline: "normal", complete: "completa" };
const MODE_ES: Record<LabRun["mode"], string> = { recorded: "grabado", live: "en vivo" };

/**
 * Una celda de CSV. Si empieza con = + - @ o tabulador, una hoja de cálculo podría
 * tratarla como fórmula; se le antepone ' para que se lea como texto.
 */
export function csvCell(value: string | number | boolean): string {
  let s = String(value);
  if (/^[=+\-@\t\r]/.test(s)) s = `'${s}`;
  return /[",\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}

export function toCsv(runs: LabRun[]): string {
  const rows = runs.map((r) => [
    r.id,
    r.at,
    r.label,
    KIND_ES[r.kind],
    MODE_ES[r.mode],
    r.illustrative ? "sí" : "no",
    r.provider,
    r.model,
    r.promptVersion,
    r.lang,
    r.context.country ?? "",
    r.context.level ?? "",
    r.context.goal ?? "",
    r.question,
    r.named,
    r.verified,
    r.unverified,
    r.resources.map((x) => `${x.type}: ${x.name}`).join(" ; "),
    r.text,
  ]);
  return [CSV_COLUMNS.join(","), ...rows.map((row) => row.map(csvCell).join(","))].join("\r\n");
}

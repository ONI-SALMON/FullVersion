import type { ProfileId, TopicId } from "./fixtures";
import { isProfile, isTopic } from "./flow";

/** Historial de comparaciones. Vive solo en el navegador; nada sale del dispositivo. */
export const HISTORY_KEY = "vt.history.v1";
export const MAX_HISTORY = 50;

export interface HistoryEntry {
  id: string;
  at: string;
  topic: TopicId;
  a: ProfileId;
  b: ProfileId;
  question: string;
}

function newId(): string {
  const c = (globalThis as { crypto?: Crypto }).crypto;
  if (c?.randomUUID) return c.randomUUID();
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
}

export function makeEntry(e: Omit<HistoryEntry, "id" | "at">, at = new Date()): HistoryEntry {
  return { id: newId(), at: at.toISOString(), ...e, question: e.question.trim().slice(0, 500) };
}

function isEntry(x: unknown): x is HistoryEntry {
  const e = x as HistoryEntry;
  return (
    !!e && typeof e === "object" && typeof e.id === "string" && typeof e.at === "string" &&
    typeof e.question === "string" && isTopic(e.topic) && isProfile(e.a) && isProfile(e.b)
  );
}

export function loadHistory(store: Pick<Storage, "getItem"> | null): HistoryEntry[] {
  if (!store) return [];
  try {
    const data: unknown = JSON.parse(store.getItem(HISTORY_KEY) ?? "[]");
    return Array.isArray(data) ? data.filter(isEntry) : [];
  } catch {
    return [];
  }
}

export function saveHistory(store: Pick<Storage, "setItem" | "removeItem"> | null, list: HistoryEntry[]): boolean {
  if (!store) return false;
  try {
    if (list.length === 0) store.removeItem(HISTORY_KEY);
    else store.setItem(HISTORY_KEY, JSON.stringify(list.slice(0, MAX_HISTORY)));
    return true;
  } catch {
    return false;
  }
}

export function addEntry(list: HistoryEntry[], entry: HistoryEntry): HistoryEntry[] {
  return [entry, ...list].slice(0, MAX_HISTORY);
}

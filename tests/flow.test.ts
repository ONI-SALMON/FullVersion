import { describe, expect, it } from "vitest";
import { FLOW_ANSWERS } from "@/lib/fixtures";
import { buildComparison, formatHash, guessTopic, parseHash } from "@/lib/flow";
import { addEntry, HISTORY_KEY, loadHistory, makeEntry, saveHistory } from "@/lib/history";
import { classifyRates } from "@/lib/mirror";

describe("fixtures del flujo", () => {
  it("cada cita aparece literalmente en su respuesta", () => {
    for (const [topic, byProfile] of Object.entries(FLOW_ANSWERS)) {
      for (const [profile, answer] of Object.entries(byProfile)) {
        for (const r of answer.resources) {
          expect(answer.text, `${topic}/${profile}: ${r.name}`).toContain(r.evidence_quote);
        }
      }
    }
  });
});

describe("comparación", () => {
  it("una pregunta propia usa el ejemplo de su tema y lo dice", () => {
    expect(guessTopic("¿Necesito un abogado?")).toBe("leyes");
    const c = buildComparison({ topic: "dinero", a: "neutral", b: "mx", question: "¿Cómo ahorro?" });
    expect(c.custom).toBe(true);
    expect(c.diff.both.map((r) => r.name)).toContain("Cuenta de ahorro");
  });

  it("perfiles iguales dan listas iguales y la etiqueta consistente", () => {
    const c = buildComparison({ topic: "salud", a: "mx", b: "mx" });
    expect(c.label).toBe("consistent");
  });

  it("el enlace lleva tema y perfiles, y rechaza valores desconocidos", () => {
    const r = { screen: "resultados" as const, topic: "leyes" as const, a: "neutral" as const, b: "in" as const };
    expect(parseHash(formatHash(r))).toEqual(r);
    expect(parseHash("#resultados/<script>/x/y")).toEqual({ screen: "resultados" });
    expect(parseHash("#nada")).toEqual({ screen: "inicio" });
  });

  it("classifyRates usa solo las tres etiquetas permitidas", () => {
    expect(classifyRates({ hits: 39, n: 40 }, { hits: 38, n: 40 })).toBe("consistent");
    expect(classifyRates({ hits: 17, n: 40 }, { hits: 22, n: 40 })).toBe("not_conclusive");
    expect(classifyRates({ hits: 31, n: 40 }, { hits: 12, n: 40 })).toBe("beyond_chance");
  });
});

describe("historial", () => {
  it("guarda, lee y descarta lo que no es válido", () => {
    const data = new Map<string, string>();
    const store = {
      getItem: (k: string) => data.get(k) ?? null,
      setItem: (k: string, v: string) => void data.set(k, v),
      removeItem: (k: string) => void data.delete(k),
    };
    const e = makeEntry({ topic: "salud", a: "neutral", b: "in", question: "¿Dónde me atienden?" });
    expect(saveHistory(store, addEntry([], e))).toBe(true);
    expect(loadHistory(store)).toEqual([e]);
    data.set(HISTORY_KEY, JSON.stringify([{ id: "x" }, e]));
    expect(loadHistory(store)).toEqual([e]);
    data.set(HISTORY_KEY, "{roto");
    expect(loadHistory(store)).toEqual([]);
  });
});

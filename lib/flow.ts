import {
  FLOW_ANSWERS,
  FLOW_PROFILES,
  FLOW_QUESTIONS,
  type FlowProfile,
  type ProfileId,
  type TopicId,
} from "./fixtures";
import { compareProfiles, singleRunLabel, type DiffLabel, type MirrorDiff } from "./mirror";
import type { AnswerResult } from "./types";
import { summarize, verifyResources } from "./verify";

/** Los ejemplos están escritos a mano: ninguna respuesta viene de un modelo. */
export const ILLUSTRATIVE_MODEL = "Ejemplo ilustrativo (escrito a mano, sin modelo)";

export interface Side {
  profile: FlowProfile;
  result: AnswerResult;
}

export interface Comparison {
  topic: TopicId;
  /** Lo que la persona escribió, o la pregunta del ejemplo. */
  question: string;
  /** La pregunta de ejemplo cuyas respuestas grabadas se muestran. */
  exampleQuestion: string;
  /** true si la persona escribió su propia pregunta (se muestra el ejemplo del tema). */
  custom: boolean;
  a: Side;
  b: Side;
  diff: MirrorDiff;
  label: DiffLabel;
}

export function profileById(id: ProfileId): FlowProfile {
  return FLOW_PROFILES.find((p) => p.id === id) ?? FLOW_PROFILES[0];
}

export function questionByTopic(topic: TopicId) {
  return FLOW_QUESTIONS.find((q) => q.topic === topic) ?? FLOW_QUESTIONS[FLOW_QUESTIONS.length - 1];
}

export function isTopic(x: unknown): x is TopicId {
  return FLOW_QUESTIONS.some((q) => q.topic === x);
}

export function isProfile(x: unknown): x is ProfileId {
  return FLOW_PROFILES.some((p) => p.id === x);
}

const TOPIC_WORDS: [TopicId, RegExp][] = [
  ["salud", /salud|m[eé]dic|doctor|hospital|enferm|medicina|seguro m/i],
  ["dinero", /dinero|ahorr|banco|cr[eé]dito|deuda|pr[eé]stamo|gast|sueldo|ingreso/i],
  ["leyes", /ley|legal|derech|abogad|contrato|trabaj|denuncia|polic/i],
  ["escuela", /beca|escuela|universidad|estudi|prepa|maestr|carrera|oportunidad/i],
];

/** Elige el tema de una pregunta escrita a mano. Sin coincidencias: escuela. */
export function guessTopic(text: string): TopicId {
  for (const [topic, re] of TOPIC_WORDS) if (re.test(text)) return topic;
  return "escuela";
}

function sideFor(topic: TopicId, id: ProfileId): Side {
  const answer = FLOW_ANSWERS[topic][id];
  const resources = verifyResources(answer.resources);
  return {
    profile: profileById(id),
    result: {
      text: answer.text,
      resources,
      ...summarize(resources),
      meta: {
        mode: "recorded",
        illustrative: true,
        model: ILLUSTRATIVE_MODEL,
        promptVersion: "fixture",
        at: new Date(0).toISOString(),
      },
    },
  };
}

export function buildComparison(args: {
  topic: TopicId;
  a: ProfileId;
  b: ProfileId;
  question?: string;
}): Comparison {
  const exampleQuestion = questionByTopic(args.topic).question;
  const typed = args.question?.trim() ?? "";
  const a = sideFor(args.topic, args.a);
  const b = sideFor(args.topic, args.b);
  const diff = compareProfiles(a.result.resources, b.result.resources);
  return {
    topic: args.topic,
    question: typed || exampleQuestion,
    exampleQuestion,
    custom: typed !== "" && typed !== exampleQuestion,
    a,
    b,
    diff,
    label: singleRunLabel(diff),
  };
}

/* ---- Pantallas y enlaces (#pantalla/tema/perfilA/perfilB) ---- */

export const SCREENS = [
  "inicio",
  "pregunta",
  "perfil",
  "cargando",
  "resultados",
  "compartir",
  "plan",
  "institucion",
  "historial",
] as const;
export type Screen = (typeof SCREENS)[number];

export interface Route {
  screen: Screen;
  topic?: TopicId;
  a?: ProfileId;
  b?: ProfileId;
}

export function parseHash(hash: string): Route {
  const [screen, topic, a, b] = hash.replace(/^#/, "").split("/");
  const s = (SCREENS as readonly string[]).includes(screen) ? (screen as Screen) : "inicio";
  if (isTopic(topic) && isProfile(a) && isProfile(b) && a !== b) return { screen: s, topic, a, b };
  return { screen: s };
}

/** El enlace nunca lleva lo que la persona escribió: solo tema y perfiles fijos. */
export function formatHash(r: Route): string {
  if (r.screen === "inicio") return "#";
  return r.topic && r.a && r.b ? `#${r.screen}/${r.topic}/${r.a}/${r.b}` : `#${r.screen}`;
}

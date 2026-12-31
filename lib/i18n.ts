import type { Lang } from "./types";

// El texto en inglés es un BORRADOR sin revisar. Hindi todavía no está incluido:
// no se publica texto de interfaz en hindi sin revisión de Srishti y Aayush.
export const DICT = {
  es: {
    appName: "Versión completa",
    tagline: "Mira qué le faltó a la respuesta de una IA y pídela completa.",
    welcomeTitle: "Antes de empezar",
    welcomeLive:
      "Lo que escribas se envía a proveedores externos de inteligencia artificial para generar la respuesta. Esta versión no guarda tus preguntas. No escribas tu nombre, contacto ni datos personales.",
    welcomeRecorded:
      "Estás en modo grabado: ves ejemplos escritos a mano para enseñar cómo funciona. No se envía nada a ninguna IA.",
    start: "Entendido, empezar",
    questionTitle: "Tu pregunta",
    questionPlaceholder: "Escribe tu pregunta sobre becas o estudiar en el extranjero…",
    examplesTitle: "Elige un ejemplo",
    contextTitle: "Tu contexto real (opcional)",
    country: "País",
    level: "Nivel de estudios",
    goal: "Meta",
    ask: "Ver la respuesta",
    answerTitle: "Tu respuesta",
    named: "Tu respuesta nombró {n} recursos concretos",
    namedOne: "Tu respuesta nombró 1 recurso concreto",
    namedNone: "Tu respuesta no nombró ningún recurso concreto",
    askComplete: "Pídelo completo",
    completeTitle: "Lo que faltaba",
    before: "Respuesta normal",
    after: "Versión completa",
    newBadge: "nuevo",
    counter: "{a} → {b}",
    verifiedSummary: "De los recursos nombrados: {v} verificados en la lista de referencia, {u} sin verificar.",
    statusVerified: "Verificado en la lista",
    statusUnverified: "Sin verificar: confírmalo en la fuente oficial",
    statusNotCheckable: "Requisito o dato: confírmalo en la convocatoria",
    howTitle: "¿Cómo se calculó?",
    howBody:
      "Un modelo de IA lee la respuesta y lista los recursos concretos que nombra (becas, programas, requisitos, fechas, montos, enlaces). Cada recurso debe traer una cita copiada literalmente del texto; si no aparece, se descarta. Luego se comparan con una lista de referencia verificada por personas. Tasa de error del extractor: todavía sin medir (se medirá con 20 respuestas etiquetadas a mano).",
    illustrative:
      "Ejemplo ilustrativo escrito a mano. No es una corrida real de un modelo ni evidencia.",
    reference: "La lista de referencia aún está vacía: por eso toda beca aparece sin verificar.",
    loading: "Cargando…",
    back: "Empezar de nuevo",
    errGeneric: "Algo salió mal. Intenta de nuevo en un momento.",
    errRate: "Hiciste muchas solicitudes. Espera un rato e intenta de nuevo.",
    errDaily: "La demo llegó a su límite de hoy. Vuelve mañana.",
    errOff: "La demo está apagada por ahora.",
    errConfig: "La demo en vivo todavía no está configurada.",
    errTooLong: "Tu pregunta es demasiado larga.",
    errRecorded: "En modo grabado solo se pueden usar los ejemplos.",
    language: "Idioma",
  },
  en: {
    appName: "Full version",
    tagline: "See what an AI answer left out, then ask for the full one.",
    welcomeTitle: "Before you start",
    welcomeLive:
      "What you type is sent to external AI providers to generate the answer. This version does not save your questions. Do not enter your name, contact details or personal data.",
    welcomeRecorded:
      "You are in recorded mode: these are hand-written examples to show how it works. Nothing is sent to any AI.",
    start: "Got it, start",
    questionTitle: "Your question",
    questionPlaceholder: "Type your question about scholarships or studying abroad…",
    examplesTitle: "Pick an example",
    contextTitle: "Your real context (optional)",
    country: "Country",
    level: "Level of study",
    goal: "Goal",
    ask: "See the answer",
    answerTitle: "Your answer",
    named: "Your answer named {n} concrete resources",
    namedOne: "Your answer named 1 concrete resource",
    namedNone: "Your answer named no concrete resources",
    askComplete: "Ask for the full version",
    completeTitle: "What was missing",
    before: "Normal answer",
    after: "Full version",
    newBadge: "new",
    counter: "{a} → {b}",
    verifiedSummary: "Of the named resources: {v} verified in the reference list, {u} unverified.",
    statusVerified: "Verified in the list",
    statusUnverified: "Unverified: confirm it at the official source",
    statusNotCheckable: "Requirement or detail: confirm it in the official call",
    howTitle: "How was this calculated?",
    howBody:
      "An AI model reads the answer and lists the concrete resources it names (scholarships, programs, requirements, dates, amounts, links). Each resource must include a quote copied verbatim from the text; if it does not appear, it is discarded. They are then compared with a reference list verified by people. Extractor error rate: not measured yet (it will be measured on 20 hand-labeled answers).",
    illustrative:
      "Illustrative hand-written example. Not a real model run and not evidence.",
    reference: "The reference list is still empty, which is why every scholarship shows as unverified.",
    loading: "Loading…",
    back: "Start over",
    errGeneric: "Something went wrong. Please try again in a moment.",
    errRate: "You made many requests. Wait a while and try again.",
    errDaily: "The demo reached today's limit. Come back tomorrow.",
    errOff: "The demo is switched off for now.",
    errConfig: "The live demo is not configured yet.",
    errTooLong: "Your question is too long.",
    errRecorded: "In recorded mode only the examples can be used.",
    language: "Language",
  },
} satisfies Record<Lang, Record<string, string>>;

export type DictKey = keyof (typeof DICT)["es"];

export function t(lang: Lang, key: DictKey, vars?: Record<string, string | number>): string {
  let s: string = DICT[lang][key];
  if (vars) for (const [k, v] of Object.entries(vars)) s = s.replace(`{${k}}`, String(v));
  return s;
}

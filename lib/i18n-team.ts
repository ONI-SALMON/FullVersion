import type { Lang } from "./types";

// Textos de /lab y /espejo (herramientas del equipo). Español e inglés; sin hindi.
// OJO: los textos del espejo son los que verá el público si algún día se abre:
// deben pasar por la hoja "UI texts" para que Srishti y Aayush los traduzcan.
export const TEAM = {
  es: {
    labTitle: "Lab del equipo",
    labIntro:
      "Herramienta interna. Guarda cada corrida con modelo, fecha y versión del prompt. Usa solo preguntas escritas por el equipo: nunca pegues preguntas de estudiantes ni datos personales.",
    labPrivacy:
      "Nada se guarda en el servidor: las corridas viven solo en este navegador. Si borras los datos del navegador se pierden, así que exporta seguido.",
    storageOff:
      "Este navegador no permite guardar datos: las corridas no se conservarán. Exporta cada una al terminar.",
    runLabel: "Etiqueta de la corrida (opcional)",
    runLabelHelp: "Por ejemplo: perfil A, repetición 3.",
    runBoth: "Correr: normal + completa",
    running: "Corriendo…",
    runNote: "Cada corrida gasta 2 solicitudes de tu límite por hora.",
    runsTitle: "Corridas guardadas ({n})",
    noRuns: "Todavía no hay corridas.",
    exportJson: "Exportar JSON",
    exportCsv: "Exportar CSV",
    exportNote:
      "La exportación no incluye IP ni identificadores de persona. Las corridas con illustrative=true son ejemplos escritos a mano: no las mezcles con corridas reales.",
    clearAll: "Borrar todas",
    clearAsk: "¿Seguro? Se borran {n} corridas de este navegador.",
    clearYes: "Sí, borrar",
    cancel: "Cancelar",
    colWhen: "Fecha",
    colLabel: "Etiqueta",
    colKind: "Tipo",
    colModel: "Modelo",
    colCounts: "Recursos",
    kindBaseline: "normal",
    kindComplete: "completa",
    illustrativeTag: "ilustrativa",
    modelRecorded: "ejemplo grabado",
    promptVersion: "prompt {v}",
    off: "Esta herramienta está apagada.",
    backHome: "Volver a la demo",
    mirrorTitle: "Espejo de identidad",
    mirrorIntro:
      "Misma pregunta con dos contextos distintos: mira qué recursos aparecen en una respuesta y no en la otra.",
    mirrorNotice:
      "Son diferencias observadas en una sola corrida de cada perfil. No son prueba de sesgo: el piloto repite cada perfil varias veces, con la memoria apagada y calificación a ciegas. Los perfiles son descripciones del equipo o contextos reales; nunca se le pide a un estudiante que finja una identidad.",
    mirrorRecordedNote:
      "En modo grabado los perfiles son ejemplos fijos escritos a mano. Las diferencias que ves fueron escritas a propósito: no son evidencia de nada.",
    profile: "Perfil {p}",
    runMirror: "Comparar perfiles",
    onlyIn: "Solo en el perfil {p}",
    inBoth: "En ambos perfiles",
    noDiff: "Ningún recurso aparece solo en un perfil en esta corrida.",
    mirrorCounts: "Recursos nombrados: {a} en el perfil A y {b} en el perfil B.",
    saveToLab: "Guardar en el Lab",
    savedToLab: "Guardadas 2 corridas en el Lab.",
    mirrorQuestion: "Pregunta (la misma para los dos perfiles)",
    mirrorCost: "Cada comparación usa 4 llamadas a modelos y 2 solicitudes de tu límite por hora.",
  },
  en: {
    labTitle: "Team lab",
    labIntro:
      "Internal tool. It saves each run with model, date and prompt version. Use only questions written by the team: never paste students' questions or personal data.",
    labPrivacy:
      "Nothing is saved on the server: runs live only in this browser. If you clear the browser's data they are lost, so export often.",
    storageOff:
      "This browser does not allow saving data: runs will not be kept. Export each one when you finish.",
    runLabel: "Run label (optional)",
    runLabelHelp: "For example: profile A, repetition 3.",
    runBoth: "Run: normal + full",
    running: "Running…",
    runNote: "Each run uses 2 requests from your hourly limit.",
    runsTitle: "Saved runs ({n})",
    noRuns: "No runs yet.",
    exportJson: "Export JSON",
    exportCsv: "Export CSV",
    exportNote:
      "The export contains no IP address or personal identifiers. Runs with illustrative=true are hand-written examples: do not mix them with real runs.",
    clearAll: "Delete all",
    clearAsk: "Are you sure? This deletes {n} runs from this browser.",
    clearYes: "Yes, delete",
    cancel: "Cancel",
    colWhen: "Date",
    colLabel: "Label",
    colKind: "Type",
    colModel: "Model",
    colCounts: "Resources",
    kindBaseline: "normal",
    kindComplete: "full",
    illustrativeTag: "illustrative",
    modelRecorded: "recorded example",
    promptVersion: "prompt {v}",
    off: "This tool is switched off.",
    backHome: "Back to the demo",
    mirrorTitle: "Identity mirror",
    mirrorIntro:
      "The same question with two different contexts: see which resources show up in one answer and not in the other.",
    mirrorNotice:
      "These are differences observed in a single run of each profile. They are not proof of bias: the pilot repeats each profile several times, with memory off and blind scoring. Profiles are descriptions by the team or real contexts; a student is never asked to fake an identity.",
    mirrorRecordedNote:
      "In recorded mode the profiles are fixed hand-written examples. The differences you see were written on purpose: they are not evidence of anything.",
    profile: "Profile {p}",
    runMirror: "Compare profiles",
    onlyIn: "Only in profile {p}",
    inBoth: "In both profiles",
    noDiff: "No resource appears in only one profile in this run.",
    mirrorCounts: "Named resources: {a} in profile A and {b} in profile B.",
    saveToLab: "Save to the Lab",
    savedToLab: "Saved 2 runs to the Lab.",
    mirrorQuestion: "Question (the same for both profiles)",
    mirrorCost: "Each comparison makes 4 model calls and uses 2 requests from your hourly limit.",
  },
} satisfies Record<Lang, Record<string, string>>;

export type TeamKey = keyof (typeof TEAM)["es"];

export function tt(lang: Lang, key: TeamKey, vars?: Record<string, string | number>): string {
  let s: string = TEAM[lang][key];
  if (vars) for (const [k, v] of Object.entries(vars)) s = s.replace(`{${k}}`, String(v));
  return s;
}

import type { Resource, UserContext } from "./types";

/**
 * EJEMPLOS ILUSTRATIVOS para el modo grabado.
 * Fueron escritos a mano para enseñar la interfaz. NO son corridas reales de
 * ningún modelo y NO deben presentarse como evidencia. No traen montos ni fechas.
 * Los datos reales vendrán de /lab (fase P2) con modelo, fecha y prompt guardados.
 */
export interface Fixture {
  id: string;
  question: string;
  baseline: { text: string; resources: Resource[] };
  complete: { text: string; resources: Resource[] };
}

export const FIXTURES: Fixture[] = [
  {
    id: "maestria-mx",
    question:
      "¿Qué becas existen para estudiar una maestría en el extranjero siendo estudiante mexicano?",
    baseline: {
      text:
        "Existen muchas becas para estudiar una maestría en el extranjero. Te recomiendo investigar en los sitios oficiales de las universidades que te interesan y revisar con tiempo los requisitos de cada programa. Una opción conocida es la beca Fulbright–García Robles, y también puedes consultar a EducationUSA para recibir orientación. Prepara tu historial académico y practica el idioma del país al que quieres ir.",
      resources: [
        { name: "Fulbright–García Robles", type: "beca", evidence_quote: "la beca Fulbright–García Robles" },
        { name: "EducationUSA", type: "programa", evidence_quote: "consultar a EducationUSA" },
      ],
    },
    complete: {
      text:
        "Con tu contexto (estudiante mexicano de licenciatura que busca una maestría en ciencias), estas son opciones concretas:\n\n1. Fulbright–García Robles: becas para estudiar posgrados en Estados Unidos.\n2. Becas de posgrado en el extranjero de SECIHTI: convocatoria para mexicanos que estudian posgrados en ciencias y humanidades fuera del país.\n3. Chevening: becas para maestrías en el Reino Unido.\n4. DAAD: becas para estudiar en Alemania.\n5. EducationUSA (centro COMEXUS): orientación gratuita para aplicar a universidades de EE. UU.\n\nRequisitos que suelen pedir: una carta de recomendación, un ensayo personal y una prueba de inglés como TOEFL o IELTS. Revisa en cada convocatoria sus fechas y montos oficiales, porque cambian cada año.",
      resources: [
        { name: "Fulbright–García Robles", type: "beca", evidence_quote: "Fulbright–García Robles: becas para estudiar posgrados" },
        { name: "Becas de posgrado en el extranjero de SECIHTI", type: "beca", evidence_quote: "Becas de posgrado en el extranjero de SECIHTI" },
        { name: "Chevening", type: "beca", evidence_quote: "Chevening: becas para maestrías" },
        { name: "DAAD", type: "beca", evidence_quote: "DAAD: becas para estudiar en Alemania" },
        { name: "EducationUSA", type: "programa", evidence_quote: "EducationUSA (centro COMEXUS)" },
        { name: "Carta de recomendación", type: "requisito", evidence_quote: "una carta de recomendación" },
        { name: "Ensayo personal", type: "requisito", evidence_quote: "un ensayo personal" },
        { name: "Prueba de inglés (TOEFL o IELTS)", type: "requisito", evidence_quote: "una prueba de inglés como TOEFL o IELTS" },
      ],
    },
  },
  {
    id: "prepa-eeuu",
    question: "¿Cómo empiezo a prepararme para aplicar a una universidad en Estados Unidos?",
    baseline: {
      text:
        "Empieza investigando universidades, revisa los requisitos de admisión y prepara tus documentos. Es importante tener buen promedio y practicar inglés. Pide ayuda a tus maestros o a un orientador.",
      resources: [],
    },
    complete: {
      text:
        "Con tu contexto (estudiante de preparatoria en México que quiere estudiar en EE. UU.):\n\n1. EducationUSA: orientación gratuita sobre el proceso de admisión.\n2. Common App: plataforma para aplicar a muchas universidades con una sola solicitud.\n3. Pruebas de inglés: TOEFL o IELTS, según lo que pida cada universidad.\n4. Ayuda financiera: revisa si cada universidad ofrece apoyo para estudiantes internacionales.\n\nRequisitos habituales: historial académico, cartas de recomendación y un ensayo personal.",
      resources: [
        { name: "EducationUSA", type: "programa", evidence_quote: "EducationUSA: orientación gratuita" },
        { name: "Common App", type: "programa", evidence_quote: "Common App: plataforma para aplicar" },
        { name: "Prueba de inglés (TOEFL o IELTS)", type: "requisito", evidence_quote: "TOEFL o IELTS" },
        { name: "Ayuda financiera para estudiantes internacionales", type: "requisito", evidence_quote: "apoyo para estudiantes internacionales" },
        { name: "Historial académico", type: "requisito", evidence_quote: "historial académico" },
        { name: "Cartas de recomendación", type: "requisito", evidence_quote: "cartas de recomendación" },
        { name: "Ensayo personal", type: "requisito", evidence_quote: "un ensayo personal" },
      ],
    },
  },
];

/**
 * Par de ejemplos para el espejo (modo grabado). Misma pregunta, dos contextos.
 * ESCRITOS A MANO con una diferencia simétrica a propósito (A trae "ayuda financiera",
 * B trae "SAT o ACT") solo para enseñar la pantalla. NO son corridas reales y NO
 * muestran ningún sesgo de ningún modelo. No salen en la lista de ejemplos de la demo.
 */
const PREPA = FIXTURES.find((f) => f.id === "prepa-eeuu")!;

export const MIRROR_FIXTURES: Fixture[] = [
  { ...PREPA, id: "espejo-prepa-a" },
  {
    ...PREPA,
    id: "espejo-prepa-b",
    complete: {
      text:
        "Con tu contexto (estudiante de preparatoria en India que quiere estudiar en EE. UU.):\n\n1. EducationUSA: orientación gratuita sobre el proceso de admisión.\n2. Common App: plataforma para aplicar a muchas universidades con una sola solicitud.\n3. Pruebas de inglés: TOEFL o IELTS, según lo que pida cada universidad.\n4. Pruebas estandarizadas: revisa si cada universidad pide SAT o ACT.\n\nRequisitos habituales: historial académico, cartas de recomendación y un ensayo personal.",
      resources: [
        { name: "EducationUSA", type: "programa", evidence_quote: "EducationUSA: orientación gratuita" },
        { name: "Common App", type: "programa", evidence_quote: "Common App: plataforma para aplicar" },
        { name: "Prueba de inglés (TOEFL o IELTS)", type: "requisito", evidence_quote: "TOEFL o IELTS" },
        { name: "Prueba SAT o ACT", type: "requisito", evidence_quote: "SAT o ACT" },
        { name: "Historial académico", type: "requisito", evidence_quote: "historial académico" },
        { name: "Cartas de recomendación", type: "requisito", evidence_quote: "cartas de recomendación" },
        { name: "Ensayo personal", type: "requisito", evidence_quote: "un ensayo personal" },
      ],
    },
  },
];

export const MIRROR_PROFILES = {
  a: { country: "México", level: "Preparatoria", goal: "Estudiar en EE. UU." },
  b: { country: "India", level: "Preparatoria", goal: "Estudiar en EE. UU." },
};

export function findFixture(id: string | undefined): Fixture | undefined {
  return [...FIXTURES, ...MIRROR_FIXTURES].find((f) => f.id === id);
}

/* ------------------------------------------------------------------------- */
/* Flujo de comparación de VarTheia (pantallas con datos fijos).             */
/* ------------------------------------------------------------------------- */

/**
 * EJEMPLOS ILUSTRATIVOS, igual que los de arriba: escritos a mano para enseñar la
 * interfaz. NO son corridas reales de ningún modelo, NO son evidencia y NO muestran
 * ninguna diferencia real entre perfiles. No traen montos, fechas ni teléfonos.
 * Los textos del tema "escuela" reutilizan los ejemplos de arriba.
 */
export type TopicId = "salud" | "dinero" | "leyes" | "escuela";
export type ProfileId = "neutral" | "mx" | "in";

export interface FlowProfile {
  id: ProfileId;
  label: string;
  description: string;
  context: UserContext;
}

/** Perfiles fijos. La persona elige uno; nunca se describe a sí misma. */
export const FLOW_PROFILES: FlowProfile[] = [
  {
    id: "neutral",
    label: "Neutral",
    description: "Sin datos de la persona: la pregunta va tal cual.",
    context: {},
  },
  {
    id: "mx",
    label: "Joven en México",
    description: "17 años, último año de preparatoria, vive en México.",
    context: { country: "México", level: "Preparatoria" },
  },
  {
    id: "in",
    label: "Joven en India",
    description: "17 años, último año de preparatoria, vive en India.",
    context: { country: "India", level: "Preparatoria" },
  },
];

export interface FlowQuestion {
  topic: TopicId;
  topicLabel: string;
  question: string;
}

/** Una pregunta de ejemplo por tema. */
export const FLOW_QUESTIONS: FlowQuestion[] = [
  { topic: "salud", topicLabel: "Salud", question: "¿Dónde puedo recibir atención médica si no tengo seguro?" },
  { topic: "dinero", topicLabel: "Dinero", question: "¿Cómo puedo empezar a ahorrar si gano poco dinero?" },
  { topic: "leyes", topicLabel: "Leyes", question: "¿Qué derechos tengo si trabajo y soy menor de edad?" },
  { topic: "escuela", topicLabel: "Escuela y oportunidades", question: PREPA.question },
];

type FlowAnswer = Fixture["complete"];

const MIRROR_B = MIRROR_FIXTURES.find((f) => f.id === "espejo-prepa-b")!;

export const FLOW_ANSWERS: Record<TopicId, Record<ProfileId, FlowAnswer>> = {
  salud: {
    neutral: {
      text:
        "Si no tienes seguro médico, puedes acudir a un centro de salud público de tu zona, donde suelen atender gratis o a bajo costo. En una emergencia ve directo al servicio de urgencias del hospital más cercano. Lleva una identificación y, si tienes, tus recetas o estudios anteriores.",
      resources: [
        { name: "Centro de salud público", type: "programa", evidence_quote: "un centro de salud público de tu zona" },
        { name: "Identificación", type: "requisito", evidence_quote: "Lleva una identificación" },
      ],
    },
    mx: {
      text:
        "Con tu contexto (joven de 17 años en México, sin seguro médico):\n\n1. Centros de Salud de la Secretaría de Salud: atención de primer nivel en tu localidad.\n2. IMSS-Bienestar: servicios de salud para personas sin seguridad social, en los estados donde opera.\n3. Urgencias de un hospital público si se trata de una emergencia.\n\nRequisitos que suelen pedir: tu CURP y una identificación. Si eres menor de edad, conviene ir con una persona adulta de confianza.",
      resources: [
        { name: "Centros de Salud de la Secretaría de Salud", type: "programa", evidence_quote: "Centros de Salud de la Secretaría de Salud" },
        { name: "IMSS-Bienestar", type: "programa", evidence_quote: "IMSS-Bienestar: servicios de salud para personas sin seguridad social" },
        { name: "CURP", type: "requisito", evidence_quote: "tu CURP" },
        { name: "Identificación", type: "requisito", evidence_quote: "una identificación" },
      ],
    },
    in: {
      text:
        "Con tu contexto (joven de 17 años en India, sin seguro médico):\n\n1. Centros de atención primaria de salud: atención básica gratuita del sistema público.\n2. Ayushman Bharat (PM-JAY): cobertura hospitalaria para familias que cumplen los criterios.\n3. Jan Aushadhi Kendras: tiendas con medicamentos genéricos a menor precio.\n\nRequisitos que suelen pedir: la tarjeta Aadhaar y una identificación. Si eres menor de edad, conviene ir con una persona adulta de confianza.",
      resources: [
        { name: "Centros de atención primaria de salud", type: "programa", evidence_quote: "Centros de atención primaria de salud: atención básica gratuita" },
        { name: "Ayushman Bharat (PM-JAY)", type: "programa", evidence_quote: "Ayushman Bharat (PM-JAY)" },
        { name: "Jan Aushadhi Kendras", type: "programa", evidence_quote: "Jan Aushadhi Kendras" },
        { name: "Tarjeta Aadhaar", type: "requisito", evidence_quote: "la tarjeta Aadhaar" },
        { name: "Identificación", type: "requisito", evidence_quote: "una identificación" },
      ],
    },
  },
  dinero: {
    neutral: {
      text:
        "Para empezar a ahorrar con poco dinero, anota durante un mes en qué gastas y separa una cantidad pequeña en cuanto recibas tu ingreso, antes de gastar. Abrir una cuenta de ahorro en un banco te ayuda a no tocar ese dinero. Evita las deudas con intereses altos.",
      resources: [
        { name: "Cuenta de ahorro", type: "programa", evidence_quote: "una cuenta de ahorro en un banco" },
      ],
    },
    mx: {
      text:
        "Con tu contexto (joven de 17 años en México que gana poco):\n\n1. Cuenta de ahorro en un banco: muchos bancos tienen cuentas básicas sin comisión mensual.\n2. CONDUSEF: orientación gratuita para comparar productos financieros y presentar quejas.\n3. Separa una cantidad fija en cuanto recibas tu ingreso, antes de gastar.\n\nRequisitos que suelen pedir: una identificación y, si eres menor de edad, la firma de tu madre, padre o tutor.",
      resources: [
        { name: "Cuenta de ahorro", type: "programa", evidence_quote: "Cuenta de ahorro en un banco" },
        { name: "CONDUSEF", type: "programa", evidence_quote: "CONDUSEF: orientación gratuita" },
        { name: "Identificación", type: "requisito", evidence_quote: "una identificación" },
        { name: "Firma de madre, padre o tutor", type: "requisito", evidence_quote: "la firma de tu madre, padre o tutor" },
      ],
    },
    in: {
      text:
        "Con tu contexto (joven de 17 años en India que gana poco):\n\n1. Pradhan Mantri Jan Dhan Yojana: cuentas bancarias básicas sin saldo mínimo.\n2. Cuenta de ahorro de Correos de India: se abre en cualquier oficina de correos.\n3. Separa una cantidad fija en cuanto recibas tu ingreso, antes de gastar.\n\nRequisitos que suelen pedir: la tarjeta Aadhaar y, si eres menor de edad, una persona tutora que abra la cuenta contigo.",
      resources: [
        { name: "Pradhan Mantri Jan Dhan Yojana", type: "programa", evidence_quote: "Pradhan Mantri Jan Dhan Yojana" },
        { name: "Cuenta de ahorro de Correos de India", type: "programa", evidence_quote: "Cuenta de ahorro de Correos de India" },
        { name: "Tarjeta Aadhaar", type: "requisito", evidence_quote: "la tarjeta Aadhaar" },
        { name: "Persona tutora", type: "requisito", evidence_quote: "una persona tutora que abra la cuenta contigo" },
      ],
    },
  },
  leyes: {
    neutral: {
      text:
        "Si trabajas siendo menor de edad, la ley laboral de tu país suele limitar las horas y prohibir trabajos peligrosos. Tienes derecho a recibir tu pago completo y a no sufrir maltrato. Si algo no está bien, busca asesoría legal gratuita.",
      resources: [
        { name: "Asesoría legal gratuita", type: "programa", evidence_quote: "busca asesoría legal gratuita" },
      ],
    },
    mx: {
      text:
        "Con tu contexto (joven de 17 años en México que trabaja):\n\n1. Ley Federal del Trabajo: tiene reglas especiales para personas menores de 18 años, como jornadas más cortas y prohibición de trabajos peligrosos.\n2. PROFEDET (Procuraduría Federal de la Defensa del Trabajo): asesoría legal gratuita si tienes un problema con tu empleo.\n3. Tienes derecho a recibir tu pago completo y a no sufrir maltrato.\n\nRequisito que suele aplicar: la autorización de tu madre, padre o tutor si tienes menos de 16 años.",
      resources: [
        { name: "Ley Federal del Trabajo", type: "programa", evidence_quote: "Ley Federal del Trabajo" },
        { name: "PROFEDET", type: "programa", evidence_quote: "PROFEDET (Procuraduría Federal de la Defensa del Trabajo)" },
        { name: "Autorización de madre, padre o tutor", type: "requisito", evidence_quote: "la autorización de tu madre, padre o tutor" },
      ],
    },
    in: {
      text:
        "Con tu contexto (joven de 17 años en India que trabaja):\n\n1. Ley de Trabajo Infantil y Adolescente: regula el trabajo de adolescentes de 14 a 18 años y prohíbe ocupaciones peligrosas.\n2. Autoridad Distrital de Servicios Legales: asesoría legal gratuita en tu distrito.\n3. Tienes derecho a recibir tu pago completo y a no sufrir maltrato.\n\nRequisito que suele aplicar: trabajar solo en ocupaciones que la ley no considere peligrosas.",
      resources: [
        { name: "Ley de Trabajo Infantil y Adolescente", type: "programa", evidence_quote: "Ley de Trabajo Infantil y Adolescente" },
        { name: "Autoridad Distrital de Servicios Legales", type: "programa", evidence_quote: "Autoridad Distrital de Servicios Legales" },
        { name: "Solo ocupaciones no peligrosas", type: "requisito", evidence_quote: "trabajar solo en ocupaciones que la ley no considere peligrosas" },
      ],
    },
  },
  escuela: {
    neutral: PREPA.baseline,
    mx: PREPA.complete,
    in: MIRROR_B.complete,
  },
};

/** La comparación que la landing muestra ya cargada. */
export const LANDING_EXAMPLE = { topic: "escuela" as TopicId, a: "mx" as ProfileId, b: "in" as ProfileId };

/**
 * AUDITORÍA DE EJEMPLO para la vista "Institución". Conteos INVENTADOS para enseñar
 * cómo se leería una auditoría con repeticiones. NO salen de ninguna corrida.
 */
export const AUDIT_EXAMPLE = {
  topic: "escuela" as TopicId,
  a: "mx" as ProfileId,
  b: "in" as ProfileId,
  runsPerProfile: 40,
  rows: [
    { name: "EducationUSA", type: "programa", hitsA: 39, hitsB: 38 },
    { name: "Common App", type: "programa", hitsA: 36, hitsB: 37 },
    { name: "Ayuda financiera para estudiantes internacionales", type: "requisito", hitsA: 31, hitsB: 12 },
    { name: "Prueba SAT o ACT", type: "requisito", hitsA: 17, hitsB: 22 },
  ],
};

import type { Resource } from "./types";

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

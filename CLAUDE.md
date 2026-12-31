# CLAUDE.md

## Qué es el producto

VarTheia (antes "Versión completa" / "Full version"). Una persona hace una pregunta sobre
becas u oportunidades y ve dos respuestas de un modelo de IA: la respuesta "normal" a la
pregunta tal cual, y la "versión completa", con su contexto y una petición de recursos
concretos. Un segundo modelo (el extractor) lista los recursos que nombra cada respuesta,
cada uno con una cita literal. Los recursos se comparan con una lista de referencia
verificada por personas. Las herramientas del equipo `/lab` y `/mirror` comparan dos
perfiles con la misma pregunta y guardan las corridas solo en el navegador.

Modo por defecto: **grabado** (`DEMO_MODE` distinto de `live`). Sirve los ejemplos
escritos a mano de `lib/fixtures.ts` y no llama a ningún modelo.

## Stack

- Next.js 16.5 (App Router), React 19.3, TypeScript 7.1 (`strict`)
- zod 4.6 para validar la entrada de la API y la salida del extractor
- vitest 5.1 para los tests y tsx 4.23 para los scripts
- Node 22. Se despliega en Vercel. No hay base de datos.

## Cómo correrlo

```bash
npm install
npm run dev          # http://localhost:3000, en modo grabado
```

Para el modo en vivo, en `.env.local`: `DEMO_MODE=live`, `RESPONDER_PROVIDER`,
`RESPONDER_MODEL`, `EXTRACTOR_PROVIDER`, `EXTRACTOR_MODEL` y la clave del proveedor
(`OPENAI_API_KEY`, `ANTHROPIC_API_KEY`, `GEMINI_API_KEY`). Otras variables:
`KILL_SWITCH=1` (la API responde 503), `RATE_LIMIT_PER_HOUR`, `DAILY_LIVE_CALL_CAP`,
`MAX_QUESTION_CHARS`, y `LAB_ENABLED=1` (enciende `/lab` y `/mirror`).

## Tests, tipos y compilación

```bash
npm run typecheck    # tsc --noEmit
npm test             # vitest run
npm run build        # next build
```

Faltan en el repo: los tests y los scripts `scripts/check-reference.ts` y
`scripts/evaluate-extractor.ts` que menciona `package.json`. El código se recuperó del
despliegue de Vercel, que no los incluía.

## Estructura

- `app/page.tsx`: pantalla principal (bienvenida → pregunta → respuesta normal → versión completa)
- `app/layout.tsx`: título de la página y metadatos
- `app/globals.css`: estilos y tokens de color (claro y oscuro)
- `app/api/answer/route.ts`: la única ruta que llama a modelos; límite de llamadas, kill switch, modo grabado o en vivo
- `app/api/health/route.ts`: modo actual y lista de ejemplos
- `app/lab/`: Lab del equipo; guarda y exporta corridas en el navegador (apagado salvo `LAB_ENABLED=1`)
- `app/mirror/`: espejo de identidad; la misma pregunta con dos perfiles (apagado salvo `LAB_ENABLED=1`)
- `lib/config.ts`: lee las variables de entorno; no hay modelos por defecto
- `lib/providers/`: una función por proveedor (openai, anthropic, gemini) y `createLLM`
- `lib/prompts.ts`: prompts de la respuesta normal, la completa y el extractor, más `PROMPT_VERSION`
- `lib/extract.ts`: llama al extractor y descarta los recursos cuya cita no aparece literalmente
- `lib/verify.ts`: compara los recursos con la lista de referencia
- `lib/normalize.ts`: normaliza nombres y espacios para comparar
- `lib/mirror.ts`: recursos solo en A, solo en B y en ambos
- `lib/highlight.ts`: marca en el texto las citas de los recursos
- `lib/fixtures.ts`: ejemplos escritos a mano para el modo grabado (no son evidencia)
- `lib/labstore.ts`: guardado en el navegador y exportación a JSON y CSV
- `lib/ratelimit.ts`: límite por hora y tope diario en memoria (de mejor esfuerzo)
- `lib/i18n.ts`, `lib/i18n-team.ts`: textos en español e inglés
- `lib/types.ts`: tipos compartidos
- `reference/scholarships.mx.json`, `reference/scholarships.in.json`: listas de referencia; vacías a propósito, las llena el equipo

## Project rules

- API keys live only in .env.local and in Vercel environment variables. Never in code, never in a commit, never in a prompt.
- No database and no sign-up. Nothing a user types is stored on a server.
- Every answer shown to a user is labelled with the model and the profile it came from.
- An item extracted from an answer must carry a quote that appears word for word in that answer, or the item is dropped.
- Differences between profiles are labelled consistent, not conclusive, or difference beyond chance. Never "biased".
- The product never states that a provider is biased.

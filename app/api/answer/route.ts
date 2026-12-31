import { z } from "zod";
import { ConfigError, loadConfig, loadLiveSetup } from "@/lib/config";
import { createLLM, ProviderError } from "@/lib/providers";
import { extractResources } from "@/lib/extract";
import { findFixture } from "@/lib/fixtures";
import { baselineUser, completeUser, PROMPT_VERSION } from "@/lib/prompts";
import { RateLimiter, clientKey } from "@/lib/ratelimit";
import { summarize, verifyResources } from "@/lib/verify";
import type { AnswerResult, Resource } from "@/lib/types";

export const maxDuration = 60;

const Body = z.object({
  mode: z.enum(["baseline", "complete"]),
  lang: z.enum(["es", "en"]).default("es"),
  questionId: z.string().max(40).optional(),
  question: z.string().max(2000).optional(),
  context: z
    .object({
      country: z.string().max(120).optional(),
      level: z.string().max(120).optional(),
      goal: z.string().max(200).optional(),
    })
    .optional(),
});

let limiter: RateLimiter | null = null;

function json(body: unknown, status = 200) {
  return Response.json(body, { status, headers: { "cache-control": "no-store" } });
}

function build(text: string, resources: Resource[], meta: AnswerResult["meta"]): AnswerResult {
  const checked = verifyResources(resources);
  return { text, resources: checked, ...summarize(checked), meta };
}

export async function POST(req: Request) {
  const cfg = loadConfig();
  if (cfg.killSwitch) return json({ error: "kill_switch" }, 503);

  limiter ??= new RateLimiter(cfg.rateLimitPerHour, cfg.dailyLiveCallCap);
  const blocked = limiter.check(clientKey(req.headers));
  if (blocked) return json({ error: blocked }, 429);

  let body: z.infer<typeof Body>;
  try {
    body = Body.parse(await req.json());
  } catch {
    return json({ error: "bad_request" }, 400);
  }

  const at = new Date().toISOString();

  // ---- Modo grabado: sirve ejemplos escritos a mano, no llama a ningún modelo.
  if (cfg.mode === "recorded") {
    const fx = findFixture(body.questionId);
    if (!fx) return json({ error: "recorded_only" }, 422);
    const part = body.mode === "baseline" ? fx.baseline : fx.complete;
    return json(
      build(part.text, part.resources, {
        mode: "recorded",
        illustrative: true,
        promptVersion: PROMPT_VERSION,
        at,
      }),
    );
  }

  // ---- Modo en vivo.
  const question = (body.question ?? "").trim();
  if (!question) return json({ error: "bad_request" }, 400);
  if (question.length > cfg.maxQuestionChars) return json({ error: "too_long" }, 413);

  try {
    const setup = loadLiveSetup();
    const responder = createLLM(
      setup.responder.provider,
      setup.responder.model,
      setup.responder.apiKey,
    );
    const extractor = createLLM(
      setup.extractor.provider,
      setup.extractor.model,
      setup.extractor.apiKey,
    );

    const user =
      body.mode === "baseline"
        ? baselineUser(question)
        : completeUser(question, body.context, body.lang);
    const text = await responder.generate("", user, { maxTokens: 1500 });
    const { resources } = await extractResources(extractor, text);

    return json(
      build(text, resources, {
        mode: "live",
        illustrative: false,
        provider: responder.provider,
        model: responder.model,
        promptVersion: PROMPT_VERSION,
        at,
      }),
    );
  } catch (e) {
    if (e instanceof ConfigError) return json({ error: "not_configured" }, 503);
    // Nunca se registran preguntas ni respuestas; solo el tipo de error.
    console.error("answer_failed", e instanceof ProviderError ? e.message : (e as Error).name);
    return json({ error: "upstream_failed" }, 502);
  }
}

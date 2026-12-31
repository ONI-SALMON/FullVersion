import type { ProviderName } from "./providers";

export class ConfigError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "ConfigError";
  }
}

export interface Config {
  /** Por defecto "recorded": no llama a ningún modelo y no cuesta nada. */
  mode: "recorded" | "live";
  killSwitch: boolean;
  maxQuestionChars: number;
  rateLimitPerHour: number;
  dailyLiveCallCap: number;
}

export interface LiveSetup {
  responder: { provider: ProviderName; model: string; apiKey: string };
  extractor: { provider: ProviderName; model: string; apiKey: string };
}

type Env = Record<string, string | undefined>;

function int(v: string | undefined, fallback: number): number {
  const n = Number.parseInt(v ?? "", 10);
  return Number.isFinite(n) && n > 0 ? n : fallback;
}

export function loadConfig(env: Env = process.env): Config {
  return {
    // Solo "live" exacto activa las llamadas a modelos. Cualquier otro valor => grabado.
    mode: env.DEMO_MODE === "live" ? "live" : "recorded",
    killSwitch: env.KILL_SWITCH === "1",
    maxQuestionChars: int(env.MAX_QUESTION_CHARS, 600),
    rateLimitPerHour: int(env.RATE_LIMIT_PER_HOUR, 20),
    dailyLiveCallCap: int(env.DAILY_LIVE_CALL_CAP, 300),
  };
}

const PROVIDERS: ProviderName[] = ["gemini", "anthropic", "openai"];
const KEY_VARS: Record<ProviderName, string> = {
  gemini: "GEMINI_API_KEY",
  anthropic: "ANTHROPIC_API_KEY",
  openai: "OPENAI_API_KEY",
};

function role(env: Env, prefix: "RESPONDER" | "EXTRACTOR") {
  const provider = env[`${prefix}_PROVIDER`] as ProviderName | undefined;
  const model = env[`${prefix}_MODEL`];
  if (!provider || !PROVIDERS.includes(provider)) {
    throw new ConfigError(`Falta ${prefix}_PROVIDER (gemini | anthropic | openai).`);
  }
  if (!model) {
    throw new ConfigError(`Falta ${prefix}_MODEL (confirma el identificador en la documentación del proveedor).`);
  }
  const apiKey = env[KEY_VARS[provider]];
  if (!apiKey) throw new ConfigError(`Falta ${KEY_VARS[provider]}.`);
  return { provider, model, apiKey };
}

/** Solo el extractor: lo usa la medición con el Golden set, que no necesita el modelo que responde. */
export function loadExtractorSetup(env: Env = process.env) {
  return role(env, "EXTRACTOR");
}

/** Solo se llama en modo live. No hay modelos por defecto a propósito. */
export function loadLiveSetup(env: Env = process.env): LiveSetup {
  return { responder: role(env, "RESPONDER"), extractor: role(env, "EXTRACTOR") };
}

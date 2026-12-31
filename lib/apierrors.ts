import type { DictKey } from "./i18n";

/** Código de error de /api/answer -> texto de la interfaz. */
export const API_ERROR_KEYS: Record<string, DictKey> = {
  rate_limited: "errRate",
  daily_cap: "errDaily",
  kill_switch: "errOff",
  not_configured: "errConfig",
  too_long: "errTooLong",
  recorded_only: "errRecorded",
};

export class ApiFailure extends Error {
  constructor(public key: DictKey) {
    super(key);
  }
}

/** POST a /api/answer. Lanza ApiFailure con la clave de texto si algo sale mal. */
export async function postAnswer(body: unknown) {
  let res: Response;
  try {
    res = await fetch("/api/answer", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(body),
    });
  } catch {
    throw new ApiFailure("errGeneric");
  }
  let data: unknown;
  try {
    data = await res.json();
  } catch {
    throw new ApiFailure("errGeneric");
  }
  if (!res.ok) {
    const code = (data as { error?: string })?.error ?? "";
    throw new ApiFailure(API_ERROR_KEYS[code] ?? "errGeneric");
  }
  return data as import("./types").AnswerResult;
}

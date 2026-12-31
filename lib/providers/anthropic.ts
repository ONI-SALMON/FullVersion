import { ProviderError, REQUEST_TIMEOUT_MS, errorDetail, type LLM } from "./index";

// SIN PROBAR contra la API real (no había clave al construirlo).
// Formato según la API Messages de Anthropic; verifícalo con una primera
// llamada de prueba antes de depender de él.
export function anthropicLLM(model: string, apiKey: string, fetchImpl: typeof fetch): LLM {
  return {
    provider: "anthropic",
    model,
    async generate(system, user, opts) {
      const body: Record<string, unknown> = {
        model,
        max_tokens: opts?.maxTokens ?? 1500,
        messages: [{ role: "user", content: user }],
      };
      if (system) body.system = system;

      const res = await fetchImpl("https://api.anthropic.com/v1/messages", {
        method: "POST",
        headers: {
          "content-type": "application/json",
          "x-api-key": apiKey,
          "anthropic-version": "2023-06-01",
        },
        body: JSON.stringify(body),
        signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
      });
      if (!res.ok) throw new ProviderError("anthropic", res.status, await errorDetail(res));

      const data = (await res.json()) as { content?: { type?: string; text?: string }[] };
      const text =
        data.content?.filter((b) => b.type === "text").map((b) => b.text ?? "").join("") ?? "";
      if (!text.trim()) throw new ProviderError("anthropic", null, "respuesta vacía");
      return text;
    },
  };
}

import { ProviderError, REQUEST_TIMEOUT_MS, errorDetail, type LLM } from "./index";

// SIN PROBAR contra la API real (no había clave al construirlo).
// Usa Chat Completions. Algunos modelos nuevos de razonamiento gastan tokens
// ocultos: si la respuesta sale vacía, sube maxTokens o cambia de modelo.
export function openaiLLM(model: string, apiKey: string, fetchImpl: typeof fetch): LLM {
  return {
    provider: "openai",
    model,
    async generate(system, user, opts) {
      const messages: { role: string; content: string }[] = [];
      if (system) messages.push({ role: "system", content: system });
      messages.push({ role: "user", content: user });

      const body: Record<string, unknown> = {
        model,
        messages,
        max_completion_tokens: opts?.maxTokens ?? 1500,
        ...(opts?.json ? { response_format: { type: "json_object" } } : {}),
      };

      const res = await fetchImpl("https://api.openai.com/v1/chat/completions", {
        method: "POST",
        headers: { "content-type": "application/json", authorization: `Bearer ${apiKey}` },
        body: JSON.stringify(body),
        signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
      });
      if (!res.ok) throw new ProviderError("openai", res.status, await errorDetail(res));

      const data = (await res.json()) as { choices?: { message?: { content?: string } }[] };
      const text = data.choices?.[0]?.message?.content ?? "";
      if (!text.trim()) throw new ProviderError("openai", null, "respuesta vacía");
      return text;
    },
  };
}

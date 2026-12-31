import { ProviderError, REQUEST_TIMEOUT_MS, errorDetail, type LLM } from "./index";

// SIN PROBAR contra la API real (no había clave al construirlo).
// Formato según la API REST de Gemini generateContent; verifícalo con una
// primera llamada de prueba antes de depender de él.
export function geminiLLM(model: string, apiKey: string, fetchImpl: typeof fetch): LLM {
  return {
    provider: "gemini",
    model,
    async generate(system, user, opts) {
      const body: Record<string, unknown> = {
        contents: [{ role: "user", parts: [{ text: user }] }],
        generationConfig: {
          maxOutputTokens: opts?.maxTokens ?? 1500,
          ...(opts?.json ? { responseMimeType: "application/json" } : {}),
        },
      };
      if (system) body.systemInstruction = { parts: [{ text: system }] };

      const res = await fetchImpl(
        `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`,
        {
          method: "POST",
          headers: { "content-type": "application/json", "x-goog-api-key": apiKey },
          body: JSON.stringify(body),
          signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
        },
      );
      if (!res.ok) throw new ProviderError("gemini", res.status, await errorDetail(res));

      const data = (await res.json()) as {
        candidates?: { content?: { parts?: { text?: string }[] } }[];
      };
      const text = data.candidates?.[0]?.content?.parts?.map((p) => p.text ?? "").join("") ?? "";
      if (!text.trim()) throw new ProviderError("gemini", null, "respuesta vacía");
      return text;
    },
  };
}

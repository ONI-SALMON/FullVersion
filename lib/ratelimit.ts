/**
 * Límite de solicitudes en memoria. IMPORTANTE: en Vercel cada instancia
 * serverless tiene su propia memoria y se reinicia, así que esto es un freno
 * de "mejor esfuerzo", no una garantía. Para un límite real, agrega una regla
 * de Rate Limit en Vercel WAF o un almacén compartido (p. ej. Upstash Redis).
 */
export class RateLimiter {
  private hits = new Map<string, number[]>();
  private day = "";
  private dayCount = 0;

  constructor(
    private perHour: number,
    private dailyCap: number,
    private now: () => number = Date.now,
  ) {}

  /** Cuenta una solicitud de `key`. Devuelve null si pasa, o el motivo si no. */
  check(key: string): "rate_limited" | "daily_cap" | null {
    const t = this.now();

    const today = new Date(t).toISOString().slice(0, 10);
    if (today !== this.day) {
      this.day = today;
      this.dayCount = 0;
    }
    if (this.dayCount >= this.dailyCap) return "daily_cap";

    const windowStart = t - 3_600_000;
    const recent = (this.hits.get(key) ?? []).filter((x) => x > windowStart);
    if (recent.length >= this.perHour) {
      this.hits.set(key, recent);
      return "rate_limited";
    }
    recent.push(t);
    this.hits.set(key, recent);
    this.dayCount++;

    if (this.hits.size > 5000) this.prune(windowStart);
    return null;
  }

  private prune(windowStart: number) {
    for (const [k, v] of this.hits) {
      if (!v.some((x) => x > windowStart)) this.hits.delete(k);
    }
  }
}

export function clientKey(headers: Headers): string {
  const fwd = headers.get("x-forwarded-for")?.split(",")[0]?.trim();
  return fwd || headers.get("x-real-ip") || "unknown";
}

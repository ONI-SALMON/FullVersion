import { loadConfig } from "@/lib/config";
import { FIXTURES } from "@/lib/fixtures";

export function GET() {
  const cfg = loadConfig();
  return Response.json(
    {
      mode: cfg.mode,
      killSwitch: cfg.killSwitch,
      maxQuestionChars: cfg.maxQuestionChars,
      examples:
        cfg.mode === "recorded" ? FIXTURES.map((f) => ({ id: f.id, question: f.question })) : [],
    },
    { headers: { "cache-control": "no-store" } },
  );
}

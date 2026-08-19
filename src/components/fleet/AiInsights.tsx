import { useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { AlertTriangle, Loader2, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { analyzeFleet, type FleetAnalysis } from "@/lib/ai-analysis.functions";
import type { Result, Settings, Summary } from "@/lib/fleet";

const PRIORITY_ORDER: Record<string, number> = { high: 0, medium: 1, low: 2 };

const PRIORITY_STYLES: Record<string, string> = {
  high: "border-destructive/40 text-destructive",
  medium: "border-primary/40 text-primary",
  low: "border-border text-muted-foreground",
};

export function AiInsights({
  results,
  summary,
  settings,
}: {
  results: Result[];
  summary: Summary;
  settings: Settings;
}) {
  const run = useServerFn(analyzeFleet);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [analysis, setAnalysis] = useState<FleetAnalysis | null>(null);

  const onAnalyze = async () => {
    setLoading(true);
    setError(null);
    try {
      const out = await run({
        data: {
          summary,
          settings,
          fleet: results.map((r) => ({
            ...r.vehicle,
            decision: r.decision,
            reason: r.reason,
            costWithout: r.costWithout,
            costWith: r.costWith,
            savings: r.savings,
          })),
        },
      });
      setAnalysis(out);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Analysis failed. Try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="glass-panel rounded-2xl p-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="min-w-0">
          <h2 className="text-base font-semibold">AI fleet analysis</h2>
          <p className="text-xs text-muted-foreground">
            Let AI review the current fleet and generate preconditioning recommendations.
          </p>
        </div>
        <Button size="sm" onClick={onAnalyze} disabled={loading || results.length === 0}>
          {loading ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <Sparkles className="h-4 w-4" />
          )}
          {loading ? "Analyzing…" : "Analyze with AI"}
        </Button>
      </div>

      {error ? (
        <p className="mt-4 flex items-start gap-2 rounded-xl border border-destructive/40 p-3 text-sm text-destructive">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
          {error}
        </p>
      ) : null}

      {analysis ? (
        <div className="mt-5 space-y-5">
          <p className="text-sm font-medium">{analysis.headline}</p>

          <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
            {(["high", "medium", "low"] as const).map((priority) => {
              const items = analysis.recommendations.filter((r) => r.priority === priority);
              return (
                <div key={priority} className="space-y-2">
                  <h3
                    className={`text-xs font-semibold uppercase tracking-wide ${
                      priority === "high"
                        ? "text-destructive"
                        : priority === "medium"
                          ? "text-primary"
                          : "text-muted-foreground"
                    }`}
                  >
                    {priority} priority
                  </h3>
                  {items.length ? (
                    items.map((rec, i) => (
                      <div
                        key={`${rec.vehicleId}-${i}`}
                        className="rounded-xl border border-border/60 p-3"
                      >
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-mono text-xs font-semibold">{rec.vehicleId}</span>
                          <Badge variant="outline" className={PRIORITY_STYLES[rec.priority] ?? ""}>
                            {rec.priority}
                          </Badge>
                          <span className="text-xs text-muted-foreground">{rec.window}</span>
                        </div>
                        <p className="mt-1.5 text-sm">{rec.action}</p>
                        <p className="mt-0.5 text-xs text-muted-foreground">{rec.impact}</p>
                      </div>
                    ))
                  ) : (
                    <p className="text-xs italic text-muted-foreground">No {priority} priority items.</p>
                  )}
                </div>
              );
            })}
          </div>

          {analysis.settingsAdvice.length ? (
            <div>
              <h3 className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                Settings advice
              </h3>
              <ul className="mt-2 list-disc space-y-1 pl-5 text-sm">
                {analysis.settingsAdvice.map((s, i) => (
                  <li key={i}>{s}</li>
                ))}
              </ul>
            </div>
          ) : null}

          {analysis.risks.length ? (
            <div>
              <h3 className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                Risks
              </h3>
              <ul className="mt-2 list-disc space-y-1 pl-5 text-sm">
                {analysis.risks.map((s, i) => (
                  <li key={i}>{s}</li>
                ))}
              </ul>
            </div>
          ) : null}
        </div>
      ) : null}
    </section>
  );
}

import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { Database, Download, FileText, Zap } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { generateMockCsv } from "@/lib/mock-fleet";
import { toast } from "sonner";
import { StatCards } from "@/components/fleet/StatCards";
import { DataInput } from "@/components/fleet/DataInput";
import { SettingsPanel } from "@/components/fleet/SettingsPanel";
import { ResultsTable } from "@/components/fleet/ResultsTable";
import { FleetCharts } from "@/components/fleet/FleetCharts";
import { AiInsights } from "@/components/fleet/AiInsights";
import { exportCsv, exportPdf } from "@/components/fleet/exports";
import {
  DEFAULT_SETTINGS,
  optimize,
  parseFleet,
  SAMPLE_CSV,
  summarize,
  type Settings,
  type Vehicle,
} from "@/lib/fleet";

const TITLE = "EV Fleet Battery Preconditioning Optimizer";
const DESCRIPTION =
  "Decide which electric fleet vehicles need cold-weather battery preconditioning, and see the availability and cost impact before departure.";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: `${TITLE} | FleetWarm` },
      { name: "description", content: DESCRIPTION },
      { property: "og:title", content: TITLE },
      { property: "og:description", content: DESCRIPTION },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

function Index() {
  const [vehicles, setVehicles] = useState<Vehicle[]>(() => parseFleet(SAMPLE_CSV));
  const [settings, setSettings] = useState<Settings>(DEFAULT_SETTINGS);
  const [text, setText] = useState(SAMPLE_CSV);
  const [fleetSize, setFleetSize] = useState("10");
  const count = Number(fleetSize);
  const validSize = Number.isInteger(count) && count >= 1 && count <= 500;

  const results = useMemo(() => optimize(vehicles, settings), [vehicles, settings]);
  const summary = useMemo(() => summarize(results), [results]);

  return (
    <main className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 lg:py-12">
      <header className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-4 sm:flex sm:flex-wrap sm:justify-between">
        <div className="flex min-w-0 items-center gap-3">
          <span className="accent-bar grid h-11 w-11 shrink-0 place-items-center rounded-2xl text-primary-foreground">
            <Zap className="h-5 w-5" />
          </span>
          <div className="min-w-0">
            <h1 className="truncate text-xl font-bold sm:text-2xl">FleetWarm Optimizer</h1>
            <p className="truncate text-xs text-muted-foreground">
              EV fleet battery preconditioning planner
            </p>
          </div>
        </div>
        <div className="col-span-2 flex flex-wrap gap-2 sm:col-auto">
          <Button variant="outline" size="sm" onClick={() => exportCsv(results)}>
            <Download className="h-4 w-4" /> CSV
          </Button>
          <Button size="sm" onClick={() => exportPdf(results, summary, settings)}>
            <FileText className="h-4 w-4" /> PDF report
          </Button>
        </div>
      </header>

      <form
        className="mt-5 flex flex-wrap items-end gap-3"
        onSubmit={(event) => {
          event.preventDefault();
          if (!validSize) return;
          const csv = generateMockCsv(count);
          setText(csv);
          setVehicles(parseFleet(csv));
          toast.success(`Optimization run — ${count} vehicles analyzed`);
        }}
      >
        <div>
          <label htmlFor="fleet-size" className="mb-1.5 block text-sm font-medium">
            Fleet size
          </label>
          <div className="flex items-center gap-2">
            <Input
              id="fleet-size"
              type="number"
              min={1}
              max={500}
              step={1}
              required
              value={fleetSize}
              onChange={(event) => setFleetSize(event.target.value)}
              className="w-24"
              aria-describedby="fleet-size-range"
            />
            <span id="fleet-size-range" className="text-xs text-muted-foreground">vehicles (1–500)</span>
          </div>
        </div>
        <Button type="submit" variant="outline" size="sm" className="h-9" disabled={!validSize}>
          <Database className="h-4 w-4" /> Generate mock fleet
        </Button>
      </form>

      <section className="mt-6 rounded-2xl border border-border/60 bg-card/50 p-4 backdrop-blur-sm sm:p-5">
        <p className="text-sm leading-relaxed text-muted-foreground">
          <strong className="text-foreground">FleetWarm Optimizer</strong> helps fleet operators
          decide which electric vehicles need cold-weather battery preconditioning before departure.
          It models energy shortfalls, compares normal vs. preconditioned costs, and uses an
          AI-powered analysis to generate prioritized per-vehicle recommendations. Paste CSV/JSON
          fleet data, import a public Google Sheet, or generate mock data to explore the analysis
          in real time.
        </p>
      </section>

      <div className="mt-6 space-y-6">
        <StatCards summary={summary} />

        <FleetCharts results={results} summary={summary} />

        <div className="grid gap-6 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
          <DataInput onLoad={setVehicles} text={text} setText={setText} fleetSize={count} />
          <SettingsPanel settings={settings} onChange={setSettings} />
        </div>

        <AiInsights results={results} summary={summary} settings={settings} />

        <div id="optimization-results" className="scroll-mt-6">
          <ResultsTable results={results} />
        </div>

      </div>

      <footer className="mt-10 text-center text-xs text-muted-foreground">
        Estimates assume off-peak grid charging, a 10% arrival reserve and emergency DC fast
        charging when a cold pack cannot complete its route.
      </footer>
    </main>
  );
}

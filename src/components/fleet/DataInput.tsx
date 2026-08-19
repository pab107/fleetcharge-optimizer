import { useRef, useState } from "react";
import { FileUp, Play, Sparkles, Sheet, Loader2, Database } from "lucide-react";
import { useServerFn } from "@tanstack/react-start";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { parseFleet, SAMPLE_CSV, type Vehicle } from "@/lib/fleet";
import { fetchSheetCsv } from "@/lib/sheets.functions";
import { toast } from "sonner";


const MOCK_MODELS = [
  { model: "Tesla Model Y", battery: 75 },
  { model: "Ford F-150 Lightning", battery: 98 },
  { model: "Chevy Bolt EV", battery: 65 },
  { model: "Hyundai Ioniq 5", battery: 77 },
  { model: "VW ID.4", battery: 82 },
  { model: "Rivian R1T", battery: 135 },
  { model: "Nissan Leaf", battery: 40 },
  { model: "BMW i4", battery: 83 },
  { model: "Kia EV6", battery: 77 },
  { model: "Mercedes EQS", battery: 108 },
  { model: "Tesla Model 3", battery: 60 },
  { model: "Polestar 2", battery: 78 },
];

function randInt(min: number, max: number) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function formatTime(hour: number, minute: number) {
  return `${hour.toString().padStart(2, "0")}:${minute.toString().padStart(2, "0")}`;
}

const MOCK_SCENARIOS = [
  // harsh winter, low charge, long routes -> low availability
  { soc: [18, 45], temp: [-5, 20], dist: [70, 190] },
  // mixed shoulder season
  { soc: [30, 75], temp: [20, 45], dist: [40, 130] },
  // mild day, well charged, short routes -> high availability
  { soc: [65, 98], temp: [50, 80], dist: [15, 60] },
] as const;

function generateMockCsv(count = 10) {
  const header = "Vehicle ID,Model,Battery Capacity (kWh),SOC %,Departure Time,Trip Distance (miles),Ambient Temperature (°F)";
  const s = MOCK_SCENARIOS[randInt(0, MOCK_SCENARIOS.length - 1)]!;
  const rows: string[] = [];
  for (let i = 0; i < count; i++) {
    const choice = MOCK_MODELS[randInt(0, MOCK_MODELS.length - 1)]!;
    const id = `V-${1001 + i}`;
    const { model, battery } = choice;
    // a few outliers so each run still has spread within the scenario
    const outlier = Math.random() < 0.2;
    const soc = outlier ? randInt(15, 98) : randInt(s.soc[0], s.soc[1]);
    const departure = formatTime(randInt(5, 10), randInt(0, 59));
    const distance = outlier ? randInt(15, 200) : randInt(s.dist[0], s.dist[1]);
    const temp = randInt(s.temp[0], s.temp[1]) + randInt(-5, 5);
    rows.push(`${id},${model},${battery},${soc},${departure},${distance},${temp}`);
  }
  return [header, ...rows].join("\n");
}



export function DataInput({ onLoad }: { onLoad: (v: Vehicle[]) => void }) {
  const [text, setText] = useState(SAMPLE_CSV);
  const [error, setError] = useState<string | null>(null);
  const [sheetUrl, setSheetUrl] = useState("");
  const [importing, setImporting] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);
  const getCsv = useServerFn(fetchSheetCsv);

  const run = (raw: string) => {
    try {
      const vehicles = parseFleet(raw);
      if (!vehicles.length) throw new Error("No vehicle rows found.");
      setError(null);
      onLoad(vehicles);
      toast.success(`Optimization run — ${vehicles.length} vehicles analyzed`);
      if (typeof document !== "undefined") {
        document
          .getElementById("optimization-results")
          ?.scrollIntoView({ behavior: "smooth", block: "start" });
      }
    } catch (e) {
      const msg = e instanceof Error ? e.message : "Could not parse that data.";
      setError(msg);
      toast.error(msg);
    }
  };


  const importSheet = async () => {
    if (!sheetUrl.trim()) return;
    setImporting(true);
    try {
      const { csv } = await getCsv({ data: { url: sheetUrl.trim() } });
      setText(csv);
      run(csv);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Google Sheets import failed.");
    } finally {
      setImporting(false);
    }
  };


  return (
    <section className="panel p-5 sm:p-6">
      <div className="grid grid-cols-[minmax(0,1fr)_auto] items-start gap-3 sm:flex sm:items-center sm:justify-between">
        <div className="min-w-0">
          <h2 className="text-lg font-semibold">Fleet data</h2>
          <p className="mt-1 text-xs text-muted-foreground">
            Paste CSV or JSON — Vehicle ID, Model, Battery kWh, SOC %, Departure, Trip miles,
            Ambient °F.
          </p>
        </div>
        <div className="flex shrink-0 gap-2">
          <input
            ref={fileRef}
            type="file"
            accept=".csv,.json,text/csv,application/json"
            className="hidden"
            onChange={async (e) => {
              const file = e.target.files?.[0];
              if (!file) return;
              const raw = await file.text();
              setText(raw);
              run(raw);
              e.target.value = "";
            }}
          />
          <Button variant="outline" size="sm" onClick={() => fileRef.current?.click()}>
            <FileUp className="h-4 w-4" /> Upload
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => {
              setText(SAMPLE_CSV);
              run(SAMPLE_CSV);
            }}
          >
            <Sparkles className="h-4 w-4" /> Sample
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => {
              const csv = generateMockCsv();
              setText(csv);
              run(csv);
            }}
          >
            <Database className="h-4 w-4" /> Mock data
          </Button>
        </div>

      </div>

      <div className="mt-4 rounded-lg border border-border/60 bg-background/40 p-3">
        <label className="text-xs font-medium text-muted-foreground" htmlFor="sheet-url">
          Import from Google Sheets
        </label>
        <div className="mt-2 flex flex-col gap-2 sm:flex-row">
          <Input
            id="sheet-url"
            value={sheetUrl}
            placeholder="https://docs.google.com/spreadsheets/d/..."
            onChange={(e) => setSheetUrl(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && importSheet()}
            className="h-9 text-xs"
          />
          <Button
            size="sm"
            variant="outline"
            className="h-9 shrink-0"
            disabled={importing || !sheetUrl.trim()}
            onClick={importSheet}
          >
            {importing ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Sheet className="h-4 w-4" />
            )}
            Import
          </Button>
        </div>
        <p className="mt-2 text-[11px] text-muted-foreground">
          Sheet must be shared as “Anyone with the link can view”. First row = headers.
        </p>
      </div>


      <Textarea
        value={text}
        onChange={(e) => setText(e.target.value)}
        spellCheck={false}
        className="mt-4 h-48 resize-y bg-background/60 font-mono text-xs leading-relaxed"
      />

      {error && <p className="mt-2 text-xs text-destructive">{error}</p>}

      <Button className="mt-4 w-full sm:w-auto" onClick={() => run(text)}>
        <Play className="h-4 w-4" /> Run optimization
      </Button>
    </section>
  );
}

import { useRef, useState } from "react";
import { FileUp, Play, Sparkles, Sheet, Loader2, Database } from "lucide-react";
import { useServerFn } from "@tanstack/react-start";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { parseFleet, SAMPLE_CSV, type Vehicle } from "@/lib/fleet";
import { fetchSheetCsv } from "@/lib/sheets.functions";

const MOCK_CSV = `Vehicle ID,Model,Battery Capacity (kWh),SOC %,Departure Time,Trip Distance (miles),Ambient Temperature (°F)
V-1001,Tesla Model Y,75,62,07:30,45,28
V-1002,Ford F-150 Lightning,98,71,08:00,38,25
V-1003,Chevy Bolt EV,65,55,08:15,52,30
V-1004,Hyundai Ioniq 5,77,80,09:00,60,22
V-1005,VW ID.4,82,45,06:45,35,20
V-1006,Rivian R1T,135,68,07:00,90,18
V-1007,Nissan Leaf,40,38,08:30,28,32
V-1008,BMW i4,83,74,09:15,50,24
V-1009,Kia EV6,77,59,07:45,70,26
V-1010,Mercedes EQS,108,85,10:00,55,21`; 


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
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not parse that data.");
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
              setText(MOCK_CSV);
              run(MOCK_CSV);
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

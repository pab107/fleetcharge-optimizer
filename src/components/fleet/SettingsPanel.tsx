import { RotateCcw, SlidersHorizontal } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";
import { DEFAULT_SETTINGS, type Settings } from "@/lib/fleet";

type Field = {
  key: keyof Settings;
  label: string;
  min: number;
  max: number;
  step: number;
  format: (n: number) => string;
};

const FIELDS: Field[] = [
  { key: "rangeLossPct", label: "Cold range loss", min: 0, max: 50, step: 1, format: (n) => `${n}%` },
  { key: "precondMinutes", label: "Precond duration", min: 5, max: 60, step: 5, format: (n) => `${n} min` },
  { key: "offPeakRate", label: "Off-peak rate", min: 0.04, max: 0.4, step: 0.01, format: (n) => `$${n.toFixed(2)}/kWh` },
  { key: "efficiency", label: "Efficiency", min: 1, max: 6, step: 0.1, format: (n) => `${n.toFixed(1)} mi/kWh` },
];

export function SettingsPanel({
  settings,
  onChange,
}: {
  settings: Settings;
  onChange: (s: Settings) => void;
}) {
  return (
    <section className="panel p-5 sm:p-6">
      <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3">
        <div className="flex min-w-0 items-center gap-2">
          <SlidersHorizontal className="h-4 w-4 shrink-0 text-primary" />
          <h2 className="truncate text-lg font-semibold">Model settings</h2>
        </div>
        <Button
          variant="ghost"
          size="sm"
          className="shrink-0"
          onClick={() => onChange(DEFAULT_SETTINGS)}
        >
          <RotateCcw className="h-3.5 w-3.5" /> Reset
        </Button>
      </div>

      <div className="mt-5 space-y-6">
        {FIELDS.map((f) => (
          <div key={f.key}>
            <div className="flex items-baseline justify-between gap-3">
              <label className="text-sm text-muted-foreground">{f.label}</label>
              <span className="num text-sm font-semibold text-primary">
                {f.format(settings[f.key])}
              </span>
            </div>
            <Slider
              className="mt-3"
              value={[settings[f.key]]}
              min={f.min}
              max={f.max}
              step={f.step}
              onValueChange={([v]) => onChange({ ...settings, [f.key]: v ?? settings[f.key] })}
            />
            <div className="mt-1.5 flex items-center justify-between text-xs text-muted-foreground/70">
              <span>Min: {f.format(f.min)}</span>
              <span>Max: {f.format(f.max)}</span>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

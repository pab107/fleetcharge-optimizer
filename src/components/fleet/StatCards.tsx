import { BatteryCharging, CarFront, Gauge, PiggyBank } from "lucide-react";
import type { Summary } from "@/lib/fleet";

function Stat({
  label,
  value,
  sub,
  icon,
}: {
  label: string;
  value: string;
  sub: string;
  icon: React.ReactNode;
}) {
  return (
    <div className="panel relative overflow-hidden p-5">
      <div className="accent-bar absolute inset-x-0 top-0 h-0.5 opacity-80" />
      <div className="grid grid-cols-[minmax(0,1fr)_auto] items-start gap-3">
        <p className="min-w-0 text-xs font-medium uppercase tracking-[0.14em] text-muted-foreground">
          {label}
        </p>
        <span className="shrink-0 text-primary">{icon}</span>
      </div>
      <p className="num mt-3 text-3xl font-bold text-foreground sm:text-4xl">{value}</p>
      <p className="mt-1 text-xs text-muted-foreground">{sub}</p>
    </div>
  );
}

export function StatCards({ summary }: { summary: Summary }) {
  const delta = summary.availabilityWith - summary.availabilityWithout;
  return (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      <Stat
        label="Fleet size"
        value={String(summary.total)}
        sub="Vehicles in current dataset"
        icon={<CarFront className="h-5 w-5" />}
      />
      <Stat
        label="Need preconditioning"
        value={String(summary.needPrecond)}
        sub={`${summary.total ? Math.round((summary.needPrecond / summary.total) * 100) : 0}% of fleet cold-soaked`}
        icon={<BatteryCharging className="h-5 w-5" />}
      />
      <Stat
        label="Optimized Fleet availability"
        value={`${summary.availabilityWith.toFixed(0)}%`}
        sub={`${summary.availabilityWithout.toFixed(0)}% without optimization · +${delta.toFixed(0)} pts`}
        icon={<Gauge className="h-5 w-5" />}
      />
      <Stat
        label="Daily cost savings"
        value={`$${summary.totalSavings.toFixed(2)}`}
        sub={`≈ $${(summary.totalSavings * 30).toFixed(0)} per month`}
        icon={<PiggyBank className="h-5 w-5" />}
      />
    </div>
  );
}

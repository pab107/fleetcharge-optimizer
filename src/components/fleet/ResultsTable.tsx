import type { Result } from "@/lib/fleet";

export function ResultsTable({ results }: { results: Result[] }) {
  return (
    <section className="panel overflow-hidden">
      <div className="border-b border-border px-5 py-4">
        <h2 className="text-lg font-semibold">Optimization results</h2>
        <p className="mt-1 text-xs text-muted-foreground">
          Per-vehicle decision, cost comparison and daily savings.
        </p>
        <dl className="mt-3 grid gap-2 text-xs sm:grid-cols-2">
          <div className="rounded-lg bg-secondary/50 p-2.5">
            <dt className="font-semibold text-foreground">Cold pack shortfall</dt>
            <dd className="mt-0.5 text-muted-foreground">
              The energy gap (kWh) between what a cold battery can deliver and what the trip
              needs, including a 10% arrival reserve. A value greater than 0 triggers
              preconditioning.
            </dd>
          </div>
          <div className="rounded-lg bg-secondary/50 p-2.5">
            <dt className="font-semibold text-foreground">Cold soak</dt>
            <dd className="mt-0.5 text-muted-foreground">
              A battery pack left in ambient temperatures below 50°F (10°C), which reduces usable
              range and efficiency until it is warmed by preconditioning.
            </dd>
          </div>
        </dl>
      </div>

      {/* Mobile cards */}
      <div className="divide-y divide-border md:hidden">
        {results.map((r) => (
          <div key={r.vehicle.vehicleId} className="p-4">
            <div className="grid grid-cols-[minmax(0,1fr)_auto] items-start gap-3">
              <div className="min-w-0">
                <p className="num truncate font-semibold">{r.vehicle.vehicleId}</p>
                <p className="truncate text-xs text-muted-foreground">{r.vehicle.model}</p>
              </div>
              <DecisionBadge decision={r.decision} />
            </div>
            <p className="mt-2 text-xs text-muted-foreground">{r.reason}</p>
            <div className="num mt-3 grid grid-cols-3 gap-2 text-sm">
              <Cell label="Without" value={`$${r.costWithout.toFixed(2)}`} />
              <Cell label="With" value={`$${r.costWith.toFixed(2)}`} />
              <Cell label="Saved" value={`$${r.savings.toFixed(2)}`} highlight />
            </div>
          </div>
        ))}
      </div>

      {/* Desktop table */}
      <div className="hidden overflow-x-auto md:block">
        <table className="w-full text-sm">
          <thead>
            <tr className="text-left text-xs uppercase tracking-[0.12em] text-muted-foreground">
              <th className="px-5 py-3 font-medium">Vehicle</th>
              <th className="px-3 py-3 font-medium">Decision</th>
              <th className="px-3 py-3 font-medium">Reason</th>
              <th className="px-3 py-3 text-right font-medium">Without</th>
              <th className="px-3 py-3 text-right font-medium">With</th>
              <th className="px-5 py-3 text-right font-medium">Savings</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {results.map((r) => (
              <tr key={r.vehicle.vehicleId} className="transition-colors hover:bg-secondary/40">
                <td className="px-5 py-3">
                  <p className="num font-semibold">{r.vehicle.vehicleId}</p>
                  <p className="text-xs text-muted-foreground">{r.vehicle.model}</p>
                </td>
                <td className="px-3 py-3">
                  <DecisionBadge decision={r.decision} />
                </td>
                <td className="max-w-xs px-3 py-3 text-xs text-muted-foreground">{r.reason}</td>
                <td className="num px-3 py-3 text-right">${r.costWithout.toFixed(2)}</td>
                <td className="num px-3 py-3 text-right">${r.costWith.toFixed(2)}</td>
                <td className="num px-5 py-3 text-right font-semibold text-primary">
                  ${r.savings.toFixed(2)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}

function Cell({ label, value, highlight }: { label: string; value: string; highlight?: boolean }) {
  return (
    <div className="rounded-lg bg-secondary/50 px-2 py-1.5">
      <p className="text-[0.65rem] uppercase tracking-wide text-muted-foreground">{label}</p>
      <p className={highlight ? "font-semibold text-primary" : "font-medium"}>{value}</p>
    </div>
  );
}

function DecisionBadge({ decision }: { decision: Result["decision"] }) {
  const precond = decision === "PRECOND_REQUIRED";
  return (
    <span
      className={`inline-flex shrink-0 items-center rounded-full px-2.5 py-1 text-[0.65rem] font-semibold tracking-wide ${
        precond
          ? "bg-accent/15 text-accent ring-1 ring-accent/30"
          : "bg-primary/12 text-primary ring-1 ring-primary/25"
      }`}
    >
      {decision}
    </span>
  );
}

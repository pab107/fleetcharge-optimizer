import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import type { Result, Summary } from "@/lib/fleet";

const tooltipStyle = {
  background: "var(--card)",
  border: "1px solid var(--border)",
  borderRadius: "0.75rem",
  fontSize: "0.75rem",
  color: "var(--foreground)",
};

function Panel({ title, subtitle, children }: { title: string; subtitle: string; children: React.ReactNode }) {
  return (
    <section className="panel p-5">
      <h3 className="text-sm font-semibold">{title}</h3>
      <p className="mt-1 text-xs text-muted-foreground">{subtitle}</p>
      <div className="mt-4 h-56">{children}</div>
    </section>
  );
}

export function FleetCharts({ results, summary }: { results: Result[]; summary: Summary }) {
  const barData = [
    { name: "Precond required", count: summary.needPrecond },
    { name: "Normal", count: summary.total - summary.needPrecond },
  ];

  let running = 0;
  const lineData = [...results]
    .sort((a, b) => b.savings - a.savings)
    .map((r) => {
      running += r.savings;
      return { id: r.vehicle.vehicleId, cumulative: Number(running.toFixed(2)) };
    });


  return (
    <div className="grid gap-4 lg:grid-cols-3">
      <Panel title="Preconditioning split" subtitle="Vehicles flagged vs. cleared for departure">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={barData} margin={{ top: 8, right: 8, left: -20, bottom: 0 }}>
            <CartesianGrid stroke="var(--border)" vertical={false} />
            <XAxis dataKey="name" tick={{ fontSize: 11, fill: "var(--muted-foreground)" }} tickLine={false} axisLine={false} />
            <YAxis tick={{ fontSize: 11, fill: "var(--muted-foreground)" }} tickLine={false} axisLine={false} allowDecimals={false} />
            <Tooltip contentStyle={tooltipStyle} cursor={{ fill: "var(--secondary)", opacity: 0.4 }} />
            <Bar dataKey="count" radius={[6, 6, 0, 0]} maxBarSize={64}>
              {barData.map((_, i) => (
                <Cell key={i} fill={i === 0 ? "var(--chart-2)" : "var(--chart-1)"} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </Panel>

      <Panel title="Cumulative daily savings" subtitle="Ranked by contribution across the fleet">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={lineData} margin={{ top: 8, right: 12, left: -18, bottom: 0 }}>
            <CartesianGrid stroke="var(--border)" vertical={false} />
            <XAxis dataKey="id" tick={{ fontSize: 10, fill: "var(--muted-foreground)" }} tickLine={false} axisLine={false} interval="preserveStartEnd" />
            <YAxis tick={{ fontSize: 11, fill: "var(--muted-foreground)" }} tickLine={false} axisLine={false} tickFormatter={(v: number) => `$${v.toFixed(0)}`} />
            <Tooltip contentStyle={tooltipStyle} formatter={(v: number) => [`$${v.toFixed(2)}`, "Cumulative"]} />
            <Line
              type="monotone"
              dataKey="cumulative"
              stroke="var(--chart-1)"
              strokeWidth={2.5}
              dot={{ r: 2, fill: "var(--chart-1)" }}
              activeDot={{ r: 5 }}
            />
          </LineChart>
        </ResponsiveContainer>
      </Panel>

      <Panel title="Energy cost comparison" subtitle="Preconditioned vs. normal per-vehicle energy cost">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart
            data={results
              .filter((r) => r.decision === "PRECOND_REQUIRED")
              .map((r) => ({
                id: r.vehicle.vehicleId,
                normal: Number(r.costWithout.toFixed(2)),
                precond: Number(r.costWith.toFixed(2)),
              }))}
            margin={{ top: 8, right: 8, left: -12, bottom: 0 }}
          >
            <CartesianGrid stroke="var(--border)" vertical={false} />
            <XAxis dataKey="id" tick={{ fontSize: 10, fill: "var(--muted-foreground)" }} tickLine={false} axisLine={false} interval={0} />
            <YAxis tick={{ fontSize: 11, fill: "var(--muted-foreground)" }} tickLine={false} axisLine={false} tickFormatter={(v: number) => `$${v.toFixed(0)}`} />
            <Tooltip contentStyle={tooltipStyle} formatter={(v: number, n: string) => [`$${Number(v).toFixed(2)}`, n]} />
            <Bar dataKey="normal" name="Normal" fill="var(--chart-2)" radius={[4, 4, 0, 0]} maxBarSize={28} />
            <Bar dataKey="precond" name="Precond" fill="var(--chart-1)" radius={[4, 4, 0, 0]} maxBarSize={28} />
          </BarChart>
        </ResponsiveContainer>
      </Panel>
    </div>

  );
}

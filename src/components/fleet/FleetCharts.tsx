import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Line,
  LineChart,
  RadialBar,
  RadialBarChart,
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

  const gaugeData = [
    { name: "With optimization", value: summary.availabilityWith, fill: "var(--chart-1)" },
    { name: "Baseline", value: summary.availabilityWithout, fill: "var(--chart-2)" },
  ];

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

      <Panel title="Fleet availability" subtitle="Optimized vs. baseline readiness at departure">
        <div className="relative h-full">
          <ResponsiveContainer width="100%" height="100%">
            <RadialBarChart
              data={gaugeData}
              innerRadius="52%"
              outerRadius="88%"
              startAngle={210}
              endAngle={-30}
            >
              <RadialBar dataKey="value" background={{ fill: "var(--secondary)" }} cornerRadius={8} />
              <Tooltip contentStyle={tooltipStyle} formatter={(v: number) => `${v.toFixed(1)}%`} />
              <Legend verticalAlign="bottom" height={28} iconType="circle" wrapperStyle={{ fontSize: "0.75rem", color: "var(--muted-foreground)" }} />
            </RadialBarChart>
          </ResponsiveContainer>
          <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center pb-6">
            <p className="num text-2xl font-bold text-primary">
              {summary.availabilityWith.toFixed(0)}%
            </p>
            <p className="text-[0.7rem] text-muted-foreground">
              baseline {summary.availabilityWithout.toFixed(0)}%
            </p>
          </div>
        </div>
      </Panel>
    </div>
  );
}

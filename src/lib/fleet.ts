export type Vehicle = {
  vehicleId: string;
  model: string;
  batteryKwh: number;
  soc: number;
  departureTime: string;
  tripMiles: number;
  ambientF: number;
};

export type Settings = {
  rangeLossPct: number;
  precondMinutes: number;
  offPeakRate: number;
  efficiency: number;
};

export const DEFAULT_SETTINGS: Settings = {
  rangeLossPct: 20,
  precondMinutes: 20,
  offPeakRate: 0.12,
  efficiency: 3.5,
};

/** Rate paid for unplanned en-route DC fast charging. */
const FAST_CHARGE_RATE = 0.48;
/** Operational cost of a delayed / stranded vehicle, per minute. */
const DOWNTIME_COST_PER_MIN = 1.85;
/** Cabin + pack heating draw while preconditioning (kW). */
const PRECOND_KW = 6.5;
/** Below this ambient temperature the pack is cold-soaked. */
const COLD_THRESHOLD_F = 50;

export type Result = {
  vehicle: Vehicle;
  decision: "PRECOND_REQUIRED" | "NORMAL";
  reason: string;
  costWithout: number;
  costWith: number;
  savings: number;
  availableWithout: boolean;
  availableWith: boolean;
};

const round = (n: number) => Math.round(n * 100) / 100;

export function optimize(vehicles: Vehicle[], s: Settings): Result[] {
  return vehicles.map((v) => {
    const cold = v.ambientF < COLD_THRESHOLD_F;
    // Degradation scales with how far below the cold threshold we are.
    const severity = cold ? Math.min(1, (COLD_THRESHOLD_F - v.ambientF) / 45) : 0;
    const lossFactor = (s.rangeLossPct / 100) * severity;
    const coldEfficiency = s.efficiency * (1 - lossFactor);
    const warmEfficiency = s.efficiency * (1 - lossFactor * 0.25);

    const usableKwh = (v.batteryKwh * v.soc) / 100;
    const energyCold = v.tripMiles / Math.max(coldEfficiency, 0.1);
    const energyWarm = v.tripMiles / Math.max(warmEfficiency, 0.1);

    // 10% reserve buffer required at arrival.
    const reserve = 0.1 * v.tripMiles / Math.max(s.efficiency, 0.1);
    const shortfall = Math.max(0, energyCold + reserve - usableKwh);

    const precondKwh = (PRECOND_KW * s.precondMinutes) / 60;
    const precondCost = precondKwh * s.offPeakRate;

    const required = cold && (shortfall > 0 || severity > 0.35);

    let reason: string;
    if (!cold) {
      reason = `Ambient ${v.ambientF}°F — pack already in optimal window`;
    } else if (shortfall > 0) {
      reason = `Cold pack shortfall of ${round(shortfall)} kWh at ${v.soc}% SOC`;
    } else if (required) {
      reason = `${v.ambientF}°F cold soak cuts range ~${Math.round(lossFactor * 100)}%`;
    } else {
      reason = `Mild ${v.ambientF}°F, ${round(usableKwh - energyCold)} kWh headroom`;
    }

    // Without preconditioning: energy at cold efficiency, plus emergency
    // fast-charge + downtime whenever the vehicle can't complete the trip.
    const baseEnergyCost = energyCold * s.offPeakRate;
    const rescueKwh = shortfall > 0 ? shortfall + reserve : 0;
    const rescueCost = rescueKwh * FAST_CHARGE_RATE;
    const delayMinutes = shortfall > 0 ? 12 + rescueKwh * 2.4 : 0;
    const costWithout = baseEnergyCost + rescueCost + delayMinutes * DOWNTIME_COST_PER_MIN;

    // With preconditioning: warm pack efficiency + off-peak precond energy.
    const costWith = required
      ? energyWarm * s.offPeakRate + precondCost
      : baseEnergyCost;

    return {
      vehicle: v,
      decision: required ? "PRECOND_REQUIRED" : "NORMAL",
      reason,
      costWithout: round(costWithout),
      costWith: round(costWith),
      savings: round(costWithout - costWith),
      availableWithout: shortfall <= 0,
      availableWith: required
        ? usableKwh >= energyWarm
        : shortfall <= 0,
    };
  });
}

export type Summary = {
  total: number;
  needPrecond: number;
  availabilityWithout: number;
  availabilityWith: number;
  totalSavings: number;
};

export function summarize(results: Result[]): Summary {
  const total = results.length;
  const pct = (n: number) => (total ? (n / total) * 100 : 0);
  return {
    total,
    needPrecond: results.filter((r) => r.decision === "PRECOND_REQUIRED").length,
    availabilityWithout: round(pct(results.filter((r) => r.availableWithout).length)),
    availabilityWith: round(pct(results.filter((r) => r.availableWith).length)),
    totalSavings: round(results.reduce((a, r) => a + r.savings, 0)),
  };
}

/* ---------------------------------- parsing --------------------------------- */

const KEYMAP: Record<string, keyof Vehicle> = {
  vehicleid: "vehicleId",
  id: "vehicleId",
  vehicle: "vehicleId",
  vehiclemodel: "model",
  model: "model",
  batterycapacitykwh: "batteryKwh",
  batterycapacity: "batteryKwh",
  batterykwh: "batteryKwh",
  capacity: "batteryKwh",
  currentsoc: "soc",
  soc: "soc",
  currentsocpercent: "soc",
  departuretime: "departureTime",
  departure: "departureTime",
  tripdistancemiles: "tripMiles",
  tripdistance: "tripMiles",
  distance: "tripMiles",
  tripmiles: "tripMiles",
  ambienttemperaturef: "ambientF",
  ambienttemperature: "ambientF",
  ambienttemp: "ambientF",
  temperature: "ambientF",
  temp: "ambientF",
  ambientf: "ambientF",
};

const norm = (k: string) => k.toLowerCase().replace(/[^a-z]/g, "");

function toVehicle(raw: Record<string, unknown>, i: number): Vehicle {
  const out: Record<string, unknown> = {};
  for (const [k, val] of Object.entries(raw)) {
    const mapped = KEYMAP[norm(k)];
    if (mapped) out[mapped] = val;
  }
  const num = (v: unknown) => {
    const n = parseFloat(String(v ?? "").replace(/[^0-9.\-]/g, ""));
    return Number.isFinite(n) ? n : 0;
  };
  return {
    vehicleId: String(out["vehicleId"] ?? `EV-${i + 1}`),
    model: String(out["model"] ?? "Unknown"),
    batteryKwh: num(out["batteryKwh"]) || 75,
    soc: num(out["soc"]) || 50,
    departureTime: String(out["departureTime"] ?? "06:00"),
    tripMiles: num(out["tripMiles"]),
    ambientF: num(out["ambientF"]),
  };
}

function parseCsv(text: string): Vehicle[] {
  const lines = text
    .trim()
    .split(/\r?\n/)
    .filter((l) => l.trim().length);
  if (lines.length < 2) throw new Error("CSV needs a header row and at least one vehicle row.");
  const split = (line: string) =>
    line.split(",").map((c) => c.trim().replace(/^"|"$/g, ""));
  const headers = split(lines[0] ?? "");

  return lines.slice(1).map((line, i) => {
    const cells = split(line);
    const raw: Record<string, unknown> = {};
    headers.forEach((h, idx) => (raw[h] = cells[idx]));
    return toVehicle(raw, i);
  });
}

export function parseFleet(text: string): Vehicle[] {
  const trimmed = text.trim();
  if (!trimmed) throw new Error("Nothing to parse — paste or upload fleet data first.");
  if (trimmed.startsWith("[") || trimmed.startsWith("{")) {
    const data = JSON.parse(trimmed);
    const arr = Array.isArray(data) ? data : (data.vehicles ?? data.fleet ?? [data]);
    if (!Array.isArray(arr)) throw new Error("JSON must be an array of vehicle objects.");
    return arr.map((r, i) => toVehicle(r as Record<string, unknown>, i));
  }
  return parseCsv(trimmed);
}

export const SAMPLE_CSV = `Vehicle ID,Vehicle Model,Battery Capacity (kWh),Current SOC %,Departure Time,Trip Distance (miles),Ambient Temperature (F)
EV-101,Ford E-Transit,68,62,05:30,142,18
EV-102,Rivian EDV 700,135,88,06:00,210,24
EV-103,Tesla Model Y,75,54,06:15,168,31
EV-104,BrightDrop Zevo 600,165,71,07:00,190,12
EV-105,Mercedes eSprinter,113,45,05:45,132,28
EV-106,Ford E-Transit,68,93,08:30,84,58
EV-107,Tesla Model 3,60,66,06:30,155,22
EV-108,Rivian EDV 500,120,80,07:15,175,44
EV-109,BYD ETM6,126,38,05:15,120,9
EV-110,Tesla Model Y,75,97,09:00,60,67
EV-111,Mercedes eSprinter,113,58,06:45,168,35
EV-112,BrightDrop Zevo 400,105,49,05:00,148,15`;

export function resultsToCsv(results: Result[]): string {
  const header = [
    "Vehicle ID",
    "Model",
    "Decision",
    "Reason",
    "Cost Without Precond",
    "Cost With Precond",
    "Daily Savings",
  ];
  const rows = results.map((r) => [
    r.vehicle.vehicleId,
    r.vehicle.model,
    r.decision,
    `"${r.reason}"`,
    r.costWithout.toFixed(2),
    r.costWith.toFixed(2),
    r.savings.toFixed(2),
  ]);
  return [header.join(","), ...rows.map((r) => r.join(","))].join("\n");
}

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
  { soc: [18, 45], coldShare: 0.7, dist: [70, 190] },
  // mixed shoulder season
  { soc: [30, 75], coldShare: 0.4, dist: [40, 130] },
  // mild day, well charged, short routes -> high availability
  { soc: [65, 98], coldShare: 0.15, dist: [15, 60] },
] as const;

export function generateMockCsv(count = 10) {
  if (!Number.isInteger(count) || count < 1 || count > 500) {
    throw new Error("Fleet size must be a whole number from 1 to 500.");
  }
  const header = "Vehicle ID,Model,Battery Capacity (kWh),SOC %,Departure Time,Trip Distance (miles),Ambient Temperature (°F)";
  const s = MOCK_SCENARIOS[randInt(0, MOCK_SCENARIOS.length - 1)] ?? MOCK_SCENARIOS[0];
  // Demo fleets include both cold-soaked and warm vehicles; seasonal weights
  // still vary readiness without making every vehicle share the same decision.
  const coldCount = count === 1
    ? (Math.random() < s.coldShare ? 1 : 0)
    : Math.max(1, Math.min(count - 1, Math.round(count * s.coldShare)));
  const offset = randInt(0, count - 1);
  const rows: string[] = [];
  for (let i = 0; i < count; i++) {
    const choice = MOCK_MODELS[randInt(0, MOCK_MODELS.length - 1)];
    if (!choice) continue;
    const id = `V-${1001 + i}`;
    const { model, battery } = choice;
    // a few outliers so each run still has spread within the scenario
    const outlier = Math.random() < 0.2;
    const soc = outlier ? randInt(15, 98) : randInt(s.soc[0], s.soc[1]);
    const departure = formatTime(randInt(5, 10), randInt(0, 59));
    const distance = outlier ? randInt(15, 200) : randInt(s.dist[0], s.dist[1]);
    const coldVehicle = (i + offset) % count < coldCount;
    const temp = coldVehicle ? randInt(-10, 30) : randInt(50, 80);
    rows.push(`${id},${model},${battery},${soc},${departure},${distance},${temp}`);
  }
  return [header, ...rows].join("\n");
}




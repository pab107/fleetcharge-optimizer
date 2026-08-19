import { resultsToCsv, type Result, type Settings, type Summary } from "@/lib/fleet";

function download(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

export function exportCsv(results: Result[]) {
  download(new Blob([resultsToCsv(results)], { type: "text/csv" }), "precond-results.csv");
}

export async function exportPdf(results: Result[], summary: Summary, settings: Settings) {
  const { jsPDF } = await import("jspdf");
  const autoTable = (await import("jspdf-autotable")).default;

  const doc = new jsPDF({ unit: "pt", format: "a4" });
  const date = new Date().toLocaleString();

  doc.setFillColor(24, 32, 44);
  doc.rect(0, 0, 595, 90, "F");
  doc.setTextColor(120, 230, 205);
  doc.setFontSize(18);
  doc.text("EV Fleet Preconditioning Report", 40, 45);
  doc.setFontSize(9);
  doc.setTextColor(200, 210, 220);
  doc.text(`Generated ${date}`, 40, 66);

  doc.setTextColor(30, 35, 45);
  doc.setFontSize(11);
  const lines = [
    `Fleet size: ${summary.total} vehicles`,
    `Preconditioning required: ${summary.needPrecond}`,
    `Availability: ${summary.availabilityWithout.toFixed(0)}% baseline -> ${summary.availabilityWith.toFixed(0)}% optimized`,
    `Total daily savings: $${summary.totalSavings.toFixed(2)} (approx. $${(summary.totalSavings * 30).toFixed(0)}/month)`,
    `Settings: ${settings.rangeLossPct}% range loss, ${settings.precondMinutes} min precond, $${settings.offPeakRate.toFixed(2)}/kWh off-peak, ${settings.efficiency.toFixed(1)} mi/kWh`,
  ];
  lines.forEach((l, i) => doc.text(l, 40, 125 + i * 18));

  autoTable(doc, {
    startY: 135 + lines.length * 18,
    head: [["Vehicle", "Model", "Decision", "Reason", "Without", "With", "Savings"]],
    body: results.map((r) => [
      r.vehicle.vehicleId,
      r.vehicle.model,
      r.decision,
      r.reason,
      `$${r.costWithout.toFixed(2)}`,
      `$${r.costWith.toFixed(2)}`,
      `$${r.savings.toFixed(2)}`,
    ]),
    styles: { fontSize: 8, cellPadding: 5 },
    headStyles: { fillColor: [24, 32, 44], textColor: [235, 245, 245] },
    alternateRowStyles: { fillColor: [244, 247, 249] },
    columnStyles: { 3: { cellWidth: 150 } },
  });

  doc.save("precond-summary.pdf");
}

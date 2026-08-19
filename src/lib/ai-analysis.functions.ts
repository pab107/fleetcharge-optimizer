import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

const VehicleInput = z.object({
  vehicleId: z.string(),
  model: z.string(),
  batteryKwh: z.number(),
  soc: z.number(),
  departureTime: z.string(),
  tripMiles: z.number(),
  ambientF: z.number(),
  decision: z.string(),
  reason: z.string(),
  costWithout: z.number(),
  costWith: z.number(),
  savings: z.number(),
});

const AnalyzeInput = z.object({
  fleet: z.array(VehicleInput).min(1),
  summary: z.object({
    total: z.number(),
    needPrecond: z.number(),
    availabilityWithout: z.number(),
    availabilityWith: z.number(),
    totalSavings: z.number(),
  }),
  settings: z.object({
    rangeLossPct: z.number(),
    precondMinutes: z.number(),
    offPeakRate: z.number(),
    efficiency: z.number(),
  }),
});

export type FleetAnalysis = {
  headline: string;
  recommendations: {
    vehicleId: string;
    action: string;
    window: string;
    impact: string;
    priority: "high" | "medium" | "low";
  }[];
  settingsAdvice: string[];
  risks: string[];
};

const SCHEMA = {
  type: "object",
  additionalProperties: false,
  properties: {
    headline: { type: "string" },
    recommendations: {
      type: "array",
      items: {
        type: "object",
        additionalProperties: false,
        properties: {
          vehicleId: { type: "string" },
          action: { type: "string" },
          window: { type: "string" },
          impact: { type: "string" },
          priority: { type: "string", enum: ["high", "medium", "low"] },
        },
        required: ["vehicleId", "action", "window", "impact", "priority"],
      },
    },
    settingsAdvice: { type: "array", items: { type: "string" } },
    risks: { type: "array", items: { type: "string" } },
  },
  required: ["headline", "recommendations", "settingsAdvice", "risks"],
};

export const analyzeFleet = createServerFn({ method: "POST" })
  .inputValidator((input: unknown) => AnalyzeInput.parse(input))
  .handler(async ({ data }): Promise<FleetAnalysis> => {
    const key = process.env["LOVABLE_API_KEY"];
    if (!key) throw new Error("AI is not configured for this project.");

    const res = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Lovable-API-Key": key,
        "X-Lovable-AIG-SDK": "fetch",
      },
      body: JSON.stringify({
        model: "google/gemini-3.7-flash",
        messages: [
          {
            role: "system",
            content:
              "You are an EV fleet operations analyst. Given per-vehicle cold-weather preconditioning results, produce concise, concrete operating recommendations. Keep each field short (max ~140 characters). Only recommend preconditioning where it is justified by SOC, trip distance and ambient temperature. Reply as JSON matching the schema.",
          },
          {
            role: "user",
            content: JSON.stringify(data),
          },
        ],
        response_format: {
          type: "json_schema",
          json_schema: { name: "fleet_analysis", strict: true, schema: SCHEMA },
        },
      }),
    });

    if (!res.ok) {
      const body = await res.text();
      if (res.status === 429) throw new Error("AI is rate limited right now — try again shortly.");
      if (res.status === 402)
        throw new Error("AI credits are exhausted. Add credits in Lovable to continue.");
      throw new Error(`AI request failed (${res.status}): ${body.slice(0, 200)}`);
    }

    const json = (await res.json()) as {
      choices?: { message?: { content?: string } }[];
    };
    const content = json.choices?.[0]?.message?.content ?? "";
    try {
      return JSON.parse(content) as FleetAnalysis;
    } catch {
      throw new Error("AI returned an unreadable response. Try again.");
    }
  });

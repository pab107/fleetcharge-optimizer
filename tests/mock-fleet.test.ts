import { describe, expect, spyOn, test } from "bun:test";
import { generateMockCsv } from "../src/lib/mock-fleet";
import { DEFAULT_SETTINGS, optimize, parseFleet, summarize } from "../src/lib/fleet";

describe("selected mock fleet size", () => {
  for (const count of [1, 10, 25, 100, 500]) {
    test(`generates exactly ${count} vehicles`, () => {
      const vehicles = parseFleet(generateMockCsv(count));
      expect(vehicles).toHaveLength(count);
      expect(new Set(vehicles.map((v) => v.vehicleId)).size).toBe(count);
    });
  }
  test("rejects invalid fleet sizes", () => {
    for (const count of [0, -1, 1.5, 501, NaN]) {
      expect(() => generateMockCsv(count)).toThrow("Fleet size must be a whole number from 1 to 500.");
    }
  });
  for (const [random, expected] of [[0, 7], [0.5, 4], [0.99, 2]] as const) {
    test(`season ${random} produces ${expected} of 10 needing preconditioning`, () => {
      const rng = spyOn(Math, "random").mockReturnValue(random);
      try {
        const summary = summarize(optimize(parseFleet(generateMockCsv(10)), DEFAULT_SETTINGS));
        expect(summary.total).toBe(10);
        expect(summary.needPrecond).toBe(expected);
      } finally {
        rng.mockRestore();
      }
    });
  }
  test("a two-vehicle demo has both decisions", () => {
    const rng = spyOn(Math, "random").mockReturnValue(0);
    try {
      const results = optimize(parseFleet(generateMockCsv(2)), DEFAULT_SETTINGS);
      expect(results.map((result) => result.decision).sort()).toEqual(["NORMAL", "PRECOND_REQUIRED"]);
    } finally {
      rng.mockRestore();
    }
  });
});
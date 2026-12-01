import { describe, expect, test } from "bun:test";
import { generateMockCsv } from "../src/lib/mock-fleet";
import { parseFleet } from "../src/lib/fleet";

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
});
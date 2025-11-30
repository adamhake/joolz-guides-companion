import { describe, it, expect } from "vitest";
import { calculateBounds } from "./TourMap";

describe("calculateBounds", () => {
  describe("basic bounds calculation", () => {
    it("returns undefined for empty coordinates", () => {
      expect(calculateBounds([])).toBeUndefined();
    });

    it("calculates bounds for single point", () => {
      const bounds = calculateBounds([{ lat: 51.5074, lng: -0.1278 }]);
      expect(bounds).toBeDefined();
      // Should have a buffer around the single point
      const [[minLng, minLat], [maxLng, maxLat]] = bounds as [
        [number, number],
        [number, number],
      ];
      expect(minLng).toBeLessThan(-0.1278);
      expect(maxLng).toBeGreaterThan(-0.1278);
      expect(minLat).toBeLessThan(51.5074);
      expect(maxLat).toBeGreaterThan(51.5074);
    });

    it("calculates correct bounds for multiple points", () => {
      const coords = [
        { lat: 51.5, lng: -0.1 },
        { lat: 51.6, lng: -0.2 },
        { lat: 51.55, lng: -0.15 },
      ];
      const bounds = calculateBounds(coords);
      expect(bounds).toBeDefined();

      const [[minLng, minLat], [maxLng, maxLat]] = bounds as [
        [number, number],
        [number, number],
      ];

      // Min/max should encompass all points (with buffer)
      expect(minLng).toBeLessThan(-0.2);
      expect(maxLng).toBeGreaterThan(-0.1);
      expect(minLat).toBeLessThan(51.5);
      expect(maxLat).toBeGreaterThan(51.6);
    });
  });

  describe("buffer calculation", () => {
    it("adds 10% buffer to bounds", () => {
      const coords = [
        { lat: 51.0, lng: 0.0 },
        { lat: 52.0, lng: 1.0 },
      ];
      const bounds = calculateBounds(coords);
      expect(bounds).toBeDefined();

      const [[minLng, minLat], [maxLng, maxLat]] = bounds as [
        [number, number],
        [number, number],
      ];

      // Original range is 1.0 for both lat and lng
      // 10% buffer = 0.1, so bounds should extend by 0.1 on each side
      expect(minLng).toBeCloseTo(-0.1, 1);
      expect(maxLng).toBeCloseTo(1.1, 1);
      expect(minLat).toBeCloseTo(50.9, 1);
      expect(maxLat).toBeCloseTo(52.1, 1);
    });

    it("uses minimum buffer for very close points", () => {
      const coords = [
        { lat: 51.5074, lng: -0.1278 },
        { lat: 51.5074, lng: -0.1278 },
      ];
      const bounds = calculateBounds(coords);
      expect(bounds).toBeDefined();

      const [[minLng, minLat], [maxLng, maxLat]] = bounds as [
        [number, number],
        [number, number],
      ];

      // Should still have some buffer even for identical points
      expect(maxLng - minLng).toBeGreaterThan(0);
      expect(maxLat - minLat).toBeGreaterThan(0);
    });
  });
});

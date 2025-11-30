import { describe, it, expect } from "vitest";
import { interpolatePosition } from "./AnimatedPath";

describe("interpolatePosition", () => {
  const samplePath = [
    { lat: 51.5, lng: -0.1, timestamp: 0 },
    { lat: 51.6, lng: -0.2, timestamp: 60 },
    { lat: 51.7, lng: -0.3, timestamp: 120 },
  ];

  describe("edge cases", () => {
    it("returns null for empty path", () => {
      expect(interpolatePosition([], 30)).toBeNull();
    });

    it("returns single point for path with one point", () => {
      const singlePoint = [{ lat: 51.5, lng: -0.1, timestamp: 0 }];
      const result = interpolatePosition(singlePoint, 30);
      expect(result).toEqual({ lat: 51.5, lng: -0.1 });
    });
  });

  describe("before first point", () => {
    it("returns first point when time is before path starts", () => {
      const result = interpolatePosition(samplePath, -10);
      expect(result).toEqual({ lat: 51.5, lng: -0.1 });
    });

    it("returns first point when time equals first timestamp", () => {
      const result = interpolatePosition(samplePath, 0);
      expect(result).toEqual({ lat: 51.5, lng: -0.1 });
    });
  });

  describe("after last point", () => {
    it("returns last point when time exceeds path end", () => {
      const result = interpolatePosition(samplePath, 200);
      expect(result).toEqual({ lat: 51.7, lng: -0.3 });
    });

    it("returns last point when time equals last timestamp", () => {
      const result = interpolatePosition(samplePath, 120);
      expect(result).toEqual({ lat: 51.7, lng: -0.3 });
    });
  });

  describe("interpolation between points", () => {
    it("interpolates at midpoint correctly", () => {
      // At t=30, we should be halfway between first and second point
      const result = interpolatePosition(samplePath, 30);
      expect(result).toBeDefined();
      expect(result!.lat).toBeCloseTo(51.55, 5);
      expect(result!.lng).toBeCloseTo(-0.15, 5);
    });

    it("interpolates at 25% correctly", () => {
      // At t=15, we should be 25% of the way from first to second point
      const result = interpolatePosition(samplePath, 15);
      expect(result).toBeDefined();
      expect(result!.lat).toBeCloseTo(51.525, 5);
      expect(result!.lng).toBeCloseTo(-0.125, 5);
    });

    it("interpolates at 75% correctly", () => {
      // At t=45, we should be 75% of the way from first to second point
      const result = interpolatePosition(samplePath, 45);
      expect(result).toBeDefined();
      expect(result!.lat).toBeCloseTo(51.575, 5);
      expect(result!.lng).toBeCloseTo(-0.175, 5);
    });

    it("interpolates between second and third points", () => {
      // At t=90, we should be halfway between second and third point
      const result = interpolatePosition(samplePath, 90);
      expect(result).toBeDefined();
      expect(result!.lat).toBeCloseTo(51.65, 5);
      expect(result!.lng).toBeCloseTo(-0.25, 5);
    });
  });

  describe("unsorted input", () => {
    it("handles unsorted path points by sorting internally", () => {
      const unsortedPath = [
        { lat: 51.6, lng: -0.2, timestamp: 60 },
        { lat: 51.5, lng: -0.1, timestamp: 0 },
        { lat: 51.7, lng: -0.3, timestamp: 120 },
      ];
      const result = interpolatePosition(unsortedPath, 30);
      expect(result).toBeDefined();
      expect(result!.lat).toBeCloseTo(51.55, 5);
      expect(result!.lng).toBeCloseTo(-0.15, 5);
    });
  });

  describe("exact timestamps", () => {
    it("returns exact point when time matches a timestamp", () => {
      const result = interpolatePosition(samplePath, 60);
      expect(result).toEqual({ lat: 51.6, lng: -0.2 });
    });
  });
});

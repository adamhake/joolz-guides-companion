import { convexTest } from "convex-test";
import { describe, it, expect } from "vitest";
import { api } from "./_generated/api";
import schema from "./schema";

describe("pathPoints", () => {
  describe("add", () => {
    it("creates a path point with correct data", async () => {
      const t = convexTest(schema);

      // First create a tour
      const tourId = await t.mutation(api.tours.create, {
        youtubeVideoId: "dQw4w9WgXcQ",
        title: "Test Tour",
      });

      // Add a path point
      const pathPointId = await t.mutation(api.pathPoints.add, {
        tourId,
        lat: 51.5074,
        lng: -0.1278,
        timestamp: 60,
      });

      expect(pathPointId).toBeDefined();

      // Verify the path point was created
      const pathPoint = await t.query(api.pathPoints.get, { id: pathPointId });
      expect(pathPoint).toBeDefined();
      expect(pathPoint?.lat).toBe(51.5074);
      expect(pathPoint?.lng).toBe(-0.1278);
      expect(pathPoint?.timestamp).toBe(60);
      expect(pathPoint?.sortOrder).toBe(0);
    });

    it("auto-increments sortOrder", async () => {
      const t = convexTest(schema);

      const tourId = await t.mutation(api.tours.create, {
        youtubeVideoId: "dQw4w9WgXcQ",
        title: "Test Tour",
      });

      // Add first path point
      await t.mutation(api.pathPoints.add, {
        tourId,
        lat: 51.5074,
        lng: -0.1278,
        timestamp: 0,
      });

      // Add second path point
      const secondPointId = await t.mutation(api.pathPoints.add, {
        tourId,
        lat: 51.508,
        lng: -0.128,
        timestamp: 60,
      });

      const secondPoint = await t.query(api.pathPoints.get, {
        id: secondPointId,
      });
      expect(secondPoint?.sortOrder).toBe(1);
    });

    it("throws error for non-existent tour", async () => {
      const t = convexTest(schema);

      await expect(
        t.mutation(api.pathPoints.add, {
          // eslint-disable-next-line @typescript-eslint/no-explicit-any, @typescript-eslint/no-unsafe-assignment
          tourId: "invalid_id" as any,
          lat: 51.5074,
          lng: -0.1278,
          timestamp: 60,
        })
      ).rejects.toThrow();
    });
  });

  describe("listByTour", () => {
    it("returns path points ordered by sortOrder", async () => {
      const t = convexTest(schema);

      const tourId = await t.mutation(api.tours.create, {
        youtubeVideoId: "dQw4w9WgXcQ",
        title: "Test Tour",
      });

      // Add multiple path points
      await t.mutation(api.pathPoints.add, {
        tourId,
        lat: 51.5074,
        lng: -0.1278,
        timestamp: 0,
      });
      await t.mutation(api.pathPoints.add, {
        tourId,
        lat: 51.508,
        lng: -0.128,
        timestamp: 60,
      });
      await t.mutation(api.pathPoints.add, {
        tourId,
        lat: 51.509,
        lng: -0.129,
        timestamp: 120,
      });

      const points = await t.query(api.pathPoints.listByTour, { tourId });
      expect(points.length).toBe(3);
      expect(points[0].sortOrder).toBe(0);
      expect(points[1].sortOrder).toBe(1);
      expect(points[2].sortOrder).toBe(2);
    });

    it("returns empty array for tour with no points", async () => {
      const t = convexTest(schema);

      const tourId = await t.mutation(api.tours.create, {
        youtubeVideoId: "dQw4w9WgXcQ",
        title: "Test Tour",
      });

      const points = await t.query(api.pathPoints.listByTour, { tourId });
      expect(points).toEqual([]);
    });
  });

  describe("remove", () => {
    it("deletes a path point", async () => {
      const t = convexTest(schema);

      const tourId = await t.mutation(api.tours.create, {
        youtubeVideoId: "dQw4w9WgXcQ",
        title: "Test Tour",
      });

      const pathPointId = await t.mutation(api.pathPoints.add, {
        tourId,
        lat: 51.5074,
        lng: -0.1278,
        timestamp: 60,
      });

      await t.mutation(api.pathPoints.remove, { id: pathPointId });

      const pathPoint = await t.query(api.pathPoints.get, { id: pathPointId });
      expect(pathPoint).toBeNull();
    });

    it("returns hadStop: false when point had no stop", async () => {
      const t = convexTest(schema);

      const tourId = await t.mutation(api.tours.create, {
        youtubeVideoId: "dQw4w9WgXcQ",
        title: "Test Tour",
      });

      const pathPointId = await t.mutation(api.pathPoints.add, {
        tourId,
        lat: 51.5074,
        lng: -0.1278,
        timestamp: 60,
      });

      const result = await t.mutation(api.pathPoints.remove, {
        id: pathPointId,
      });
      expect(result.hadStop).toBe(false);
    });
  });

  describe("update", () => {
    it("updates path point coordinates", async () => {
      const t = convexTest(schema);

      const tourId = await t.mutation(api.tours.create, {
        youtubeVideoId: "dQw4w9WgXcQ",
        title: "Test Tour",
      });

      const pathPointId = await t.mutation(api.pathPoints.add, {
        tourId,
        lat: 51.5074,
        lng: -0.1278,
        timestamp: 60,
      });

      await t.mutation(api.pathPoints.update, {
        id: pathPointId,
        lat: 51.51,
        lng: -0.13,
      });

      const pathPoint = await t.query(api.pathPoints.get, { id: pathPointId });
      expect(pathPoint?.lat).toBe(51.51);
      expect(pathPoint?.lng).toBe(-0.13);
    });

    it("updates path point timestamp", async () => {
      const t = convexTest(schema);

      const tourId = await t.mutation(api.tours.create, {
        youtubeVideoId: "dQw4w9WgXcQ",
        title: "Test Tour",
      });

      const pathPointId = await t.mutation(api.pathPoints.add, {
        tourId,
        lat: 51.5074,
        lng: -0.1278,
        timestamp: 60,
      });

      await t.mutation(api.pathPoints.update, {
        id: pathPointId,
        timestamp: 120,
      });

      const pathPoint = await t.query(api.pathPoints.get, { id: pathPointId });
      expect(pathPoint?.timestamp).toBe(120);
    });
  });
});

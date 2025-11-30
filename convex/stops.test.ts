import { convexTest } from "convex-test";
import { describe, it, expect } from "vitest";
import { api } from "./_generated/api";
import schema from "./schema";

describe("stops", () => {
  describe("createWithPathPoint", () => {
    it("creates a stop and its path point", async () => {
      const t = convexTest(schema);

      const tourId = await t.mutation(api.tours.create, {
        youtubeVideoId: "dQw4w9WgXcQ",
        title: "Test Tour",
      });

      const { stopId, pathPointId } = await t.mutation(
        api.stops.createWithPathPoint,
        {
          tourId,
          lat: 51.5074,
          lng: -0.1278,
          timestamp: 60,
          title: "The Museum Tavern",
          category: "pub",
          description: "A historic pub",
        }
      );

      expect(stopId).toBeDefined();
      expect(pathPointId).toBeDefined();

      // Verify stop was created
      const stop = await t.query(api.stops.get, { id: stopId });
      expect(stop?.title).toBe("The Museum Tavern");
      expect(stop?.category).toBe("pub");
      expect(stop?.description).toBe("A historic pub");

      // Verify path point was created and linked
      const pathPoint = await t.query(api.pathPoints.get, { id: pathPointId });
      expect(pathPoint?.stopId).toBe(stopId);
      expect(pathPoint?.lat).toBe(51.5074);
      expect(pathPoint?.lng).toBe(-0.1278);
    });

    it("creates stop with optional fields", async () => {
      const t = convexTest(schema);

      const tourId = await t.mutation(api.tours.create, {
        youtubeVideoId: "dQw4w9WgXcQ",
        title: "Test Tour",
      });

      const { stopId } = await t.mutation(api.stops.createWithPathPoint, {
        tourId,
        lat: 51.5074,
        lng: -0.1278,
        timestamp: 60,
        title: "British Museum",
        category: "museum",
        historicalPeriod: "Georgian",
        notablePeople: ["Augustus Wollaston Franks"],
        externalLinks: [
          { label: "Official Site", url: "https://britishmuseum.org" },
        ],
      });

      const stop = await t.query(api.stops.get, { id: stopId });
      expect(stop?.historicalPeriod).toBe("Georgian");
      expect(stop?.notablePeople).toEqual(["Augustus Wollaston Franks"]);
      expect(stop?.externalLinks).toEqual([
        { label: "Official Site", url: "https://britishmuseum.org" },
      ]);
    });
  });

  describe("listByTour", () => {
    it("returns all stops for a tour", async () => {
      const t = convexTest(schema);

      const tourId = await t.mutation(api.tours.create, {
        youtubeVideoId: "dQw4w9WgXcQ",
        title: "Test Tour",
      });

      await t.mutation(api.stops.createWithPathPoint, {
        tourId,
        lat: 51.5074,
        lng: -0.1278,
        timestamp: 60,
        title: "Stop 1",
        category: "pub",
      });

      await t.mutation(api.stops.createWithPathPoint, {
        tourId,
        lat: 51.508,
        lng: -0.128,
        timestamp: 120,
        title: "Stop 2",
        category: "landmark",
      });

      const stops = await t.query(api.stops.listByTour, { tourId });
      expect(stops.length).toBe(2);
    });

    it("returns empty array for tour with no stops", async () => {
      const t = convexTest(schema);

      const tourId = await t.mutation(api.tours.create, {
        youtubeVideoId: "dQw4w9WgXcQ",
        title: "Test Tour",
      });

      const stops = await t.query(api.stops.listByTour, { tourId });
      expect(stops).toEqual([]);
    });
  });

  describe("update", () => {
    it("updates stop title", async () => {
      const t = convexTest(schema);

      const tourId = await t.mutation(api.tours.create, {
        youtubeVideoId: "dQw4w9WgXcQ",
        title: "Test Tour",
      });

      const { stopId } = await t.mutation(api.stops.createWithPathPoint, {
        tourId,
        lat: 51.5074,
        lng: -0.1278,
        timestamp: 60,
        title: "Old Title",
        category: "pub",
      });

      await t.mutation(api.stops.update, {
        id: stopId,
        title: "New Title",
      });

      const stop = await t.query(api.stops.get, { id: stopId });
      expect(stop?.title).toBe("New Title");
    });

    it("updates stop category", async () => {
      const t = convexTest(schema);

      const tourId = await t.mutation(api.tours.create, {
        youtubeVideoId: "dQw4w9WgXcQ",
        title: "Test Tour",
      });

      const { stopId } = await t.mutation(api.stops.createWithPathPoint, {
        tourId,
        lat: 51.5074,
        lng: -0.1278,
        timestamp: 60,
        title: "Test Stop",
        category: "pub",
      });

      await t.mutation(api.stops.update, {
        id: stopId,
        category: "restaurant",
      });

      const stop = await t.query(api.stops.get, { id: stopId });
      expect(stop?.category).toBe("restaurant");
    });
  });

  describe("remove", () => {
    it("deletes stop but preserves path point", async () => {
      const t = convexTest(schema);

      const tourId = await t.mutation(api.tours.create, {
        youtubeVideoId: "dQw4w9WgXcQ",
        title: "Test Tour",
      });

      const { stopId, pathPointId } = await t.mutation(
        api.stops.createWithPathPoint,
        {
          tourId,
          lat: 51.5074,
          lng: -0.1278,
          timestamp: 60,
          title: "Test Stop",
          category: "pub",
        }
      );

      const result = await t.mutation(api.stops.remove, { id: stopId });

      expect(result.deleted).toBe(true);
      expect(result.pathPointPreserved).toBe(true);

      // Stop should be deleted
      const stop = await t.query(api.stops.get, { id: stopId });
      expect(stop).toBeNull();

      // Path point should still exist but without stopId
      const pathPoint = await t.query(api.pathPoints.get, { id: pathPointId });
      expect(pathPoint).not.toBeNull();
      expect(pathPoint?.stopId).toBeUndefined();
    });
  });

  describe("removeWithPathPoint", () => {
    it("deletes both stop and path point", async () => {
      const t = convexTest(schema);

      const tourId = await t.mutation(api.tours.create, {
        youtubeVideoId: "dQw4w9WgXcQ",
        title: "Test Tour",
      });

      const { stopId, pathPointId } = await t.mutation(
        api.stops.createWithPathPoint,
        {
          tourId,
          lat: 51.5074,
          lng: -0.1278,
          timestamp: 60,
          title: "Test Stop",
          category: "pub",
        }
      );

      const result = await t.mutation(api.stops.removeWithPathPoint, {
        id: stopId,
      });

      expect(result.deleted).toBe(true);
      expect(result.pathPointDeleted).toBe(true);

      // Both should be deleted
      const stop = await t.query(api.stops.get, { id: stopId });
      const pathPoint = await t.query(api.pathPoints.get, { id: pathPointId });

      expect(stop).toBeNull();
      expect(pathPoint).toBeNull();
    });
  });

  describe("getWithCoordinates", () => {
    it("returns stop with coordinates and timestamp", async () => {
      const t = convexTest(schema);

      const tourId = await t.mutation(api.tours.create, {
        youtubeVideoId: "dQw4w9WgXcQ",
        title: "Test Tour",
      });

      const { stopId } = await t.mutation(api.stops.createWithPathPoint, {
        tourId,
        lat: 51.5074,
        lng: -0.1278,
        timestamp: 60,
        title: "Test Stop",
        category: "pub",
      });

      const stopWithCoords = await t.query(api.stops.getWithCoordinates, {
        id: stopId,
      });

      expect(stopWithCoords?.title).toBe("Test Stop");
      expect(stopWithCoords?.coordinates).toEqual({
        lat: 51.5074,
        lng: -0.1278,
      });
      expect(stopWithCoords?.timestamp).toBe(60);
    });
  });
});

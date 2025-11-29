# Convex Schema & Backend Implementation

## Overview

This document contains the complete Convex backend implementation including schema definitions, mutations, and queries. All code is ready to copy into the appropriate files.

---

## Schema Definition

```typescript
// convex/schema.ts

import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";

export const stopCategoryValidator = v.union(
  v.literal("pub"),
  v.literal("landmark"),
  v.literal("residence"),
  v.literal("park"),
  v.literal("church"),
  v.literal("museum"),
  v.literal("shop"),
  v.literal("restaurant"),
  v.literal("theater"),
  v.literal("other")
);

export default defineSchema({
  tours: defineTable({
    // YouTube Integration
    youtubeVideoId: v.string(),

    // Basic Metadata
    title: v.string(),
    description: v.optional(v.string()),

    // Categorization
    neighborhoodsVisited: v.optional(v.array(v.string())),
    themes: v.optional(v.array(v.string())),

    // Video Info
    publishedDate: v.optional(v.string()),
    durationSeconds: v.optional(v.number()),
    thumbnailUrl: v.optional(v.string()),

    // System
    createdAt: v.number(),
    updatedAt: v.number(),
  })
    .index("by_created", ["createdAt"])
    .index("by_youtube_id", ["youtubeVideoId"]),

  pathPoints: defineTable({
    tourId: v.id("tours"),

    // Location
    lat: v.number(),
    lng: v.number(),

    // Timing
    timestamp: v.number(),

    // Ordering
    sortOrder: v.number(),

    // Stop Reference (if this point is also a stop)
    stopId: v.optional(v.id("stops")),

    // System
    createdAt: v.number(),
  })
    .index("by_tour", ["tourId"])
    .index("by_tour_and_order", ["tourId", "sortOrder"])
    .index("by_tour_and_timestamp", ["tourId", "timestamp"]),

  stops: defineTable({
    tourId: v.id("tours"),
    pathPointId: v.id("pathPoints"),

    // Basic Info
    title: v.string(),
    description: v.optional(v.string()),

    // Categorization
    category: stopCategoryValidator,
    historicalPeriod: v.optional(v.string()),
    notablePeople: v.optional(v.array(v.string())),

    // External Resources
    externalLinks: v.optional(
      v.array(
        v.object({
          label: v.string(),
          url: v.string(),
        })
      )
    ),
    imageUrl: v.optional(v.string()),

    // System
    createdAt: v.number(),
    updatedAt: v.number(),
  })
    .index("by_tour", ["tourId"])
    .index("by_path_point", ["pathPointId"]),
});
```

---

## Type Exports

```typescript
// convex/types.ts

import { Id } from "./_generated/dataModel";

export type TourId = Id<"tours">;
export type PathPointId = Id<"pathPoints">;
export type StopId = Id<"stops">;

export type StopCategory =
  | "pub"
  | "landmark"
  | "residence"
  | "park"
  | "church"
  | "museum"
  | "shop"
  | "restaurant"
  | "theater"
  | "other";

export interface ExternalLink {
  label: string;
  url: string;
}

// Re-export for convenience in frontend
export type { Id } from "./_generated/dataModel";
```

---

## Tours Module

```typescript
// convex/tours.ts

import { mutation, query } from "./_generated/server";
import { v } from "convex/values";

// ============================================================================
// QUERIES
// ============================================================================

/**
 * List all tours, ordered by creation date (newest first)
 */
export const list = query({
  args: {},
  handler: async (ctx) => {
    return await ctx.db
      .query("tours")
      .withIndex("by_created")
      .order("desc")
      .collect();
  },
});

/**
 * Get a single tour by ID
 */
export const get = query({
  args: { id: v.id("tours") },
  handler: async (ctx, args) => {
    return await ctx.db.get(args.id);
  },
});

/**
 * Get a tour by YouTube video ID
 */
export const getByYouTubeId = query({
  args: { youtubeVideoId: v.string() },
  handler: async (ctx, args) => {
    return await ctx.db
      .query("tours")
      .withIndex("by_youtube_id", (q) =>
        q.eq("youtubeVideoId", args.youtubeVideoId)
      )
      .first();
  },
});

/**
 * Get a complete tour with all path points and stops
 * This is the main query for the tour viewer page
 */
export const getFullTour = query({
  args: { id: v.id("tours") },
  handler: async (ctx, args) => {
    const tour = await ctx.db.get(args.id);
    if (!tour) return null;

    const pathPoints = await ctx.db
      .query("pathPoints")
      .withIndex("by_tour_and_order", (q) => q.eq("tourId", args.id))
      .collect();

    const stops = await ctx.db
      .query("stops")
      .withIndex("by_tour", (q) => q.eq("tourId", args.id))
      .collect();

    // Sort path points by sortOrder (should already be sorted by index, but ensure)
    pathPoints.sort((a, b) => a.sortOrder - b.sortOrder);

    return {
      tour,
      pathPoints,
      stops,
    };
  },
});

/**
 * Get tour with stops only (for companion mode - no path animation needed)
 */
export const getTourWithStops = query({
  args: { id: v.id("tours") },
  handler: async (ctx, args) => {
    const tour = await ctx.db.get(args.id);
    if (!tour) return null;

    const stops = await ctx.db
      .query("stops")
      .withIndex("by_tour", (q) => q.eq("tourId", args.id))
      .collect();

    // Get path points only for stops (to get coordinates and timestamps)
    const pathPointIds = stops.map((s) => s.pathPointId);
    const pathPoints = await Promise.all(
      pathPointIds.map((id) => ctx.db.get(id))
    );

    // Merge stop data with coordinates
    const stopsWithCoordinates = stops.map((stop, index) => ({
      ...stop,
      coordinates: pathPoints[index]
        ? { lat: pathPoints[index]!.lat, lng: pathPoints[index]!.lng }
        : null,
      timestamp: pathPoints[index]?.timestamp ?? 0,
    }));

    // Sort by timestamp
    stopsWithCoordinates.sort((a, b) => a.timestamp - b.timestamp);

    return {
      tour,
      stops: stopsWithCoordinates,
    };
  },
});

// ============================================================================
// MUTATIONS
// ============================================================================

/**
 * Create a new tour
 */
export const create = mutation({
  args: {
    youtubeVideoId: v.string(),
    title: v.string(),
    description: v.optional(v.string()),
    neighborhoodsVisited: v.optional(v.array(v.string())),
    themes: v.optional(v.array(v.string())),
    publishedDate: v.optional(v.string()),
    durationSeconds: v.optional(v.number()),
    thumbnailUrl: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const now = Date.now();

    // Check if tour with this YouTube ID already exists
    const existing = await ctx.db
      .query("tours")
      .withIndex("by_youtube_id", (q) =>
        q.eq("youtubeVideoId", args.youtubeVideoId)
      )
      .first();

    if (existing) {
      throw new Error(
        `Tour with YouTube ID ${args.youtubeVideoId} already exists`
      );
    }

    return await ctx.db.insert("tours", {
      ...args,
      createdAt: now,
      updatedAt: now,
    });
  },
});

/**
 * Update tour metadata
 */
export const update = mutation({
  args: {
    id: v.id("tours"),
    title: v.optional(v.string()),
    description: v.optional(v.string()),
    neighborhoodsVisited: v.optional(v.array(v.string())),
    themes: v.optional(v.array(v.string())),
    publishedDate: v.optional(v.string()),
    durationSeconds: v.optional(v.number()),
    thumbnailUrl: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const { id, ...updates } = args;

    const tour = await ctx.db.get(id);
    if (!tour) {
      throw new Error(`Tour ${id} not found`);
    }

    // Filter out undefined values
    const filteredUpdates = Object.fromEntries(
      Object.entries(updates).filter(([_, v]) => v !== undefined)
    );

    await ctx.db.patch(id, {
      ...filteredUpdates,
      updatedAt: Date.now(),
    });

    return id;
  },
});

/**
 * Delete a tour and all associated path points and stops
 */
export const remove = mutation({
  args: { id: v.id("tours") },
  handler: async (ctx, args) => {
    const tour = await ctx.db.get(args.id);
    if (!tour) {
      throw new Error(`Tour ${args.id} not found`);
    }

    // Delete all stops for this tour
    const stops = await ctx.db
      .query("stops")
      .withIndex("by_tour", (q) => q.eq("tourId", args.id))
      .collect();

    for (const stop of stops) {
      await ctx.db.delete(stop._id);
    }

    // Delete all path points for this tour
    const pathPoints = await ctx.db
      .query("pathPoints")
      .withIndex("by_tour", (q) => q.eq("tourId", args.id))
      .collect();

    for (const point of pathPoints) {
      await ctx.db.delete(point._id);
    }

    // Delete the tour
    await ctx.db.delete(args.id);

    return {
      deleted: true,
      stopsRemoved: stops.length,
      pathPointsRemoved: pathPoints.length,
    };
  },
});
```

---

## Path Points Module

```typescript
// convex/pathPoints.ts

import { mutation, query } from "./_generated/server";
import { v } from "convex/values";

// ============================================================================
// QUERIES
// ============================================================================

/**
 * Get all path points for a tour, ordered by sortOrder
 */
export const listByTour = query({
  args: { tourId: v.id("tours") },
  handler: async (ctx, args) => {
    return await ctx.db
      .query("pathPoints")
      .withIndex("by_tour_and_order", (q) => q.eq("tourId", args.tourId))
      .collect();
  },
});

/**
 * Get a single path point
 */
export const get = query({
  args: { id: v.id("pathPoints") },
  handler: async (ctx, args) => {
    return await ctx.db.get(args.id);
  },
});

// ============================================================================
// MUTATIONS
// ============================================================================

/**
 * Add a path point (waypoint only, no stop)
 * Automatically assigns the next sortOrder value
 */
export const add = mutation({
  args: {
    tourId: v.id("tours"),
    lat: v.number(),
    lng: v.number(),
    timestamp: v.number(),
  },
  handler: async (ctx, args) => {
    // Verify tour exists
    const tour = await ctx.db.get(args.tourId);
    if (!tour) {
      throw new Error(`Tour ${args.tourId} not found`);
    }

    // Get the highest current sortOrder for this tour
    const existing = await ctx.db
      .query("pathPoints")
      .withIndex("by_tour_and_order", (q) => q.eq("tourId", args.tourId))
      .order("desc")
      .first();

    const sortOrder = existing ? existing.sortOrder + 1 : 0;

    const pathPointId = await ctx.db.insert("pathPoints", {
      tourId: args.tourId,
      lat: args.lat,
      lng: args.lng,
      timestamp: args.timestamp,
      sortOrder,
      createdAt: Date.now(),
    });

    // Update tour's updatedAt
    await ctx.db.patch(args.tourId, { updatedAt: Date.now() });

    return pathPointId;
  },
});

/**
 * Update a path point's coordinates or timestamp
 */
export const update = mutation({
  args: {
    id: v.id("pathPoints"),
    lat: v.optional(v.number()),
    lng: v.optional(v.number()),
    timestamp: v.optional(v.number()),
  },
  handler: async (ctx, args) => {
    const { id, ...updates } = args;

    const pathPoint = await ctx.db.get(id);
    if (!pathPoint) {
      throw new Error(`PathPoint ${id} not found`);
    }

    // Filter out undefined values
    const filteredUpdates = Object.fromEntries(
      Object.entries(updates).filter(([_, v]) => v !== undefined)
    );

    if (Object.keys(filteredUpdates).length > 0) {
      await ctx.db.patch(id, filteredUpdates);
      await ctx.db.patch(pathPoint.tourId, { updatedAt: Date.now() });
    }

    return id;
  },
});

/**
 * Delete a path point
 * If the path point has an associated stop, the stop is deleted first
 */
export const remove = mutation({
  args: { id: v.id("pathPoints") },
  handler: async (ctx, args) => {
    const pathPoint = await ctx.db.get(args.id);
    if (!pathPoint) {
      throw new Error(`PathPoint ${args.id} not found`);
    }

    // If this path point has a stop, delete the stop first
    if (pathPoint.stopId) {
      await ctx.db.delete(pathPoint.stopId);
    }

    // Delete the path point
    await ctx.db.delete(args.id);

    // Update tour's updatedAt
    await ctx.db.patch(pathPoint.tourId, { updatedAt: Date.now() });

    return { deleted: true, hadStop: !!pathPoint.stopId };
  },
});

/**
 * Reorder path points
 * Takes an array of path point IDs in the desired order
 */
export const reorder = mutation({
  args: {
    tourId: v.id("tours"),
    orderedIds: v.array(v.id("pathPoints")),
  },
  handler: async (ctx, args) => {
    // Verify tour exists
    const tour = await ctx.db.get(args.tourId);
    if (!tour) {
      throw new Error(`Tour ${args.tourId} not found`);
    }

    // Update sortOrder for each path point
    for (let i = 0; i < args.orderedIds.length; i++) {
      const pathPoint = await ctx.db.get(args.orderedIds[i]);
      if (!pathPoint) {
        throw new Error(`PathPoint ${args.orderedIds[i]} not found`);
      }
      if (pathPoint.tourId !== args.tourId) {
        throw new Error(
          `PathPoint ${args.orderedIds[i]} does not belong to tour ${args.tourId}`
        );
      }
      await ctx.db.patch(args.orderedIds[i], { sortOrder: i });
    }

    await ctx.db.patch(args.tourId, { updatedAt: Date.now() });

    return { reordered: args.orderedIds.length };
  },
});

/**
 * Insert a path point at a specific position
 * Shifts subsequent points' sortOrder values
 */
export const insertAt = mutation({
  args: {
    tourId: v.id("tours"),
    lat: v.number(),
    lng: v.number(),
    timestamp: v.number(),
    insertAfterSortOrder: v.number(), // -1 to insert at beginning
  },
  handler: async (ctx, args) => {
    const tour = await ctx.db.get(args.tourId);
    if (!tour) {
      throw new Error(`Tour ${args.tourId} not found`);
    }

    const newSortOrder = args.insertAfterSortOrder + 1;

    // Get all path points that need to shift
    const pointsToShift = await ctx.db
      .query("pathPoints")
      .withIndex("by_tour_and_order", (q) => q.eq("tourId", args.tourId))
      .filter((q) => q.gte(q.field("sortOrder"), newSortOrder))
      .collect();

    // Shift them (in reverse order to avoid conflicts)
    pointsToShift.sort((a, b) => b.sortOrder - a.sortOrder);
    for (const point of pointsToShift) {
      await ctx.db.patch(point._id, { sortOrder: point.sortOrder + 1 });
    }

    // Insert the new point
    const pathPointId = await ctx.db.insert("pathPoints", {
      tourId: args.tourId,
      lat: args.lat,
      lng: args.lng,
      timestamp: args.timestamp,
      sortOrder: newSortOrder,
      createdAt: Date.now(),
    });

    await ctx.db.patch(args.tourId, { updatedAt: Date.now() });

    return pathPointId;
  },
});
```

---

## Stops Module

```typescript
// convex/stops.ts

import { mutation, query } from "./_generated/server";
import { v } from "convex/values";
import { stopCategoryValidator } from "./schema";

// ============================================================================
// QUERIES
// ============================================================================

/**
 * Get all stops for a tour
 */
export const listByTour = query({
  args: { tourId: v.id("tours") },
  handler: async (ctx, args) => {
    return await ctx.db
      .query("stops")
      .withIndex("by_tour", (q) => q.eq("tourId", args.tourId))
      .collect();
  },
});

/**
 * Get a single stop
 */
export const get = query({
  args: { id: v.id("stops") },
  handler: async (ctx, args) => {
    return await ctx.db.get(args.id);
  },
});

/**
 * Get a stop with its path point data
 */
export const getWithCoordinates = query({
  args: { id: v.id("stops") },
  handler: async (ctx, args) => {
    const stop = await ctx.db.get(args.id);
    if (!stop) return null;

    const pathPoint = await ctx.db.get(stop.pathPointId);

    return {
      ...stop,
      coordinates: pathPoint
        ? { lat: pathPoint.lat, lng: pathPoint.lng }
        : null,
      timestamp: pathPoint?.timestamp ?? 0,
    };
  },
});

// ============================================================================
// MUTATIONS
// ============================================================================

/**
 * Create a stop along with its path point
 * This is the primary way to add a new stop
 */
export const createWithPathPoint = mutation({
  args: {
    tourId: v.id("tours"),
    lat: v.number(),
    lng: v.number(),
    timestamp: v.number(),
    title: v.string(),
    description: v.optional(v.string()),
    category: stopCategoryValidator,
    historicalPeriod: v.optional(v.string()),
    notablePeople: v.optional(v.array(v.string())),
    externalLinks: v.optional(
      v.array(v.object({ label: v.string(), url: v.string() }))
    ),
    imageUrl: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const { tourId, lat, lng, timestamp, ...stopData } = args;
    const now = Date.now();

    // Verify tour exists
    const tour = await ctx.db.get(tourId);
    if (!tour) {
      throw new Error(`Tour ${tourId} not found`);
    }

    // Get the highest current sortOrder
    const existingPoint = await ctx.db
      .query("pathPoints")
      .withIndex("by_tour_and_order", (q) => q.eq("tourId", tourId))
      .order("desc")
      .first();

    const sortOrder = existingPoint ? existingPoint.sortOrder + 1 : 0;

    // Create the path point first (without stopId)
    const pathPointId = await ctx.db.insert("pathPoints", {
      tourId,
      lat,
      lng,
      timestamp,
      sortOrder,
      createdAt: now,
    });

    // Create the stop
    const stopId = await ctx.db.insert("stops", {
      tourId,
      pathPointId,
      ...stopData,
      createdAt: now,
      updatedAt: now,
    });

    // Update the path point with the stop reference
    await ctx.db.patch(pathPointId, { stopId });

    // Update tour's updatedAt
    await ctx.db.patch(tourId, { updatedAt: now });

    return { stopId, pathPointId };
  },
});

/**
 * Promote an existing path point to a stop
 * Use this when a waypoint should become a point of interest
 */
export const createFromPathPoint = mutation({
  args: {
    pathPointId: v.id("pathPoints"),
    title: v.string(),
    description: v.optional(v.string()),
    category: stopCategoryValidator,
    historicalPeriod: v.optional(v.string()),
    notablePeople: v.optional(v.array(v.string())),
    externalLinks: v.optional(
      v.array(v.object({ label: v.string(), url: v.string() }))
    ),
    imageUrl: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const { pathPointId, ...stopData } = args;
    const now = Date.now();

    const pathPoint = await ctx.db.get(pathPointId);
    if (!pathPoint) {
      throw new Error(`PathPoint ${pathPointId} not found`);
    }

    if (pathPoint.stopId) {
      throw new Error(`PathPoint ${pathPointId} already has a stop`);
    }

    // Create the stop
    const stopId = await ctx.db.insert("stops", {
      tourId: pathPoint.tourId,
      pathPointId,
      ...stopData,
      createdAt: now,
      updatedAt: now,
    });

    // Link the path point to the stop
    await ctx.db.patch(pathPointId, { stopId });

    // Update tour's updatedAt
    await ctx.db.patch(pathPoint.tourId, { updatedAt: now });

    return stopId;
  },
});

/**
 * Update stop details
 */
export const update = mutation({
  args: {
    id: v.id("stops"),
    title: v.optional(v.string()),
    description: v.optional(v.string()),
    category: v.optional(stopCategoryValidator),
    historicalPeriod: v.optional(v.string()),
    notablePeople: v.optional(v.array(v.string())),
    externalLinks: v.optional(
      v.array(v.object({ label: v.string(), url: v.string() }))
    ),
    imageUrl: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const { id, ...updates } = args;

    const stop = await ctx.db.get(id);
    if (!stop) {
      throw new Error(`Stop ${id} not found`);
    }

    // Filter out undefined values
    const filteredUpdates = Object.fromEntries(
      Object.entries(updates).filter(([_, v]) => v !== undefined)
    );

    if (Object.keys(filteredUpdates).length > 0) {
      await ctx.db.patch(id, {
        ...filteredUpdates,
        updatedAt: Date.now(),
      });
      await ctx.db.patch(stop.tourId, { updatedAt: Date.now() });
    }

    return id;
  },
});

/**
 * Delete a stop (keeps the path point as a waypoint)
 */
export const remove = mutation({
  args: { id: v.id("stops") },
  handler: async (ctx, args) => {
    const stop = await ctx.db.get(args.id);
    if (!stop) {
      throw new Error(`Stop ${args.id} not found`);
    }

    // Remove the stop reference from the path point
    await ctx.db.patch(stop.pathPointId, { stopId: undefined });

    // Delete the stop
    await ctx.db.delete(args.id);

    // Update tour's updatedAt
    await ctx.db.patch(stop.tourId, { updatedAt: Date.now() });

    return { deleted: true, pathPointPreserved: true };
  },
});

/**
 * Delete a stop AND its path point
 */
export const removeWithPathPoint = mutation({
  args: { id: v.id("stops") },
  handler: async (ctx, args) => {
    const stop = await ctx.db.get(args.id);
    if (!stop) {
      throw new Error(`Stop ${args.id} not found`);
    }

    // Delete the stop
    await ctx.db.delete(args.id);

    // Delete the path point
    await ctx.db.delete(stop.pathPointId);

    // Update tour's updatedAt
    await ctx.db.patch(stop.tourId, { updatedAt: Date.now() });

    return { deleted: true, pathPointDeleted: true };
  },
});

/**
 * Add an external link to a stop
 */
export const addExternalLink = mutation({
  args: {
    id: v.id("stops"),
    label: v.string(),
    url: v.string(),
  },
  handler: async (ctx, args) => {
    const stop = await ctx.db.get(args.id);
    if (!stop) {
      throw new Error(`Stop ${args.id} not found`);
    }

    const currentLinks = stop.externalLinks ?? [];

    await ctx.db.patch(args.id, {
      externalLinks: [...currentLinks, { label: args.label, url: args.url }],
      updatedAt: Date.now(),
    });

    return args.id;
  },
});

/**
 * Remove an external link from a stop by index
 */
export const removeExternalLink = mutation({
  args: {
    id: v.id("stops"),
    linkIndex: v.number(),
  },
  handler: async (ctx, args) => {
    const stop = await ctx.db.get(args.id);
    if (!stop) {
      throw new Error(`Stop ${args.id} not found`);
    }

    const currentLinks = stop.externalLinks ?? [];
    if (args.linkIndex < 0 || args.linkIndex >= currentLinks.length) {
      throw new Error(`Invalid link index ${args.linkIndex}`);
    }

    const newLinks = currentLinks.filter((_, i) => i !== args.linkIndex);

    await ctx.db.patch(args.id, {
      externalLinks: newLinks.length > 0 ? newLinks : undefined,
      updatedAt: Date.now(),
    });

    return args.id;
  },
});

/**
 * Add a notable person to a stop
 */
export const addNotablePerson = mutation({
  args: {
    id: v.id("stops"),
    name: v.string(),
  },
  handler: async (ctx, args) => {
    const stop = await ctx.db.get(args.id);
    if (!stop) {
      throw new Error(`Stop ${args.id} not found`);
    }

    const currentPeople = stop.notablePeople ?? [];

    // Avoid duplicates
    if (currentPeople.includes(args.name)) {
      return args.id;
    }

    await ctx.db.patch(args.id, {
      notablePeople: [...currentPeople, args.name],
      updatedAt: Date.now(),
    });

    return args.id;
  },
});

/**
 * Remove a notable person from a stop
 */
export const removeNotablePerson = mutation({
  args: {
    id: v.id("stops"),
    name: v.string(),
  },
  handler: async (ctx, args) => {
    const stop = await ctx.db.get(args.id);
    if (!stop) {
      throw new Error(`Stop ${args.id} not found`);
    }

    const currentPeople = stop.notablePeople ?? [];
    const newPeople = currentPeople.filter((p) => p !== args.name);

    await ctx.db.patch(args.id, {
      notablePeople: newPeople.length > 0 ? newPeople : undefined,
      updatedAt: Date.now(),
    });

    return args.id;
  },
});
```

---

## Seed Data (Optional)

```typescript
// convex/seed.ts
// Run this manually via Convex dashboard or create a one-time mutation

import { mutation } from "./_generated/server";

/**
 * Seed the database with sample data for development
 * Run once via Convex dashboard: npx convex run seed:seedSampleData
 */
export const seedSampleData = mutation({
  args: {},
  handler: async (ctx) => {
    const now = Date.now();

    // Create a sample tour
    const tourId = await ctx.db.insert("tours", {
      youtubeVideoId: "SAMPLE_VIDEO_ID",
      title: "Sample Walking Tour: Bloomsbury Literary Walk",
      description:
        "A walking tour exploring the literary history of Bloomsbury, visiting former homes of famous writers and historic pubs.",
      neighborhoodsVisited: ["Bloomsbury", "Fitzrovia"],
      themes: ["Literary London", "Georgian Architecture", "Historic Pubs"],
      durationSeconds: 3600, // 1 hour
      createdAt: now,
      updatedAt: now,
    });

    // Create path points and stops
    const points = [
      { lat: 51.5194, lng: -0.127, timestamp: 0, stop: null },
      {
        lat: 51.518,
        lng: -0.126,
        timestamp: 120,
        stop: {
          title: "The British Museum",
          description: "One of the world's greatest museums, founded in 1753.",
          category: "museum" as const,
          historicalPeriod: "Georgian",
        },
      },
      { lat: 51.5175, lng: -0.125, timestamp: 300, stop: null },
      {
        lat: 51.5168,
        lng: -0.1245,
        timestamp: 480,
        stop: {
          title: "The Museum Tavern",
          description:
            "Historic pub frequented by Karl Marx while researching Das Kapital at the British Museum.",
          category: "pub" as const,
          historicalPeriod: "Victorian",
          notablePeople: ["Karl Marx", "Arthur Conan Doyle"],
        },
      },
      { lat: 51.516, lng: -0.1235, timestamp: 720, stop: null },
      {
        lat: 51.5155,
        lng: -0.122,
        timestamp: 900,
        stop: {
          title: "Gordon Square",
          description:
            "Heart of the Bloomsbury Group, where Virginia Woolf and her siblings lived.",
          category: "landmark" as const,
          historicalPeriod: "Edwardian",
          notablePeople: ["Virginia Woolf", "Vanessa Bell", "Lytton Strachey"],
        },
      },
    ];

    for (let i = 0; i < points.length; i++) {
      const point = points[i];

      const pathPointId = await ctx.db.insert("pathPoints", {
        tourId,
        lat: point.lat,
        lng: point.lng,
        timestamp: point.timestamp,
        sortOrder: i,
        createdAt: now,
      });

      if (point.stop) {
        const stopId = await ctx.db.insert("stops", {
          tourId,
          pathPointId,
          title: point.stop.title,
          description: point.stop.description,
          category: point.stop.category,
          historicalPeriod: point.stop.historicalPeriod,
          notablePeople: point.stop.notablePeople,
          createdAt: now,
          updatedAt: now,
        });

        await ctx.db.patch(pathPointId, { stopId });
      }
    }

    return { tourId, pointsCreated: points.length };
  },
});
```

---

## Index Usage Reference

### Tours Table

- `by_created`: List tours sorted by creation date
- `by_youtube_id`: Find tour by YouTube video ID (prevent duplicates)

### PathPoints Table

- `by_tour`: Get all points for a tour (unordered)
- `by_tour_and_order`: Get all points for a tour ordered by sortOrder (primary query)
- `by_tour_and_timestamp`: Get points ordered by video timestamp (for time-based queries)

### Stops Table

- `by_tour`: Get all stops for a tour
- `by_path_point`: Find stop by its path point ID

---

## Convex Configuration

```json
// convex.json
{
  "functions": "convex/"
}
```

---

## Environment Variables

The Convex deployment URL will be automatically configured when you run `npx convex dev`. The following will be added to your `.env.local`:

```
CONVEX_URL=https://your-deployment.convex.cloud
```

No additional environment variables are needed for Convex itself.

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

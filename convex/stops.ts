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

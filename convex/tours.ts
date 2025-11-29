import { v } from "convex/values";
import { mutation, query } from "./_generated/server";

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

    // Enrich stops with coordinates from their path points
    const stopsWithCoordinates = await Promise.all(
      stops.map(async (stop) => {
        const pathPoint = await ctx.db.get(stop.pathPointId);
        return {
          ...stop,
          lat: pathPoint?.lat ?? 0,
          lng: pathPoint?.lng ?? 0,
          timestamp: pathPoint?.timestamp ?? 0,
        };
      })
    );

    // Sort stops by timestamp
    stopsWithCoordinates.sort((a, b) => a.timestamp - b.timestamp);

    return {
      tour,
      pathPoints,
      stops: stopsWithCoordinates,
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
        ? { lat: pathPoints[index].lat, lng: pathPoints[index].lng }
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

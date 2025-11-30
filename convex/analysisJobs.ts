import { mutation, query } from "./_generated/server";
import { v } from "convex/values";
import {
  analysisJobStatusValidator,
  suggestionValidator,
  suggestionReviewStatusValidator,
  stopCategoryValidator,
} from "./schema";

// ============================================================================
// QUERIES
// ============================================================================

/**
 * Get a single analysis job by ID
 */
export const get = query({
  args: { id: v.id("analysisJobs") },
  handler: async (ctx, args) => {
    return await ctx.db.get(args.id);
  },
});

/**
 * Get the latest analysis job for a tour
 */
export const getByTour = query({
  args: { tourId: v.id("tours") },
  handler: async (ctx, args) => {
    return await ctx.db
      .query("analysisJobs")
      .withIndex("by_tour", (q) => q.eq("tourId", args.tourId))
      .order("desc")
      .first();
  },
});

/**
 * Get all analysis jobs for a tour (history)
 */
export const listByTour = query({
  args: { tourId: v.id("tours") },
  handler: async (ctx, args) => {
    return await ctx.db
      .query("analysisJobs")
      .withIndex("by_tour", (q) => q.eq("tourId", args.tourId))
      .order("desc")
      .collect();
  },
});

// ============================================================================
// MUTATIONS
// ============================================================================

/**
 * Create a new analysis job
 */
export const create = mutation({
  args: {
    tourId: v.id("tours"),
    youtubeVideoId: v.string(),
  },
  handler: async (ctx, args) => {
    const now = Date.now();

    // Verify tour exists
    const tour = await ctx.db.get(args.tourId);
    if (!tour) {
      throw new Error(`Tour ${args.tourId} not found`);
    }

    const jobId = await ctx.db.insert("analysisJobs", {
      tourId: args.tourId,
      youtubeVideoId: args.youtubeVideoId,
      status: "pending",
      createdAt: now,
      updatedAt: now,
    });

    return jobId;
  },
});

/**
 * Update job status
 */
export const updateStatus = mutation({
  args: {
    id: v.id("analysisJobs"),
    status: analysisJobStatusValidator,
    error: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const job = await ctx.db.get(args.id);
    if (!job) {
      throw new Error(`Analysis job ${args.id} not found`);
    }

    await ctx.db.patch(args.id, {
      status: args.status,
      error: args.error,
      updatedAt: Date.now(),
    });

    return args.id;
  },
});

/**
 * Store transcript data
 */
export const updateTranscript = mutation({
  args: {
    id: v.id("analysisJobs"),
    transcript: v.string(),
  },
  handler: async (ctx, args) => {
    const job = await ctx.db.get(args.id);
    if (!job) {
      throw new Error(`Analysis job ${args.id} not found`);
    }

    await ctx.db.patch(args.id, {
      transcript: args.transcript,
      updatedAt: Date.now(),
    });

    return args.id;
  },
});

/**
 * Store AI analysis results
 */
export const updateSuggestions = mutation({
  args: {
    id: v.id("analysisJobs"),
    suggestions: v.array(suggestionValidator),
  },
  handler: async (ctx, args) => {
    const job = await ctx.db.get(args.id);
    if (!job) {
      throw new Error(`Analysis job ${args.id} not found`);
    }

    await ctx.db.patch(args.id, {
      suggestions: args.suggestions,
      updatedAt: Date.now(),
    });

    return args.id;
  },
});

/**
 * Update a single suggestion's review status
 */
export const updateSuggestionReview = mutation({
  args: {
    jobId: v.id("analysisJobs"),
    suggestionId: v.string(),
    reviewStatus: suggestionReviewStatusValidator,
    // Optional modifications (for "modified" status)
    modifications: v.optional(
      v.object({
        placeName: v.optional(v.string()),
        lat: v.optional(v.number()),
        lng: v.optional(v.number()),
        title: v.optional(v.string()),
        description: v.optional(v.string()),
        category: v.optional(stopCategoryValidator),
        historicalPeriod: v.optional(v.string()),
        notablePeople: v.optional(v.array(v.string())),
      })
    ),
  },
  handler: async (ctx, args) => {
    const job = await ctx.db.get(args.jobId);
    if (!job) {
      throw new Error(`Analysis job ${args.jobId} not found`);
    }

    if (!job.suggestions) {
      throw new Error("No suggestions to update");
    }

    const updatedSuggestions = job.suggestions.map((s) => {
      if (s.id !== args.suggestionId) return s;

      const updated = { ...s, reviewStatus: args.reviewStatus };

      // Apply modifications if provided
      if (args.modifications) {
        if (args.modifications.placeName !== undefined) {
          updated.placeName = args.modifications.placeName;
        }
        if (args.modifications.lat !== undefined) {
          updated.lat = args.modifications.lat;
        }
        if (args.modifications.lng !== undefined) {
          updated.lng = args.modifications.lng;
        }
        if (args.modifications.title !== undefined) {
          updated.title = args.modifications.title;
        }
        if (args.modifications.description !== undefined) {
          updated.description = args.modifications.description;
        }
        if (args.modifications.category !== undefined) {
          updated.category = args.modifications.category;
        }
        if (args.modifications.historicalPeriod !== undefined) {
          updated.historicalPeriod = args.modifications.historicalPeriod;
        }
        if (args.modifications.notablePeople !== undefined) {
          updated.notablePeople = args.modifications.notablePeople;
        }
      }

      return updated;
    });

    await ctx.db.patch(args.jobId, {
      suggestions: updatedSuggestions,
      updatedAt: Date.now(),
    });

    return args.jobId;
  },
});

/**
 * Bulk update review status for multiple suggestions
 */
export const bulkUpdateReviewStatus = mutation({
  args: {
    jobId: v.id("analysisJobs"),
    suggestionIds: v.array(v.string()),
    reviewStatus: suggestionReviewStatusValidator,
  },
  handler: async (ctx, args) => {
    const job = await ctx.db.get(args.jobId);
    if (!job) {
      throw new Error(`Analysis job ${args.jobId} not found`);
    }

    if (!job.suggestions) {
      throw new Error("No suggestions to update");
    }

    const idsToUpdate = new Set(args.suggestionIds);
    const updatedSuggestions = job.suggestions.map((s) => {
      if (idsToUpdate.has(s.id)) {
        return { ...s, reviewStatus: args.reviewStatus };
      }
      return s;
    });

    await ctx.db.patch(args.jobId, {
      suggestions: updatedSuggestions,
      updatedAt: Date.now(),
    });

    return args.jobId;
  },
});

/**
 * Commit all approved suggestions to path points and stops
 */
export const commitApproved = mutation({
  args: { jobId: v.id("analysisJobs") },
  handler: async (ctx, args) => {
    const job = await ctx.db.get(args.jobId);
    if (!job) {
      throw new Error(`Analysis job ${args.jobId} not found`);
    }

    if (!job.suggestions) {
      throw new Error("No suggestions to commit");
    }

    const approved = job.suggestions.filter(
      (s) =>
        (s.reviewStatus === "approved" || s.reviewStatus === "modified") &&
        s.lat !== undefined &&
        s.lng !== undefined
    );

    if (approved.length === 0) {
      throw new Error("No approved suggestions with valid coordinates");
    }

    // Sort by timestamp
    const sorted = [...approved].sort(
      (a, b) => a.timestampSeconds - b.timestampSeconds
    );

    const now = Date.now();

    // Get the highest current sortOrder
    const existingPoint = await ctx.db
      .query("pathPoints")
      .withIndex("by_tour_and_order", (q) => q.eq("tourId", job.tourId))
      .order("desc")
      .first();

    let sortOrder = existingPoint ? existingPoint.sortOrder + 1 : 0;

    const created = {
      pathPoints: 0,
      stops: 0,
    };

    for (const suggestion of sorted) {
      // Create path point
      const pathPointId = await ctx.db.insert("pathPoints", {
        tourId: job.tourId,
        lat: suggestion.lat!,
        lng: suggestion.lng!,
        timestamp: suggestion.timestampSeconds,
        sortOrder,
        createdAt: now,
      });

      created.pathPoints++;
      sortOrder++;

      // If it's a stop, create the stop record
      if (suggestion.type === "stop" && suggestion.title) {
        const stopId = await ctx.db.insert("stops", {
          tourId: job.tourId,
          pathPointId,
          title: suggestion.title,
          description: suggestion.description,
          category: suggestion.category ?? "landmark",
          historicalPeriod: suggestion.historicalPeriod,
          notablePeople: suggestion.notablePeople,
          createdAt: now,
          updatedAt: now,
        });

        // Link path point to stop
        await ctx.db.patch(pathPointId, { stopId });
        created.stops++;
      }
    }

    // Update job status to committed
    await ctx.db.patch(args.jobId, {
      status: "committed",
      updatedAt: now,
    });

    // Update tour's updatedAt
    await ctx.db.patch(job.tourId, { updatedAt: now });

    return created;
  },
});

/**
 * Delete an analysis job
 */
export const remove = mutation({
  args: { id: v.id("analysisJobs") },
  handler: async (ctx, args) => {
    const job = await ctx.db.get(args.id);
    if (!job) {
      throw new Error(`Analysis job ${args.id} not found`);
    }

    await ctx.db.delete(args.id);

    return { deleted: true };
  },
});

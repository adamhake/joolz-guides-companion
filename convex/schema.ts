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

export const analysisJobStatusValidator = v.union(
  v.literal("pending"),
  v.literal("fetching_transcript"),
  v.literal("analyzing"),
  v.literal("geocoding"),
  v.literal("ready_for_review"),
  v.literal("committed"),
  v.literal("failed")
);

export const geocodeStatusValidator = v.union(
  v.literal("pending"),
  v.literal("success"),
  v.literal("ambiguous"),
  v.literal("failed")
);

export const suggestionReviewStatusValidator = v.union(
  v.literal("pending"),
  v.literal("approved"),
  v.literal("rejected"),
  v.literal("modified")
);

export const suggestionValidator = v.object({
  id: v.string(),
  type: v.union(v.literal("stop"), v.literal("pathPoint")),
  placeName: v.string(),
  lat: v.optional(v.number()),
  lng: v.optional(v.number()),
  geocodeConfidence: v.optional(v.number()),
  geocodeStatus: geocodeStatusValidator,
  alternativeLocations: v.optional(
    v.array(
      v.object({
        lat: v.number(),
        lng: v.number(),
        name: v.string(),
      })
    )
  ),
  timestampSeconds: v.number(),
  transcriptExcerpt: v.optional(v.string()),
  title: v.optional(v.string()),
  description: v.optional(v.string()),
  category: v.optional(stopCategoryValidator),
  historicalPeriod: v.optional(v.string()),
  notablePeople: v.optional(v.array(v.string())),
  reviewStatus: suggestionReviewStatusValidator,
});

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

  analysisJobs: defineTable({
    tourId: v.id("tours"),

    // Job status
    status: analysisJobStatusValidator,

    // Source data
    youtubeVideoId: v.string(),
    transcript: v.optional(v.string()),

    // Results
    suggestions: v.optional(v.array(suggestionValidator)),

    // Error tracking
    error: v.optional(v.string()),

    // System
    createdAt: v.number(),
    updatedAt: v.number(),
  })
    .index("by_tour", ["tourId"])
    .index("by_status", ["status"]),
});

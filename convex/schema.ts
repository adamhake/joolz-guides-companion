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

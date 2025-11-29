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

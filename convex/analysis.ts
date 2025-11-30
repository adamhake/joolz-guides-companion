"use node";

import { action } from "./_generated/server";
import { v } from "convex/values";
import { api } from "./_generated/api";
import { Id } from "./_generated/dataModel";
import { fetchYouTubeTranscript } from "./lib/youtubeTranscript";
import { analyzeTranscript } from "./lib/claude";
import { batchGeocodeWithContext } from "./lib/geocode";
import type { LocationSuggestion } from "./types";

// Return types for actions
type AnalysisResult =
  | {
      success: true;
      jobId: Id<"analysisJobs">;
      suggestionsCount: number;
      stopsCount: number;
      pathPointsCount: number;
    }
  | { success: false; jobId: Id<"analysisJobs">; error: string };

/**
 * Fetch YouTube transcript for a video
 */
export const fetchTranscript = action({
  args: { videoId: v.string() },
  handler: async (_, args) => {
    const result = await fetchYouTubeTranscript(args.videoId);

    if (!result) {
      return { success: false, error: "Failed to fetch transcript" };
    }

    return {
      success: true,
      transcript: result.text,
      segmentCount: result.segments.length,
    };
  },
});

/**
 * Analyze transcript with Claude AI
 */
export const analyzeWithAI = action({
  args: { transcript: v.string() },
  handler: async (_, args) => {
    const apiKey = process.env.ANTHROPIC_API_KEY;
    if (!apiKey) {
      return { success: false, error: "ANTHROPIC_API_KEY not configured" };
    }

    try {
      const suggestions = await analyzeTranscript(args.transcript, apiKey);
      return {
        success: true,
        suggestions,
        count: suggestions.length,
      };
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "AI analysis failed";
      return { success: false, error: message };
    }
  },
});

/**
 * Geocode suggestions using Mapbox
 */
export const geocodeSuggestions = action({
  args: {
    suggestions: v.array(
      v.object({
        placeName: v.string(),
        timestampSeconds: v.number(),
      })
    ),
  },
  handler: async (_, args) => {
    const accessToken = process.env.MAPBOX_SECRET_TOKEN;
    if (!accessToken) {
      return { success: false, error: "MAPBOX_SECRET_TOKEN not configured" };
    }

    try {
      const results = await batchGeocodeWithContext(
        args.suggestions,
        accessToken
      );

      // Convert Map to plain object for Convex
      const resultsObj: Record<
        string,
        {
          lat?: number;
          lng?: number;
          confidence?: number;
          status: string;
        }
      > = {};
      for (const [key, value] of results.entries()) {
        resultsObj[key] = value;
      }

      return {
        success: true,
        results: resultsObj,
        geocoded: Array.from(results.values()).filter(
          (r) => r.status === "success"
        ).length,
        ambiguous: Array.from(results.values()).filter(
          (r) => r.status === "ambiguous"
        ).length,
        failed: Array.from(results.values()).filter(
          (r) => r.status === "failed"
        ).length,
      };
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "Geocoding failed";
      return { success: false, error: message };
    }
  },
});

/**
 * Full analysis pipeline - orchestrates transcript fetch, AI analysis, and geocoding
 */
export const startAnalysis = action({
  args: { tourId: v.id("tours") },
  handler: async (ctx, args): Promise<AnalysisResult> => {
    // Get the tour to get the YouTube video ID
    const tour = await ctx.runQuery(api.tours.get, { id: args.tourId });
    if (!tour) {
      throw new Error("Tour not found");
    }

    // Create the analysis job
    const jobId = await ctx.runMutation(api.analysisJobs.create, {
      tourId: args.tourId,
      youtubeVideoId: tour.youtubeVideoId,
    });

    try {
      // Step 1: Fetch transcript
      await ctx.runMutation(api.analysisJobs.updateStatus, {
        id: jobId,
        status: "fetching_transcript",
      });

      const transcriptResult = await fetchYouTubeTranscript(
        tour.youtubeVideoId
      );

      if (!transcriptResult) {
        await ctx.runMutation(api.analysisJobs.updateStatus, {
          id: jobId,
          status: "failed",
          error: "Failed to fetch transcript. Try pasting it manually.",
        });
        return { success: false, jobId, error: "Transcript fetch failed" };
      }

      // Store transcript
      await ctx.runMutation(api.analysisJobs.updateTranscript, {
        id: jobId,
        transcript: transcriptResult.text,
      });

      // Step 2: AI Analysis
      await ctx.runMutation(api.analysisJobs.updateStatus, {
        id: jobId,
        status: "analyzing",
      });

      const apiKey = process.env.ANTHROPIC_API_KEY;
      if (!apiKey) {
        await ctx.runMutation(api.analysisJobs.updateStatus, {
          id: jobId,
          status: "failed",
          error: "ANTHROPIC_API_KEY not configured",
        });
        return { success: false, jobId, error: "API key not configured" };
      }

      let suggestions: LocationSuggestion[];
      try {
        suggestions = await analyzeTranscript(transcriptResult.text, apiKey);
      } catch (error) {
        const message =
          error instanceof Error ? error.message : "AI analysis failed";
        await ctx.runMutation(api.analysisJobs.updateStatus, {
          id: jobId,
          status: "failed",
          error: message,
        });
        return { success: false, jobId, error: message };
      }

      if (suggestions.length === 0) {
        await ctx.runMutation(api.analysisJobs.updateStatus, {
          id: jobId,
          status: "failed",
          error: "No locations found in transcript",
        });
        return { success: false, jobId, error: "No locations found" };
      }

      // Step 3: Geocoding
      await ctx.runMutation(api.analysisJobs.updateStatus, {
        id: jobId,
        status: "geocoding",
      });

      const accessToken = process.env.MAPBOX_SECRET_TOKEN;
      if (!accessToken) {
        // Continue without geocoding - user can add coordinates manually
        console.warn("MAPBOX_SECRET_TOKEN not configured, skipping geocoding");
      } else {
        // Geocode all suggestions
        const locationsToGeocode = suggestions.map((s) => ({
          placeName: s.placeName,
          timestampSeconds: s.timestampSeconds,
        }));

        const geocodeResults = await batchGeocodeWithContext(
          locationsToGeocode,
          accessToken
        );

        // Update suggestions with geocode results
        suggestions = suggestions.map((s) => {
          const result = geocodeResults.get(s.placeName);
          if (!result) return s;

          return {
            ...s,
            lat: result.lat,
            lng: result.lng,
            geocodeConfidence: result.confidence,
            geocodeStatus: result.status as
              | "success"
              | "ambiguous"
              | "failed"
              | "pending",
            alternativeLocations: result.alternatives,
          };
        });
      }

      // Save suggestions
      await ctx.runMutation(api.analysisJobs.updateSuggestions, {
        id: jobId,
        suggestions,
      });

      // Mark as ready for review
      await ctx.runMutation(api.analysisJobs.updateStatus, {
        id: jobId,
        status: "ready_for_review",
      });

      return {
        success: true,
        jobId,
        suggestionsCount: suggestions.length,
        stopsCount: suggestions.filter((s) => s.type === "stop").length,
        pathPointsCount: suggestions.filter((s) => s.type === "pathPoint")
          .length,
      };
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "Analysis failed";
      await ctx.runMutation(api.analysisJobs.updateStatus, {
        id: jobId,
        status: "failed",
        error: message,
      });
      return { success: false, jobId, error: message };
    }
  },
});

/**
 * Analyze a manually pasted transcript
 */
export const analyzeManualTranscript = action({
  args: {
    tourId: v.id("tours"),
    transcript: v.string(),
  },
  handler: async (ctx, args): Promise<AnalysisResult> => {
    // Get the tour
    const tour = await ctx.runQuery(api.tours.get, { id: args.tourId });
    if (!tour) {
      throw new Error("Tour not found");
    }

    // Create the analysis job
    const jobId = await ctx.runMutation(api.analysisJobs.create, {
      tourId: args.tourId,
      youtubeVideoId: tour.youtubeVideoId,
    });

    try {
      // Store transcript
      await ctx.runMutation(api.analysisJobs.updateTranscript, {
        id: jobId,
        transcript: args.transcript,
      });

      // AI Analysis
      await ctx.runMutation(api.analysisJobs.updateStatus, {
        id: jobId,
        status: "analyzing",
      });

      const apiKey = process.env.ANTHROPIC_API_KEY;
      if (!apiKey) {
        await ctx.runMutation(api.analysisJobs.updateStatus, {
          id: jobId,
          status: "failed",
          error: "ANTHROPIC_API_KEY not configured",
        });
        return { success: false, jobId, error: "API key not configured" };
      }

      let suggestions: LocationSuggestion[];
      try {
        suggestions = await analyzeTranscript(args.transcript, apiKey);
      } catch (error) {
        const message =
          error instanceof Error ? error.message : "AI analysis failed";
        await ctx.runMutation(api.analysisJobs.updateStatus, {
          id: jobId,
          status: "failed",
          error: message,
        });
        return { success: false, jobId, error: message };
      }

      if (suggestions.length === 0) {
        await ctx.runMutation(api.analysisJobs.updateStatus, {
          id: jobId,
          status: "failed",
          error: "No locations found in transcript",
        });
        return { success: false, jobId, error: "No locations found" };
      }

      // Geocoding
      await ctx.runMutation(api.analysisJobs.updateStatus, {
        id: jobId,
        status: "geocoding",
      });

      const accessToken = process.env.MAPBOX_SECRET_TOKEN;
      if (accessToken) {
        const locationsToGeocode = suggestions.map((s) => ({
          placeName: s.placeName,
          timestampSeconds: s.timestampSeconds,
        }));

        const geocodeResults = await batchGeocodeWithContext(
          locationsToGeocode,
          accessToken
        );

        suggestions = suggestions.map((s) => {
          const result = geocodeResults.get(s.placeName);
          if (!result) return s;

          return {
            ...s,
            lat: result.lat,
            lng: result.lng,
            geocodeConfidence: result.confidence,
            geocodeStatus: result.status as
              | "success"
              | "ambiguous"
              | "failed"
              | "pending",
            alternativeLocations: result.alternatives,
          };
        });
      }

      // Save suggestions
      await ctx.runMutation(api.analysisJobs.updateSuggestions, {
        id: jobId,
        suggestions,
      });

      // Mark as ready for review
      await ctx.runMutation(api.analysisJobs.updateStatus, {
        id: jobId,
        status: "ready_for_review",
      });

      return {
        success: true,
        jobId,
        suggestionsCount: suggestions.length,
        stopsCount: suggestions.filter((s) => s.type === "stop").length,
        pathPointsCount: suggestions.filter((s) => s.type === "pathPoint")
          .length,
      };
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "Analysis failed";
      await ctx.runMutation(api.analysisJobs.updateStatus, {
        id: jobId,
        status: "failed",
        error: message,
      });
      return { success: false, jobId, error: message };
    }
  },
});

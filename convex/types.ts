import { Id } from "./_generated/dataModel";

export type TourId = Id<"tours">;
export type PathPointId = Id<"pathPoints">;
export type StopId = Id<"stops">;
export type AnalysisJobId = Id<"analysisJobs">;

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

// Analysis Job types
export type AnalysisJobStatus =
  | "pending"
  | "fetching_transcript"
  | "analyzing"
  | "geocoding"
  | "ready_for_review"
  | "committed"
  | "failed";

export type GeocodeStatus = "pending" | "success" | "ambiguous" | "failed";

export type SuggestionReviewStatus =
  | "pending"
  | "approved"
  | "rejected"
  | "modified";

export type SuggestionType = "stop" | "pathPoint";

export interface AlternativeLocation {
  lat: number;
  lng: number;
  name: string;
}

export interface LocationSuggestion {
  id: string;
  type: SuggestionType;
  placeName: string;
  lat?: number;
  lng?: number;
  geocodeConfidence?: number;
  geocodeStatus: GeocodeStatus;
  alternativeLocations?: AlternativeLocation[];
  timestampSeconds: number;
  transcriptExcerpt?: string;
  title?: string;
  description?: string;
  category?: StopCategory;
  historicalPeriod?: string;
  notablePeople?: string[];
  reviewStatus: SuggestionReviewStatus;
}

// Re-export for convenience in frontend
export type { Id } from "./_generated/dataModel";

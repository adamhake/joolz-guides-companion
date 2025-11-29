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

import {
  Beer,
  Landmark,
  Home,
  Trees,
  Church,
  Building2,
  ShoppingBag,
  Utensils,
  Drama,
  MapPin,
  type LucideIcon,
} from "lucide-react";

import type { StopCategory } from "../../convex/types";

export interface StopCategoryConfig {
  color: string;
  icon: LucideIcon;
  label: string;
  emoji: string;
}

export const stopCategoryConfig: Record<StopCategory, StopCategoryConfig> = {
  pub: {
    color: "#B45309",
    icon: Beer,
    label: "Pub",
    emoji: "🍺",
  },
  landmark: {
    color: "#1D4ED8",
    icon: Landmark,
    label: "Landmark",
    emoji: "🏛️",
  },
  residence: {
    color: "#7C3AED",
    icon: Home,
    label: "Historic Residence",
    emoji: "🏠",
  },
  park: {
    color: "#15803D",
    icon: Trees,
    label: "Park",
    emoji: "🌳",
  },
  church: {
    color: "#71717A",
    icon: Church,
    label: "Church",
    emoji: "⛪",
  },
  museum: {
    color: "#B91C1C",
    icon: Building2,
    label: "Museum",
    emoji: "🏛️",
  },
  shop: {
    color: "#EA580C",
    icon: ShoppingBag,
    label: "Shop",
    emoji: "🛍️",
  },
  restaurant: {
    color: "#DC2626",
    icon: Utensils,
    label: "Restaurant",
    emoji: "🍽️",
  },
  theater: {
    color: "#9333EA",
    icon: Drama,
    label: "Theatre",
    emoji: "🎭",
  },
  other: {
    color: "#6B7280",
    icon: MapPin,
    label: "Point of Interest",
    emoji: "📍",
  },
};

export function getStopCategoryConfig(
  category: StopCategory
): StopCategoryConfig {
  return stopCategoryConfig[category] || stopCategoryConfig.other;
}

export function getStopIcon(category: StopCategory): LucideIcon {
  return getStopCategoryConfig(category).icon;
}

export function getStopColor(category: StopCategory): string {
  return getStopCategoryConfig(category).color;
}

export function getStopLabel(category: StopCategory): string {
  return getStopCategoryConfig(category).label;
}

// All categories for use in forms/selects
export const allStopCategories: StopCategory[] = [
  "pub",
  "landmark",
  "residence",
  "park",
  "church",
  "museum",
  "shop",
  "restaurant",
  "theater",
  "other",
];

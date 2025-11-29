// Map configuration based on design brief

export const MAP_STYLE = "mapbox://styles/mapbox/light-v11";

// Default center: Central London (British Museum area)
export const DEFAULT_CENTER: [number, number] = [-0.127, 51.519];
export const DEFAULT_ZOOM = 14;

// Path styling
export const PATH_STYLES = {
  active: {
    color: "#1D4ED8",
    width: 4,
    opacity: 0.85,
  },
  static: {
    color: "#1D4ED8",
    width: 3,
    opacity: 0.6,
  },
  future: {
    color: "#9CA3AF",
    width: 2,
    opacity: 0.4,
    dasharray: [2, 2],
  },
} as const;

// Current position marker
export const CURRENT_POSITION_STYLE = {
  color: "#DC2626",
  innerSize: 12,
  outerSize: 20,
  pulseOpacity: 0.3,
} as const;

// Stop marker sizing
export const MARKER_SIZES = {
  default: 32,
  selected: 40,
  icon: 16,
} as const;

// Map bounds padding for fitting routes
export const FIT_BOUNDS_PADDING = {
  top: 50,
  bottom: 50,
  left: 50,
  right: 50,
} as const;

// Helper to get Mapbox line-paint properties
export function getPathPaint(type: "active" | "static" | "future") {
  const style = PATH_STYLES[type];
  return {
    "line-color": style.color,
    "line-width": style.width,
    "line-opacity": style.opacity,
    ...(type === "future" && {
      "line-dasharray": PATH_STYLES.future.dasharray,
    }),
  };
}

// Helper to get Mapbox line-layout properties
export function getPathLayout() {
  return {
    "line-join": "round" as const,
    "line-cap": "round" as const,
  };
}

import { useMemo } from "react";
import { Source, Layer } from "react-map-gl/mapbox";
import { PATH_STYLES, getPathLayout } from "@/lib/map-config";

interface PathPoint {
  lat: number;
  lng: number;
  timestamp: number;
}

interface AnimatedPathProps {
  pathPoints: PathPoint[];
  currentTime: number;
  showFuturePath?: boolean;
}

/**
 * Interpolates the current position along the path based on video time
 */
function interpolatePosition(
  pathPoints: PathPoint[],
  currentTime: number
): { lat: number; lng: number } | null {
  if (pathPoints.length === 0) return null;
  if (pathPoints.length === 1)
    return { lat: pathPoints[0].lat, lng: pathPoints[0].lng };

  // Find the two points we're between
  const sortedPoints = [...pathPoints].sort(
    (a, b) => a.timestamp - b.timestamp
  );

  // Before first point
  if (currentTime <= sortedPoints[0].timestamp) {
    return { lat: sortedPoints[0].lat, lng: sortedPoints[0].lng };
  }

  // After last point
  if (currentTime >= sortedPoints[sortedPoints.length - 1].timestamp) {
    const last = sortedPoints[sortedPoints.length - 1];
    return { lat: last.lat, lng: last.lng };
  }

  // Find the segment we're in
  for (let i = 0; i < sortedPoints.length - 1; i++) {
    const current = sortedPoints[i];
    const next = sortedPoints[i + 1];

    if (currentTime >= current.timestamp && currentTime <= next.timestamp) {
      const progress =
        (currentTime - current.timestamp) /
        (next.timestamp - current.timestamp);

      return {
        lat: current.lat + (next.lat - current.lat) * progress,
        lng: current.lng + (next.lng - current.lng) * progress,
      };
    }
  }

  return null;
}

export function AnimatedPath({
  pathPoints,
  currentTime,
  showFuturePath = true,
}: AnimatedPathProps) {
  // Calculate the walked path up to current time
  const { walkedCoordinates, futureCoordinates } = useMemo(() => {
    if (pathPoints.length === 0) {
      return {
        walkedCoordinates: [],
        futureCoordinates: [],
        currentPosition: null,
      };
    }

    const sorted = [...pathPoints].sort((a, b) => a.timestamp - b.timestamp);
    const walked: Array<{ lat: number; lng: number }> = [];
    const future: Array<{ lat: number; lng: number }> = [];

    // Get all points up to current time
    for (const point of sorted) {
      if (point.timestamp <= currentTime) {
        walked.push({ lat: point.lat, lng: point.lng });
      } else {
        future.push({ lat: point.lat, lng: point.lng });
      }
    }

    // Interpolate current position
    const interpolated = interpolatePosition(sorted, currentTime);

    // Add interpolated point to walked path if we're between points
    if (interpolated && walked.length > 0) {
      const lastWalked = walked[walked.length - 1];
      // Only add if it's different from the last point
      if (
        Math.abs(interpolated.lat - lastWalked.lat) > 0.00001 ||
        Math.abs(interpolated.lng - lastWalked.lng) > 0.00001
      ) {
        walked.push(interpolated);
      }
    }

    // Prepend interpolated point to future path
    if (interpolated && future.length > 0) {
      future.unshift(interpolated);
    }

    return {
      walkedCoordinates: walked,
      futureCoordinates: future,
      currentPosition: interpolated,
    };
  }, [pathPoints, currentTime]);

  const walkedGeojson: GeoJSON.Feature<GeoJSON.LineString> | null =
    walkedCoordinates.length >= 2
      ? {
          type: "Feature",
          properties: {},
          geometry: {
            type: "LineString",
            coordinates: walkedCoordinates.map((c) => [c.lng, c.lat]),
          },
        }
      : null;

  const futureGeojson: GeoJSON.Feature<GeoJSON.LineString> | null =
    futureCoordinates.length >= 2
      ? {
          type: "Feature",
          properties: {},
          geometry: {
            type: "LineString",
            coordinates: futureCoordinates.map((c) => [c.lng, c.lat]),
          },
        }
      : null;

  return (
    <>
      {/* Future path (dashed, faded) */}
      {showFuturePath && futureGeojson && (
        <Source id="future-path" type="geojson" data={futureGeojson}>
          <Layer
            id="future-path-line"
            type="line"
            paint={{
              "line-color": PATH_STYLES.future.color,
              "line-width": PATH_STYLES.future.width,
              "line-opacity": PATH_STYLES.future.opacity,
              "line-dasharray": [2, 2],
            }}
            layout={getPathLayout()}
          />
        </Source>
      )}

      {/* Walked path (solid, prominent) */}
      {walkedGeojson && (
        <Source id="walked-path" type="geojson" data={walkedGeojson}>
          <Layer
            id="walked-path-line"
            type="line"
            paint={{
              "line-color": PATH_STYLES.active.color,
              "line-width": PATH_STYLES.active.width,
              "line-opacity": PATH_STYLES.active.opacity,
            }}
            layout={getPathLayout()}
          />
        </Source>
      )}
    </>
  );
}

// Export the interpolation function for use in other components
export { interpolatePosition };

import { Source, Layer } from "react-map-gl/mapbox";
import { PATH_STYLES, getPathLayout } from "@/lib/map-config";

interface Coordinate {
  lat: number;
  lng: number;
}

interface StaticPathProps {
  coordinates: Coordinate[];
  variant?: "active" | "static" | "future";
}

export function StaticPath({
  coordinates,
  variant = "static",
}: StaticPathProps) {
  if (coordinates.length < 2) return null;

  const style = PATH_STYLES[variant];

  const geojson: GeoJSON.Feature<GeoJSON.LineString> = {
    type: "Feature",
    properties: {},
    geometry: {
      type: "LineString",
      coordinates: coordinates.map((c) => [c.lng, c.lat]),
    },
  };

  return (
    <Source id={`path-${variant}`} type="geojson" data={geojson}>
      <Layer
        id={`path-line-${variant}`}
        type="line"
        paint={{
          "line-color": style.color,
          "line-width": style.width,
          "line-opacity": style.opacity,
          ...(variant === "future" && { "line-dasharray": [2, 2] }),
        }}
        layout={getPathLayout()}
      />
    </Source>
  );
}

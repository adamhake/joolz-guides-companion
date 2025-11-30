import { clientEnv } from "@/config/env";
import {
  DEFAULT_CENTER,
  DEFAULT_ZOOM,
  FIT_BOUNDS_PADDING,
  MAP_STYLE,
} from "@/lib/map-config";
import type { LngLatBoundsLike } from "mapbox-gl";
import "mapbox-gl/dist/mapbox-gl.css";
import { useCallback, useEffect, useRef, useState } from "react";
import Map, { NavigationControl, type MapRef } from "react-map-gl/mapbox";

interface Coordinate {
  lat: number;
  lng: number;
}

interface TourMapProps {
  children?: React.ReactNode;
  initialBounds?: LngLatBoundsLike;
  center?: Coordinate;
  zoom?: number;
  onMapClick?: (lat: number, lng: number) => void;
  interactive?: boolean;
  className?: string;
}

export function TourMap({
  children,
  initialBounds,
  center,
  zoom = DEFAULT_ZOOM,
  onMapClick,
  interactive = true,
  className = "",
}: TourMapProps) {
  const mapRef = useRef<MapRef>(null);
  const [isLoaded, setIsLoaded] = useState(false);

  const handleLoad = useCallback(() => {
    setIsLoaded(true);

    // Fit to bounds if provided
    if (initialBounds && mapRef.current) {
      mapRef.current.fitBounds(initialBounds, {
        padding: FIT_BOUNDS_PADDING,
        duration: 0,
      });
    }
  }, [initialBounds]);

  const handleClick = useCallback(
    (e: mapboxgl.MapLayerMouseEvent) => {
      if (onMapClick) {
        onMapClick(e.lngLat.lat, e.lngLat.lng);
      }
    },
    [onMapClick]
  );

  // Update bounds when they change
  useEffect(() => {
    if (isLoaded && initialBounds && mapRef.current) {
      mapRef.current.fitBounds(initialBounds, {
        padding: FIT_BOUNDS_PADDING,
        duration: 500,
      });
    }
  }, [initialBounds, isLoaded]);

  return (
    <div className={className} style={{ width: "100%", height: "100%" }}>
      <Map
        ref={mapRef}
        mapboxAccessToken={clientEnv.VITE_MAPBOX_TOKEN}
        initialViewState={{
          longitude: center?.lng ?? DEFAULT_CENTER[0],
          latitude: center?.lat ?? DEFAULT_CENTER[1],
          zoom,
        }}
        style={{ width: "100%", height: "100%" }}
        mapStyle={MAP_STYLE}
        onLoad={handleLoad}
        onClick={handleClick}
        interactive={interactive}
        dragRotate={false}
        pitchWithRotate={false}
        attributionControl={false}
        reuseMaps
      >
        <NavigationControl position="top-right" showCompass={false} />
        {isLoaded && children}
      </Map>
    </div>
  );
}

// Helper to calculate bounds from coordinates
export function calculateBounds(
  coordinates: Coordinate[]
): LngLatBoundsLike | undefined {
  if (coordinates.length === 0) return undefined;

  let minLng = coordinates[0].lng;
  let maxLng = coordinates[0].lng;
  let minLat = coordinates[0].lat;
  let maxLat = coordinates[0].lat;

  for (const coord of coordinates) {
    minLng = Math.min(minLng, coord.lng);
    maxLng = Math.max(maxLng, coord.lng);
    minLat = Math.min(minLat, coord.lat);
    maxLat = Math.max(maxLat, coord.lat);
  }

  // Add a small buffer
  const lngBuffer = (maxLng - minLng) * 0.1 || 0.005;
  const latBuffer = (maxLat - minLat) * 0.1 || 0.005;

  return [
    [minLng - lngBuffer, minLat - latBuffer],
    [maxLng + lngBuffer, maxLat + latBuffer],
  ];
}

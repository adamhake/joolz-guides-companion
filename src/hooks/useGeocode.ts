import { useState, useCallback } from "react";
import { clientEnv } from "@/config/env";

export interface GeocodeResult {
  lat: number;
  lng: number;
  placeName: string;
  confidence: number;
}

export interface GeocodeResponse {
  primary: GeocodeResult;
  alternatives: GeocodeResult[];
}

// Mapbox Geocoding API response type
interface MapboxFeature {
  center: [number, number];
  place_name: string;
  relevance?: number;
}

interface MapboxGeocodingResponse {
  features: MapboxFeature[];
}

// London bounding box for biasing results
const LONDON_BBOX = "-0.51,51.28,0.33,51.69";
const LONDON_CENTER = { lng: -0.127, lat: 51.507 };
const MAPBOX_GEOCODING_URL =
  "https://api.mapbox.com/geocoding/v5/mapbox.places";

export function useGeocode() {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const geocode = useCallback(
    async (
      placeName: string,
      nearbyContext?: { lat: number; lng: number }
    ): Promise<GeocodeResponse | null> => {
      if (!placeName.trim()) {
        setError("Place name is required");
        return null;
      }

      setIsLoading(true);
      setError(null);

      try {
        // Add London context to the search query
        const searchQuery = `${placeName}, London, UK`;
        const proximity = nearbyContext ?? LONDON_CENTER;

        const params = new URLSearchParams({
          access_token: clientEnv.VITE_MAPBOX_TOKEN,
          bbox: LONDON_BBOX,
          country: "GB",
          limit: "5",
          types: "poi,address,place,locality,neighborhood",
          proximity: `${proximity.lng},${proximity.lat}`,
        });

        const url = `${MAPBOX_GEOCODING_URL}/${encodeURIComponent(searchQuery)}.json?${params}`;

        const response = await fetch(url);
        if (!response.ok) {
          throw new Error(`Geocoding request failed: ${response.status}`);
        }

        const data = (await response.json()) as MapboxGeocodingResponse;

        if (!data.features || data.features.length === 0) {
          setError("No locations found for this search");
          return null;
        }

        // Map results to our format
        const results: GeocodeResult[] = data.features.map((feature) => ({
          lat: feature.center[1],
          lng: feature.center[0],
          placeName: feature.place_name,
          confidence: feature.relevance ?? 0.5,
        }));

        return {
          primary: results[0],
          alternatives: results.slice(1, 4),
        };
      } catch (err) {
        const message = err instanceof Error ? err.message : "Geocoding failed";
        setError(message);
        return null;
      } finally {
        setIsLoading(false);
      }
    },
    []
  );

  const clearError = useCallback(() => {
    setError(null);
  }, []);

  return { geocode, isLoading, error, clearError };
}

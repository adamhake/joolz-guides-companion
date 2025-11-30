import type { AlternativeLocation } from "../types";

// London bounding box (SW lng, SW lat, NE lng, NE lat)
const LONDON_BBOX = "-0.51,51.28,0.33,51.69";

// Default center of London (for proximity bias)
const LONDON_CENTER = { lng: -0.127, lat: 51.507 };

const MAPBOX_GEOCODING_URL =
  "https://api.mapbox.com/geocoding/v5/mapbox.places";

interface MapboxFeature {
  center: [number, number];
  relevance: number;
  text: string;
  place_name: string;
  [key: string]: unknown;
}

interface MapboxResponse {
  features: MapboxFeature[];
  [key: string]: unknown;
}

export interface GeocodeResult {
  lat: number;
  lng: number;
  confidence: number;
  placeName: string;
  alternatives: AlternativeLocation[];
}

/**
 * Geocode a location name to coordinates using Mapbox
 * @param placeName The name of the place to geocode
 * @param accessToken Mapbox access token
 * @param nearbyContext Optional coordinates to bias results towards
 */
export async function geocodeLocation(
  placeName: string,
  accessToken: string,
  nearbyContext?: { lat: number; lng: number }
): Promise<GeocodeResult | null> {
  // Build the search query with London context
  const searchQuery = `${placeName}, London, UK`;

  const params = new URLSearchParams({
    access_token: accessToken,
    bbox: LONDON_BBOX,
    country: "GB",
    limit: "5",
    types: "poi,address,place,locality,neighborhood",
  });

  // Add proximity bias for better results
  const proximity = nearbyContext ?? LONDON_CENTER;
  params.set("proximity", `${proximity.lng},${proximity.lat}`);

  const url = `${MAPBOX_GEOCODING_URL}/${encodeURIComponent(searchQuery)}.json?${params}`;

  try {
    const response = await fetch(url);

    if (!response.ok) {
      console.error(
        "Mapbox geocoding error:",
        response.status,
        response.statusText
      );
      return null;
    }

    const data = (await response.json()) as MapboxResponse;

    if (!data.features || data.features.length === 0) {
      return null;
    }

    const primary = data.features[0];

    // Calculate confidence based on relevance score and match type
    let confidence = primary.relevance ?? 0.5;

    // Boost confidence if the place name appears in the result
    const resultName = primary.text?.toLowerCase() ?? "";
    const searchLower = placeName.toLowerCase();
    if (resultName.includes(searchLower) || searchLower.includes(resultName)) {
      confidence = Math.min(1, confidence + 0.2);
    }

    // Get alternatives (excluding the primary result)
    const alternatives: AlternativeLocation[] = data.features
      .slice(1, 4)
      .map((f) => ({
        lat: f.center[1],
        lng: f.center[0],
        name: f.place_name,
      }));

    return {
      lat: primary.center[1],
      lng: primary.center[0],
      confidence,
      placeName: primary.place_name,
      alternatives,
    };
  } catch (error) {
    console.error("Geocoding error:", error);
    return null;
  }
}

/**
 * Batch geocode multiple locations with progressive context
 * Uses successfully geocoded locations as proximity context for subsequent ones
 */
export async function batchGeocodeWithContext(
  locations: Array<{ placeName: string; timestampSeconds: number }>,
  accessToken: string
): Promise<
  Map<
    string,
    {
      lat?: number;
      lng?: number;
      confidence?: number;
      alternatives?: AlternativeLocation[];
      status: "success" | "ambiguous" | "failed";
    }
  >
> {
  const results = new Map<
    string,
    {
      lat?: number;
      lng?: number;
      confidence?: number;
      alternatives?: AlternativeLocation[];
      status: "success" | "ambiguous" | "failed";
    }
  >();

  // Sort by timestamp for progressive context
  const sorted = [...locations].sort(
    (a, b) => a.timestampSeconds - b.timestampSeconds
  );

  let lastGoodLocation: { lat: number; lng: number } | undefined;

  for (const location of sorted) {
    const result = await geocodeLocation(
      location.placeName,
      accessToken,
      lastGoodLocation
    );

    if (!result) {
      results.set(location.placeName, { status: "failed" });
      continue;
    }

    if (result.confidence >= 0.7) {
      results.set(location.placeName, {
        lat: result.lat,
        lng: result.lng,
        confidence: result.confidence,
        alternatives: result.alternatives,
        status: "success",
      });
      // Update context for next location
      lastGoodLocation = { lat: result.lat, lng: result.lng };
    } else {
      results.set(location.placeName, {
        lat: result.lat,
        lng: result.lng,
        confidence: result.confidence,
        alternatives: result.alternatives,
        status: "ambiguous",
      });
      // Still use ambiguous results for context, but don't overwrite good ones
      if (!lastGoodLocation) {
        lastGoodLocation = { lat: result.lat, lng: result.lng };
      }
    }

    // Small delay to avoid rate limiting
    await new Promise((resolve) => setTimeout(resolve, 100));
  }

  return results;
}

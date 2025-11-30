import Anthropic from "@anthropic-ai/sdk";
import type { LocationSuggestion, StopCategory } from "../types";

const ANALYSIS_SYSTEM_PROMPT = `You are an expert at analyzing walking tour transcripts to extract locations and points of interest.

The tours are all in London, UK. Your job is to:
1. Identify all locations mentioned in the transcript
2. Distinguish between "stops" (significant POIs discussed in detail, where the guide spends time) and "pathPoints" (locations mentioned in passing while walking)
3. Extract relevant metadata for each location

For each location, provide:
- placeName: The exact name as mentioned or a clear identifier (e.g., "The Museum Tavern", "British Museum", "Russell Square")
- type: Either "stop" or "pathPoint"
- timestampSeconds: The timestamp in SECONDS when first mentioned (convert from MM:SS format)
- transcriptExcerpt: A brief excerpt (1-2 sentences) from the transcript for context

For stops specifically, also provide:
- title: A descriptive title for the stop
- description: A brief description (1-2 sentences) based on what the guide says
- category: One of: pub, landmark, residence, park, church, museum, shop, restaurant, theater, other
- historicalPeriod: If mentioned (e.g., "Victorian", "Georgian", "Medieval")
- notablePeople: Array of notable people associated if mentioned

IMPORTANT:
- Parse timestamps carefully. "[2:34]" means 2 minutes and 34 seconds = 154 seconds
- Only include locations that are actual places, not general references
- Prioritize named locations over generic descriptions
- A "stop" should be somewhere the guide explicitly discusses or shows, not just mentions

Output as a JSON object with a "locations" array containing objects with the fields above.`;

interface AILocationResult {
  placeName: string;
  type: "stop" | "pathPoint";
  timestampSeconds: number;
  transcriptExcerpt?: string;
  title?: string;
  description?: string;
  category?: StopCategory;
  historicalPeriod?: string;
  notablePeople?: string[];
}

/**
 * Analyze a transcript with Claude to extract locations
 */
export async function analyzeTranscript(
  transcript: string,
  apiKey: string
): Promise<LocationSuggestion[]> {
  const anthropic = new Anthropic({
    apiKey,
  });

  const response = await anthropic.messages.create({
    model: "claude-sonnet-4-20250514",
    max_tokens: 4096,
    system: ANALYSIS_SYSTEM_PROMPT,
    messages: [
      {
        role: "user",
        content: `Analyze this London walking tour transcript and extract all locations:\n\n${transcript}`,
      },
    ],
  });

  // Extract text content
  const content = response.content[0];
  if (content.type !== "text") {
    throw new Error("Unexpected response type from Claude");
  }

  // Parse JSON from response
  let parsed: { locations: AILocationResult[] };
  try {
    // Try to extract JSON from the response (Claude might include explanation text)
    const jsonMatch = content.text.match(/\{[\s\S]*\}/);
    if (!jsonMatch) {
      throw new Error("No JSON found in response");
    }
    parsed = JSON.parse(jsonMatch[0]) as { locations: AILocationResult[] };
  } catch {
    console.error("Failed to parse Claude response:", content.text);
    throw new Error("Failed to parse AI response as JSON");
  }

  if (!Array.isArray(parsed.locations)) {
    throw new Error("Invalid response format: missing locations array");
  }

  // Convert to LocationSuggestion format with default values
  return parsed.locations.map(
    (loc): LocationSuggestion => ({
      id: crypto.randomUUID(),
      type: loc.type,
      placeName: loc.placeName,
      timestampSeconds: loc.timestampSeconds,
      transcriptExcerpt: loc.transcriptExcerpt,
      title: loc.title,
      description: loc.description,
      category: loc.category,
      historicalPeriod: loc.historicalPeriod,
      notablePeople: loc.notablePeople,
      // Geocoding fields - will be filled in later
      geocodeStatus: "pending",
      reviewStatus: "approved", // Default to approved for bulk review flow
    })
  );
}

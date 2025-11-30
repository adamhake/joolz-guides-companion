import { YoutubeTranscript } from "youtube-transcript";

export interface TranscriptSegment {
  text: string;
  offset: number; // in seconds
  duration: number; // in seconds
}

export interface TranscriptResult {
  text: string; // Full transcript with timestamps
  segments: TranscriptSegment[];
}

/**
 * Format seconds to MM:SS or HH:MM:SS
 */
function formatTime(seconds: number): string {
  const hours = Math.floor(seconds / 3600);
  const mins = Math.floor((seconds % 3600) / 60);
  const secs = Math.floor(seconds % 60);

  if (hours > 0) {
    return `${hours}:${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`;
  }
  return `${mins}:${secs.toString().padStart(2, "0")}`;
}

/**
 * Fetch YouTube transcript for a video
 * @param videoId YouTube video ID
 * @returns TranscriptResult with formatted text and segments, or null if unavailable
 */
export async function fetchYouTubeTranscript(
  videoId: string
): Promise<TranscriptResult | null> {
  try {
    const transcript = await YoutubeTranscript.fetchTranscript(videoId);

    if (!transcript || transcript.length === 0) {
      return null;
    }

    const segments: TranscriptSegment[] = transcript.map((segment) => ({
      text: segment.text,
      offset: segment.offset / 1000, // Convert ms to seconds
      duration: segment.duration / 1000,
    }));

    // Format with timestamps for AI analysis
    const fullText = segments
      .map((s) => `[${formatTime(s.offset)}] ${s.text}`)
      .join("\n");

    return { text: fullText, segments };
  } catch (error) {
    console.error("Failed to fetch YouTube transcript:", error);
    return null;
  }
}

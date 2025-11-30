/**
 * Extract video ID from various YouTube URL formats
 * Supports:
 * - Full URLs: https://www.youtube.com/watch?v=VIDEO_ID
 * - Full URLs with params: https://www.youtube.com/watch?feature=share&v=VIDEO_ID
 * - Short URLs: https://youtu.be/VIDEO_ID
 * - Embed URLs: https://www.youtube.com/embed/VIDEO_ID
 * - Direct video ID: VIDEO_ID (11 characters)
 */
export function extractVideoId(url: string): string | null {
  const patterns = [
    // Standard watch URLs (v= can be anywhere in query string)
    /youtube\.com\/watch\?(?:.*&)?v=([^&\n?#]+)/,
    // Short URLs
    /youtu\.be\/([^&\n?#]+)/,
    // Embed URLs
    /youtube\.com\/embed\/([^&\n?#]+)/,
    // Direct video ID (must be exactly 11 chars)
    /^[a-zA-Z0-9_-]{11}$/,
  ];

  for (const pattern of patterns) {
    const match = url.match(pattern);
    if (match) {
      return match[1] || match[0];
    }
  }
  return null;
}

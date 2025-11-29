import { cn } from "@/lib/utils";

interface TimestampDisplayProps {
  currentTime: number; // In seconds
  duration?: number; // Total duration in seconds
  className?: string;
}

/**
 * Formats time in seconds to MM:SS or HH:MM:SS format
 */
function formatTime(seconds: number): string {
  const hrs = Math.floor(seconds / 3600);
  const mins = Math.floor((seconds % 3600) / 60);
  const secs = Math.floor(seconds % 60);

  if (hrs > 0) {
    return `${hrs}:${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`;
  }
  return `${mins}:${secs.toString().padStart(2, "0")}`;
}

export function TimestampDisplay({
  currentTime,
  duration,
  className,
}: TimestampDisplayProps) {
  const progress = duration ? (currentTime / duration) * 100 : 0;

  return (
    <div className={cn("flex items-center gap-3", className)}>
      {/* Time display */}
      <span className="font-mono text-sm tabular-nums">
        {formatTime(currentTime)}
        {duration !== undefined && (
          <span className="text-muted-foreground">
            {" "}
            / {formatTime(duration)}
          </span>
        )}
      </span>

      {/* Progress bar */}
      {duration !== undefined && (
        <div className="flex-1 h-1.5 bg-gray-200 rounded-full overflow-hidden">
          <div
            className="h-full bg-blue-600 rounded-full transition-all duration-200"
            style={{ width: `${Math.min(progress, 100)}%` }}
          />
        </div>
      )}
    </div>
  );
}

// Export the formatTime utility for use elsewhere
export { formatTime };

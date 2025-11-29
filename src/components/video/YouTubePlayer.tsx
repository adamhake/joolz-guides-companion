import {
  useRef,
  useEffect,
  useImperativeHandle,
  forwardRef,
  useState,
  useCallback,
} from "react";
import YouTube, {
  YouTubeEvent,
  YouTubePlayer as YTPlayer,
} from "react-youtube";
import { cn } from "@/lib/utils";

export interface YouTubePlayerHandle {
  seekTo: (seconds: number) => void;
  play: () => void;
  pause: () => void;
  getCurrentTime: () => number;
}

interface YouTubePlayerProps {
  videoId: string;
  onTimeUpdate?: (time: number) => void;
  onDurationChange?: (duration: number) => void;
  onPlayStateChange?: (isPlaying: boolean) => void;
  onReady?: () => void;
  className?: string;
}

// Time polling interval in ms for smooth map animation
const TIME_POLL_INTERVAL = 250;

export const YouTubePlayer = forwardRef<
  YouTubePlayerHandle,
  YouTubePlayerProps
>(function YouTubePlayer(
  {
    videoId,
    onTimeUpdate,
    onDurationChange,
    onPlayStateChange,
    onReady,
    className,
  },
  ref
) {
  const playerRef = useRef<YTPlayer | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isReady, setIsReady] = useState(false);

  // Expose imperative methods via ref
  useImperativeHandle(ref, () => ({
    seekTo: (seconds: number) => {
      playerRef.current?.seekTo(seconds, true);
    },
    play: () => {
      playerRef.current?.playVideo();
    },
    pause: () => {
      playerRef.current?.pauseVideo();
    },
    getCurrentTime: () => {
      return playerRef.current?.getCurrentTime() ?? 0;
    },
  }));

  // Handle player ready
  const handleReady = useCallback(
    (event: YouTubeEvent) => {
      playerRef.current = event.target;
      setIsReady(true);

      // Get and report duration
      const duration = event.target.getDuration();
      if (duration && onDurationChange) {
        onDurationChange(duration);
      }

      onReady?.();
    },
    [onDurationChange, onReady]
  );

  // Handle play state changes
  const handleStateChange = useCallback(
    (event: YouTubeEvent) => {
      // YouTube Player States:
      // -1 (unstarted), 0 (ended), 1 (playing), 2 (paused), 3 (buffering), 5 (video cued)
      const state = event.data;
      const playing = state === 1;

      setIsPlaying(playing);
      onPlayStateChange?.(playing);

      // Update duration on state change (in case it wasn't available on ready)
      if (playerRef.current && onDurationChange) {
        const duration = playerRef.current.getDuration();
        if (duration) {
          onDurationChange(duration);
        }
      }
    },
    [onPlayStateChange, onDurationChange]
  );

  // Poll for current time while playing
  useEffect(() => {
    if (!isPlaying || !isReady || !playerRef.current) return;

    const interval = setInterval(() => {
      const time = playerRef.current?.getCurrentTime();
      if (time !== undefined && onTimeUpdate) {
        onTimeUpdate(time);
      }
    }, TIME_POLL_INTERVAL);

    return () => clearInterval(interval);
  }, [isPlaying, isReady, onTimeUpdate]);

  // YouTube player options
  const opts = {
    height: "100%",
    width: "100%",
    playerVars: {
      autoplay: 0,
      controls: 1,
      modestbranding: 1,
      rel: 0, // Don't show related videos
      enablejsapi: 1, // Enable JS API
    },
  };

  return (
    <div
      className={cn(
        "relative aspect-video bg-black rounded-lg overflow-hidden",
        className
      )}
    >
      <YouTube
        videoId={videoId}
        opts={opts}
        onReady={handleReady}
        onStateChange={handleStateChange}
        className="absolute inset-0 w-full h-full"
        iframeClassName="w-full h-full"
      />
    </div>
  );
});

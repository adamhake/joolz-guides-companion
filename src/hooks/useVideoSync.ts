import { useState, useCallback, useRef } from "react";
import type { YouTubePlayerHandle } from "@/components/video/YouTubePlayer";

interface UseVideoSyncOptions {
  initialTime?: number;
}

interface UseVideoSyncReturn {
  // Current state
  currentTime: number;
  duration: number;
  isPlaying: boolean;
  isReady: boolean;

  // Event handlers for YouTubePlayer
  handleTimeUpdate: (time: number) => void;
  handleDurationChange: (duration: number) => void;
  handlePlayStateChange: (playing: boolean) => void;
  handleReady: () => void;

  // Control functions
  seekTo: (time: number) => void;

  // Player ref
  playerRef: React.RefObject<YouTubePlayerHandle | null>;
}

/**
 * Hook for managing video playback state and synchronization with map
 */
export function useVideoSync(
  options: UseVideoSyncOptions = {}
): UseVideoSyncReturn {
  const { initialTime = 0 } = options;

  const playerRef = useRef<YouTubePlayerHandle>(null);
  const [currentTime, setCurrentTime] = useState(initialTime);
  const [duration, setDuration] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isReady, setIsReady] = useState(false);

  const handleTimeUpdate = useCallback((time: number) => {
    setCurrentTime(time);
  }, []);

  const handleDurationChange = useCallback((dur: number) => {
    setDuration(dur);
  }, []);

  const handlePlayStateChange = useCallback((playing: boolean) => {
    setIsPlaying(playing);
  }, []);

  const handleReady = useCallback(() => {
    setIsReady(true);
  }, []);

  const seekTo = useCallback((time: number) => {
    if (playerRef.current) {
      playerRef.current.seekTo(time);
      setCurrentTime(time);
    }
  }, []);

  return {
    currentTime,
    duration,
    isPlaying,
    isReady,
    handleTimeUpdate,
    handleDurationChange,
    handlePlayStateChange,
    handleReady,
    seekTo,
    playerRef,
  };
}

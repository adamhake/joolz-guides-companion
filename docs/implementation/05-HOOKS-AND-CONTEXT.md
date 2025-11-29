# Hooks and Context Implementations

## Overview

This document provides complete implementations for all custom hooks and React contexts used in the application.

---

## Video Sync Context

The central coordination point for video playback state.

```typescript
// src/contexts/VideoSyncContext.tsx

import React, {
  createContext,
  useContext,
  useState,
  useCallback,
  useRef,
  ReactNode,
} from 'react'

// Types for the YouTube player handle
export interface YouTubePlayerHandle {
  seekTo: (seconds: number) => void
  play: () => void
  pause: () => void
  getCurrentTime: () => number
  getDuration: () => number
}

interface VideoSyncState {
  currentTime: number
  duration: number
  isPlaying: boolean
  playbackRate: number
}

interface VideoSyncContextValue extends VideoSyncState {
  // Actions
  seekTo: (time: number) => void
  play: () => void
  pause: () => void
  setPlaybackRate: (rate: number) => void

  // Called by YouTubePlayer component
  onTimeUpdate: (time: number) => void
  onDurationChange: (duration: number) => void
  onPlayStateChange: (isPlaying: boolean) => void

  // Player ref for imperative control
  playerRef: React.RefObject<YouTubePlayerHandle | null>
  setPlayerRef: (ref: YouTubePlayerHandle | null) => void
}

const VideoSyncContext = createContext<VideoSyncContextValue | null>(null)

interface VideoSyncProviderProps {
  children: ReactNode
}

export function VideoSyncProvider({ children }: VideoSyncProviderProps) {
  const [currentTime, setCurrentTime] = useState(0)
  const [duration, setDuration] = useState(0)
  const [isPlaying, setIsPlaying] = useState(false)
  const [playbackRate, setPlaybackRateState] = useState(1)

  const playerRef = useRef<YouTubePlayerHandle | null>(null)

  const setPlayerRef = useCallback((ref: YouTubePlayerHandle | null) => {
    playerRef.current = ref
  }, [])

  const seekTo = useCallback((time: number) => {
    playerRef.current?.seekTo(time)
    setCurrentTime(time)
  }, [])

  const play = useCallback(() => {
    playerRef.current?.play()
  }, [])

  const pause = useCallback(() => {
    playerRef.current?.pause()
  }, [])

  const setPlaybackRate = useCallback((rate: number) => {
    setPlaybackRateState(rate)
    // Note: YouTube player rate is set via player options,
    // may need additional implementation
  }, [])

  const onTimeUpdate = useCallback((time: number) => {
    setCurrentTime(time)
  }, [])

  const onDurationChange = useCallback((dur: number) => {
    setDuration(dur)
  }, [])

  const onPlayStateChange = useCallback((playing: boolean) => {
    setIsPlaying(playing)
  }, [])

  const value: VideoSyncContextValue = {
    currentTime,
    duration,
    isPlaying,
    playbackRate,
    seekTo,
    play,
    pause,
    setPlaybackRate,
    onTimeUpdate,
    onDurationChange,
    onPlayStateChange,
    playerRef,
    setPlayerRef,
  }

  return (
    <VideoSyncContext.Provider value={value}>
      {children}
    </VideoSyncContext.Provider>
  )
}

export function useVideoSync() {
  const context = useContext(VideoSyncContext)
  if (!context) {
    throw new Error('useVideoSync must be used within a VideoSyncProvider')
  }
  return context
}

// Convenience hook for components that only need current time
export function useCurrentVideoTime() {
  const { currentTime } = useVideoSync()
  return currentTime
}
```

---

## View Mode Context

Manages synced vs detached viewing mode.

```typescript
// src/contexts/ViewModeContext.tsx

import React, {
  createContext,
  useContext,
  useState,
  useCallback,
  ReactNode,
} from 'react'

type ViewMode = 'synced' | 'detached'

interface ViewModeContextValue {
  mode: ViewMode
  setMode: (mode: ViewMode) => void
  toggleMode: () => void
}

const ViewModeContext = createContext<ViewModeContextValue | null>(null)

interface ViewModeProviderProps {
  children: ReactNode
  initialMode?: ViewMode
}

export function ViewModeProvider({
  children,
  initialMode = 'synced'
}: ViewModeProviderProps) {
  const [mode, setMode] = useState<ViewMode>(initialMode)

  const toggleMode = useCallback(() => {
    setMode(prev => prev === 'synced' ? 'detached' : 'synced')
  }, [])

  return (
    <ViewModeContext.Provider value={{ mode, setMode, toggleMode }}>
      {children}
    </ViewModeContext.Provider>
  )
}

export function useViewMode() {
  const context = useContext(ViewModeContext)
  if (!context) {
    throw new Error('useViewMode must be used within a ViewModeProvider')
  }
  return context
}
```

---

## usePathProgress Hook

Calculates which portion of the path to display based on current video time.

```typescript
// src/hooks/usePathProgress.ts

import { useMemo } from "react";

interface PathPoint {
  _id: string;
  lat: number;
  lng: number;
  timestamp: number;
  sortOrder: number;
}

interface Coordinate {
  lat: number;
  lng: number;
}

/**
 * Calculates the visible path coordinates based on current video time.
 * Includes interpolation for smooth animation between points.
 */
export function usePathProgress(
  pathPoints: PathPoint[],
  currentTime: number
): Coordinate[] {
  return useMemo(() => {
    if (pathPoints.length === 0) return [];

    // Sort by sortOrder to ensure correct path
    const sortedPoints = [...pathPoints].sort(
      (a, b) => a.sortOrder - b.sortOrder
    );

    // Find all points we've passed
    const passedPoints = sortedPoints.filter((p) => p.timestamp <= currentTime);

    if (passedPoints.length === 0) {
      // Haven't reached the first point yet, return empty or first point
      return [];
    }

    // Find the next point we haven't reached
    const nextPoint = sortedPoints.find((p) => p.timestamp > currentTime);

    if (!nextPoint) {
      // We've passed all points, return the full path
      return sortedPoints.map((p) => ({ lat: p.lat, lng: p.lng }));
    }

    // Interpolate between last passed point and next point
    const lastPassed = passedPoints[passedPoints.length - 1];
    const timeDelta = nextPoint.timestamp - lastPassed.timestamp;

    if (timeDelta === 0) {
      return passedPoints.map((p) => ({ lat: p.lat, lng: p.lng }));
    }

    const progress = (currentTime - lastPassed.timestamp) / timeDelta;

    // Linear interpolation
    const interpolatedLat =
      lastPassed.lat + (nextPoint.lat - lastPassed.lat) * progress;
    const interpolatedLng =
      lastPassed.lng + (nextPoint.lng - lastPassed.lng) * progress;

    return [
      ...passedPoints.map((p) => ({ lat: p.lat, lng: p.lng })),
      { lat: interpolatedLat, lng: interpolatedLng },
    ];
  }, [pathPoints, currentTime]);
}

/**
 * Returns just the current interpolated position (for the position marker)
 */
export function useCurrentPosition(
  pathPoints: PathPoint[],
  currentTime: number
): Coordinate | null {
  return useMemo(() => {
    if (pathPoints.length === 0) return null;

    const sortedPoints = [...pathPoints].sort(
      (a, b) => a.sortOrder - b.sortOrder
    );

    // Before first point
    if (currentTime < sortedPoints[0].timestamp) {
      return { lat: sortedPoints[0].lat, lng: sortedPoints[0].lng };
    }

    // Find surrounding points
    let prevPoint = sortedPoints[0];
    let nextPoint: PathPoint | null = null;

    for (const point of sortedPoints) {
      if (point.timestamp <= currentTime) {
        prevPoint = point;
      } else {
        nextPoint = point;
        break;
      }
    }

    if (!nextPoint) {
      // Past the last point
      return { lat: prevPoint.lat, lng: prevPoint.lng };
    }

    // Interpolate
    const timeDelta = nextPoint.timestamp - prevPoint.timestamp;
    if (timeDelta === 0) {
      return { lat: prevPoint.lat, lng: prevPoint.lng };
    }

    const progress = (currentTime - prevPoint.timestamp) / timeDelta;

    return {
      lat: prevPoint.lat + (nextPoint.lat - prevPoint.lat) * progress,
      lng: prevPoint.lng + (nextPoint.lng - prevPoint.lng) * progress,
    };
  }, [pathPoints, currentTime]);
}
```

---

## useCurrentStop Hook

Determines which stop is currently active based on video time.

```typescript
// src/hooks/useCurrentStop.ts

import { useMemo } from "react";

interface PathPoint {
  _id: string;
  timestamp: number;
  stopId?: string;
}

interface Stop {
  _id: string;
  title: string;
  // ... other fields
}

/**
 * Returns the stop that is currently "active" based on video time.
 * A stop is considered active from its timestamp until the next stop's timestamp.
 */
export function useCurrentStop(
  pathPoints: PathPoint[],
  stops: Stop[],
  currentTime: number
): Stop | null {
  return useMemo(() => {
    if (pathPoints.length === 0 || stops.length === 0) return null;

    // Get path points that have stops, sorted by timestamp
    const stopPoints = pathPoints
      .filter((p) => p.stopId)
      .sort((a, b) => a.timestamp - b.timestamp);

    if (stopPoints.length === 0) return null;

    // Find the most recent stop point we've passed
    let activeStopPoint: PathPoint | null = null;

    for (const point of stopPoints) {
      if (point.timestamp <= currentTime) {
        activeStopPoint = point;
      } else {
        break;
      }
    }

    if (!activeStopPoint || !activeStopPoint.stopId) return null;

    // Find the corresponding stop
    return stops.find((s) => s._id === activeStopPoint!.stopId) ?? null;
  }, [pathPoints, stops, currentTime]);
}

/**
 * Returns all stops with their "active" status
 */
export function useStopsWithActiveStatus(
  pathPoints: PathPoint[],
  stops: Stop[],
  currentTime: number
): Array<Stop & { isActive: boolean; isPassed: boolean }> {
  return useMemo(() => {
    // Create a map of stopId to timestamp
    const stopTimestamps = new Map<string, number>();
    for (const point of pathPoints) {
      if (point.stopId) {
        stopTimestamps.set(point.stopId, point.timestamp);
      }
    }

    // Get sorted stop timestamps for determining "next" stop
    const sortedStopPoints = pathPoints
      .filter((p) => p.stopId)
      .sort((a, b) => a.timestamp - b.timestamp);

    // Find current active stop
    let activeStopId: string | null = null;
    for (const point of sortedStopPoints) {
      if (point.timestamp <= currentTime && point.stopId) {
        activeStopId = point.stopId;
      }
    }

    return stops.map((stop) => {
      const timestamp = stopTimestamps.get(stop._id) ?? 0;
      return {
        ...stop,
        isActive: stop._id === activeStopId,
        isPassed: timestamp <= currentTime,
      };
    });
  }, [pathPoints, stops, currentTime]);
}
```

---

## useMobileDetection Hook

Detects if the user is on a mobile device.

```typescript
// src/hooks/useMobileDetection.ts

import { useState, useEffect } from "react";

const MOBILE_BREAKPOINT = 768; // px

/**
 * Detects if the viewport is mobile-sized.
 * Uses resize observer for responsive updates.
 */
export function useMobileDetection(): boolean {
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    // Check on mount
    const checkMobile = () => {
      setIsMobile(window.innerWidth < MOBILE_BREAKPOINT);
    };

    checkMobile();

    // Listen for resize
    window.addEventListener("resize", checkMobile);

    return () => {
      window.removeEventListener("resize", checkMobile);
    };
  }, []);

  return isMobile;
}

/**
 * More comprehensive mobile detection including touch capability.
 */
export function useMobileDetectionAdvanced(): {
  isMobile: boolean;
  isTouch: boolean;
  viewportWidth: number;
} {
  const [state, setState] = useState({
    isMobile: false,
    isTouch: false,
    viewportWidth: typeof window !== "undefined" ? window.innerWidth : 1024,
  });

  useEffect(() => {
    const update = () => {
      setState({
        isMobile: window.innerWidth < MOBILE_BREAKPOINT,
        isTouch: "ontouchstart" in window || navigator.maxTouchPoints > 0,
        viewportWidth: window.innerWidth,
      });
    };

    update();
    window.addEventListener("resize", update);

    return () => window.removeEventListener("resize", update);
  }, []);

  return state;
}
```

---

## useTourData Hook

Fetches and manages tour data with loading states.

```typescript
// src/hooks/useTourData.ts

import { useQuery } from "convex/react";
import { api } from "../../convex/_generated/api";
import { Id } from "../../convex/_generated/dataModel";

interface UseTourDataOptions {
  tourId: string | undefined;
}

/**
 * Fetches complete tour data including path points and stops.
 * Returns loading and error states.
 */
export function useTourData({ tourId }: UseTourDataOptions) {
  const data = useQuery(
    api.tours.getFullTour,
    tourId ? { id: tourId as Id<"tours"> } : "skip"
  );

  return {
    tour: data?.tour ?? null,
    pathPoints: data?.pathPoints ?? [],
    stops: data?.stops ?? [],
    isLoading: data === undefined,
    isNotFound: data === null,
  };
}

/**
 * Fetches tour data optimized for companion mode (no path animation needed).
 */
export function useTourDataCompanion({ tourId }: UseTourDataOptions) {
  const data = useQuery(
    api.tours.getTourWithStops,
    tourId ? { id: tourId as Id<"tours"> } : "skip"
  );

  return {
    tour: data?.tour ?? null,
    stops: data?.stops ?? [],
    isLoading: data === undefined,
    isNotFound: data === null,
  };
}

/**
 * Fetches just the tour list for the home page.
 */
export function useTourList() {
  const tours = useQuery(api.tours.list);

  return {
    tours: tours ?? [],
    isLoading: tours === undefined,
  };
}
```

---

## useMapBounds Hook

Calculates appropriate map bounds from path points.

```typescript
// src/hooks/useMapBounds.ts

import { useMemo } from "react";
import type { LngLatBoundsLike } from "mapbox-gl";

interface Coordinate {
  lat: number;
  lng: number;
}

interface UseMapBoundsOptions {
  padding?: number; // pixels
}

/**
 * Calculates bounding box for a set of coordinates.
 * Returns format suitable for Mapbox fitBounds.
 */
export function useMapBounds(
  coordinates: Coordinate[],
  options: UseMapBoundsOptions = {}
): LngLatBoundsLike | null {
  const { padding = 50 } = options;

  return useMemo(() => {
    if (coordinates.length === 0) return null;

    let minLat = Infinity;
    let maxLat = -Infinity;
    let minLng = Infinity;
    let maxLng = -Infinity;

    for (const coord of coordinates) {
      minLat = Math.min(minLat, coord.lat);
      maxLat = Math.max(maxLat, coord.lat);
      minLng = Math.min(minLng, coord.lng);
      maxLng = Math.max(maxLng, coord.lng);
    }

    // Return as [sw, ne] format for Mapbox
    return [
      [minLng, minLat], // Southwest
      [maxLng, maxLat], // Northeast
    ] as LngLatBoundsLike;
  }, [coordinates]);
}

/**
 * Returns center point of coordinates.
 */
export function useMapCenter(coordinates: Coordinate[]): Coordinate | null {
  return useMemo(() => {
    if (coordinates.length === 0) return null;

    const sumLat = coordinates.reduce((sum, c) => sum + c.lat, 0);
    const sumLng = coordinates.reduce((sum, c) => sum + c.lng, 0);

    return {
      lat: sumLat / coordinates.length,
      lng: sumLng / coordinates.length,
    };
  }, [coordinates]);
}
```

---

## useYouTubeParser Hook

Parses YouTube URLs to extract video IDs.

```typescript
// src/hooks/useYouTubeParser.ts

import { useMemo } from "react";

interface ParseResult {
  videoId: string | null;
  isValid: boolean;
  thumbnailUrl: string | null;
}

/**
 * Parses various YouTube URL formats to extract video ID.
 *
 * Supported formats:
 * - https://www.youtube.com/watch?v=VIDEO_ID
 * - https://youtu.be/VIDEO_ID
 * - https://www.youtube.com/embed/VIDEO_ID
 * - https://www.youtube.com/v/VIDEO_ID
 * - VIDEO_ID (just the ID itself)
 */
export function useYouTubeParser(input: string): ParseResult {
  return useMemo(() => {
    if (!input || input.trim() === "") {
      return { videoId: null, isValid: false, thumbnailUrl: null };
    }

    const trimmed = input.trim();

    // Pattern 1: Standard watch URL
    // https://www.youtube.com/watch?v=VIDEO_ID
    const watchMatch = trimmed.match(
      /(?:youtube\.com\/watch\?v=|youtube\.com\/watch\?.*&v=)([a-zA-Z0-9_-]{11})/
    );
    if (watchMatch) {
      const videoId = watchMatch[1];
      return {
        videoId,
        isValid: true,
        thumbnailUrl: `https://img.youtube.com/vi/${videoId}/mqdefault.jpg`,
      };
    }

    // Pattern 2: Short URL
    // https://youtu.be/VIDEO_ID
    const shortMatch = trimmed.match(/youtu\.be\/([a-zA-Z0-9_-]{11})/);
    if (shortMatch) {
      const videoId = shortMatch[1];
      return {
        videoId,
        isValid: true,
        thumbnailUrl: `https://img.youtube.com/vi/${videoId}/mqdefault.jpg`,
      };
    }

    // Pattern 3: Embed URL
    // https://www.youtube.com/embed/VIDEO_ID
    const embedMatch = trimmed.match(
      /youtube\.com\/embed\/([a-zA-Z0-9_-]{11})/
    );
    if (embedMatch) {
      const videoId = embedMatch[1];
      return {
        videoId,
        isValid: true,
        thumbnailUrl: `https://img.youtube.com/vi/${videoId}/mqdefault.jpg`,
      };
    }

    // Pattern 4: Just the video ID
    const idMatch = trimmed.match(/^[a-zA-Z0-9_-]{11}$/);
    if (idMatch) {
      const videoId = trimmed;
      return {
        videoId,
        isValid: true,
        thumbnailUrl: `https://img.youtube.com/vi/${videoId}/mqdefault.jpg`,
      };
    }

    return { videoId: null, isValid: false, thumbnailUrl: null };
  }, [input]);
}

/**
 * Utility function (non-hook) for one-off parsing.
 */
export function parseYouTubeUrl(input: string): string | null {
  if (!input) return null;

  const patterns = [
    /(?:youtube\.com\/watch\?v=|youtube\.com\/watch\?.*&v=)([a-zA-Z0-9_-]{11})/,
    /youtu\.be\/([a-zA-Z0-9_-]{11})/,
    /youtube\.com\/embed\/([a-zA-Z0-9_-]{11})/,
    /^[a-zA-Z0-9_-]{11}$/,
  ];

  for (const pattern of patterns) {
    const match = input.trim().match(pattern);
    if (match) {
      return match[1] || match[0];
    }
  }

  return null;
}
```

---

## useDebounce Hook

Debounces a value for performance optimization.

```typescript
// src/hooks/useDebounce.ts

import { useState, useEffect } from "react";

/**
 * Debounces a value by the specified delay.
 * Useful for search inputs, form fields, etc.
 */
export function useDebounce<T>(value: T, delay: number): T {
  const [debouncedValue, setDebouncedValue] = useState<T>(value);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedValue(value);
    }, delay);

    return () => {
      clearTimeout(timer);
    };
  }, [value, delay]);

  return debouncedValue;
}

/**
 * Debounced callback version.
 */
export function useDebouncedCallback<T extends (...args: any[]) => any>(
  callback: T,
  delay: number
): T {
  const [timeoutId, setTimeoutId] = useState<NodeJS.Timeout | null>(null);

  const debouncedCallback = ((...args: Parameters<T>) => {
    if (timeoutId) {
      clearTimeout(timeoutId);
    }

    const newTimeoutId = setTimeout(() => {
      callback(...args);
    }, delay);

    setTimeoutId(newTimeoutId);
  }) as T;

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (timeoutId) {
        clearTimeout(timeoutId);
      }
    };
  }, [timeoutId]);

  return debouncedCallback;
}
```

---

## useLocalStorage Hook

Persists state to localStorage.

```typescript
// src/hooks/useLocalStorage.ts

import { useState, useEffect, useCallback } from "react";

/**
 * useState that persists to localStorage.
 * Handles SSR by defaulting to initialValue on server.
 */
export function useLocalStorage<T>(
  key: string,
  initialValue: T
): [T, (value: T | ((prev: T) => T)) => void] {
  // Get initial value from localStorage or use default
  const [storedValue, setStoredValue] = useState<T>(() => {
    if (typeof window === "undefined") {
      return initialValue;
    }

    try {
      const item = window.localStorage.getItem(key);
      return item ? JSON.parse(item) : initialValue;
    } catch (error) {
      console.warn(`Error reading localStorage key "${key}":`, error);
      return initialValue;
    }
  });

  // Update localStorage when value changes
  const setValue = useCallback(
    (value: T | ((prev: T) => T)) => {
      try {
        const valueToStore =
          value instanceof Function ? value(storedValue) : value;
        setStoredValue(valueToStore);

        if (typeof window !== "undefined") {
          window.localStorage.setItem(key, JSON.stringify(valueToStore));
        }
      } catch (error) {
        console.warn(`Error setting localStorage key "${key}":`, error);
      }
    },
    [key, storedValue]
  );

  return [storedValue, setValue];
}

/**
 * Similar but for sessionStorage (cleared when browser closes).
 */
export function useSessionStorage<T>(
  key: string,
  initialValue: T
): [T, (value: T | ((prev: T) => T)) => void] {
  const [storedValue, setStoredValue] = useState<T>(() => {
    if (typeof window === "undefined") {
      return initialValue;
    }

    try {
      const item = window.sessionStorage.getItem(key);
      return item ? JSON.parse(item) : initialValue;
    } catch (error) {
      console.warn(`Error reading sessionStorage key "${key}":`, error);
      return initialValue;
    }
  });

  const setValue = useCallback(
    (value: T | ((prev: T) => T)) => {
      try {
        const valueToStore =
          value instanceof Function ? value(storedValue) : value;
        setStoredValue(valueToStore);

        if (typeof window !== "undefined") {
          window.sessionStorage.setItem(key, JSON.stringify(valueToStore));
        }
      } catch (error) {
        console.warn(`Error setting sessionStorage key "${key}":`, error);
      }
    },
    [key, storedValue]
  );

  return [storedValue, setValue];
}
```

---

## Utility Functions

```typescript
// src/lib/utils.ts

import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

/**
 * Combines class names with Tailwind merge support.
 */
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/**
 * Formats seconds to MM:SS or HH:MM:SS string.
 */
export function formatTime(seconds: number): string {
  const hrs = Math.floor(seconds / 3600);
  const mins = Math.floor((seconds % 3600) / 60);
  const secs = Math.floor(seconds % 60);

  if (hrs > 0) {
    return `${hrs}:${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`;
  }
  return `${mins}:${secs.toString().padStart(2, "0")}`;
}

/**
 * Formats seconds to a human-readable duration.
 */
export function formatDuration(seconds: number): string {
  const hrs = Math.floor(seconds / 3600);
  const mins = Math.floor((seconds % 3600) / 60);

  if (hrs > 0) {
    return `${hrs}h ${mins}m`;
  }
  return `${mins} minutes`;
}

/**
 * Truncates text to a maximum length with ellipsis.
 */
export function truncate(text: string, maxLength: number): string {
  if (text.length <= maxLength) return text;
  return text.slice(0, maxLength - 3) + "...";
}

/**
 * Generates a Google Maps URL for coordinates.
 */
export function getGoogleMapsUrl(lat: number, lng: number): string {
  return `https://www.google.com/maps?q=${lat},${lng}`;
}

/**
 * Gets YouTube thumbnail URL for a video ID.
 */
export function getYouTubeThumbnail(
  videoId: string,
  quality: "default" | "mqdefault" | "hqdefault" | "maxresdefault" = "mqdefault"
): string {
  return `https://img.youtube.com/vi/${videoId}/${quality}.jpg`;
}
```

---

## Type Definitions

```typescript
// src/types/index.ts

// Re-export Convex types
export type { Id } from "../../convex/_generated/dataModel";

// Application-specific types
export type StopCategory =
  | "pub"
  | "landmark"
  | "residence"
  | "park"
  | "church"
  | "museum"
  | "shop"
  | "restaurant"
  | "theater"
  | "other";

export interface Coordinate {
  lat: number;
  lng: number;
}

export interface ExternalLink {
  label: string;
  url: string;
}

// For components that need stop with coordinates
export interface StopWithCoordinates {
  _id: string;
  tourId: string;
  pathPointId: string;
  title: string;
  description?: string;
  category: StopCategory;
  historicalPeriod?: string;
  notablePeople?: string[];
  externalLinks?: ExternalLink[];
  imageUrl?: string;
  coordinates: Coordinate | null;
  timestamp: number;
  createdAt: number;
  updatedAt: number;
}
```

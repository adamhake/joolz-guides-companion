import { describe, it, expect, vi } from "vitest";
import { renderHook, act } from "@testing-library/react";
import { useVideoSync } from "./useVideoSync";

describe("useVideoSync", () => {
  describe("initial state", () => {
    it("has correct default values", () => {
      const { result } = renderHook(() => useVideoSync());

      expect(result.current.currentTime).toBe(0);
      expect(result.current.duration).toBe(0);
      expect(result.current.isPlaying).toBe(false);
      expect(result.current.isReady).toBe(false);
    });

    it("accepts initial time option", () => {
      const { result } = renderHook(() => useVideoSync({ initialTime: 120 }));

      expect(result.current.currentTime).toBe(120);
    });
  });

  describe("handleTimeUpdate", () => {
    it("updates currentTime when called", () => {
      const { result } = renderHook(() => useVideoSync());

      act(() => {
        result.current.handleTimeUpdate(45.5);
      });

      expect(result.current.currentTime).toBe(45.5);
    });

    it("can be called multiple times", () => {
      const { result } = renderHook(() => useVideoSync());

      act(() => {
        result.current.handleTimeUpdate(10);
      });
      expect(result.current.currentTime).toBe(10);

      act(() => {
        result.current.handleTimeUpdate(20);
      });
      expect(result.current.currentTime).toBe(20);
    });
  });

  describe("handleDurationChange", () => {
    it("updates duration when called", () => {
      const { result } = renderHook(() => useVideoSync());

      act(() => {
        result.current.handleDurationChange(3600);
      });

      expect(result.current.duration).toBe(3600);
    });
  });

  describe("handlePlayStateChange", () => {
    it("updates isPlaying to true", () => {
      const { result } = renderHook(() => useVideoSync());

      act(() => {
        result.current.handlePlayStateChange(true);
      });

      expect(result.current.isPlaying).toBe(true);
    });

    it("updates isPlaying to false", () => {
      const { result } = renderHook(() => useVideoSync());

      // Set to playing first
      act(() => {
        result.current.handlePlayStateChange(true);
      });

      // Then pause
      act(() => {
        result.current.handlePlayStateChange(false);
      });

      expect(result.current.isPlaying).toBe(false);
    });
  });

  describe("handleReady", () => {
    it("sets isReady to true", () => {
      const { result } = renderHook(() => useVideoSync());

      act(() => {
        result.current.handleReady();
      });

      expect(result.current.isReady).toBe(true);
    });
  });

  describe("seekTo", () => {
    it("does not update currentTime when player ref is not set", () => {
      const { result } = renderHook(() => useVideoSync());

      act(() => {
        result.current.seekTo(90);
      });

      // Without player ref, seekTo is a no-op
      expect(result.current.currentTime).toBe(0);
    });

    it("calls player.seekTo and updates time when player ref is available", () => {
      const { result } = renderHook(() => useVideoSync());

      // Mock the player ref
      const mockSeekTo = vi.fn();
      (result.current.playerRef as { current: unknown }).current = {
        seekTo: mockSeekTo,
        play: vi.fn(),
        pause: vi.fn(),
        getCurrentTime: vi.fn(() => 0),
      };

      act(() => {
        result.current.seekTo(60);
      });

      expect(mockSeekTo).toHaveBeenCalledWith(60);
      expect(result.current.currentTime).toBe(60);
    });
  });

  describe("playerRef", () => {
    it("provides a ref object", () => {
      const { result } = renderHook(() => useVideoSync());

      expect(result.current.playerRef).toBeDefined();
      expect(result.current.playerRef.current).toBeNull();
    });
  });

  describe("combined state updates", () => {
    it("tracks full video lifecycle", () => {
      const { result } = renderHook(() => useVideoSync());

      // Set up mock player ref for seek to work
      const mockSeekTo = vi.fn();
      (result.current.playerRef as { current: unknown }).current = {
        seekTo: mockSeekTo,
        play: vi.fn(),
        pause: vi.fn(),
        getCurrentTime: vi.fn(() => 0),
      };

      // Video loads
      act(() => {
        result.current.handleReady();
        result.current.handleDurationChange(600);
      });

      expect(result.current.isReady).toBe(true);
      expect(result.current.duration).toBe(600);
      expect(result.current.isPlaying).toBe(false);

      // User starts playing
      act(() => {
        result.current.handlePlayStateChange(true);
      });

      expect(result.current.isPlaying).toBe(true);

      // Time updates as video plays
      act(() => {
        result.current.handleTimeUpdate(30);
      });
      act(() => {
        result.current.handleTimeUpdate(60);
      });
      act(() => {
        result.current.handleTimeUpdate(90);
      });

      expect(result.current.currentTime).toBe(90);

      // User pauses
      act(() => {
        result.current.handlePlayStateChange(false);
      });

      expect(result.current.isPlaying).toBe(false);
      expect(result.current.currentTime).toBe(90);

      // User seeks to different position
      act(() => {
        result.current.seekTo(300);
      });

      expect(result.current.currentTime).toBe(300);
      expect(mockSeekTo).toHaveBeenCalledWith(300);
    });
  });
});

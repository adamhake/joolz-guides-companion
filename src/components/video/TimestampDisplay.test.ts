import { describe, it, expect } from "vitest";
import { formatTime } from "./TimestampDisplay";

describe("formatTime", () => {
  describe("short durations (under 1 hour)", () => {
    it("formats 0 seconds as 0:00", () => {
      expect(formatTime(0)).toBe("0:00");
    });

    it("formats single digit seconds with padding", () => {
      expect(formatTime(5)).toBe("0:05");
    });

    it("formats double digit seconds", () => {
      expect(formatTime(45)).toBe("0:45");
    });

    it("formats full minute", () => {
      expect(formatTime(60)).toBe("1:00");
    });

    it("formats minutes and seconds", () => {
      expect(formatTime(90)).toBe("1:30");
    });

    it("formats 10+ minutes with padding", () => {
      expect(formatTime(605)).toBe("10:05");
    });

    it("formats just under an hour", () => {
      expect(formatTime(3599)).toBe("59:59");
    });
  });

  describe("long durations (1 hour+)", () => {
    it("formats exactly 1 hour", () => {
      expect(formatTime(3600)).toBe("1:00:00");
    });

    it("formats 1 hour 1 minute 1 second", () => {
      expect(formatTime(3661)).toBe("1:01:01");
    });

    it("formats multi-hour duration", () => {
      expect(formatTime(7325)).toBe("2:02:05");
    });

    it("formats 10+ hours", () => {
      expect(formatTime(36000)).toBe("10:00:00");
    });
  });

  describe("edge cases", () => {
    it("handles decimal seconds by flooring", () => {
      expect(formatTime(90.7)).toBe("1:30");
    });

    it("handles very large values", () => {
      expect(formatTime(86400)).toBe("24:00:00");
    });
  });
});

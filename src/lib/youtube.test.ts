import { describe, it, expect } from "vitest";
import { extractVideoId } from "./youtube";

describe("extractVideoId", () => {
  describe("standard YouTube URLs", () => {
    it("extracts ID from standard watch URL", () => {
      expect(
        extractVideoId("https://www.youtube.com/watch?v=dQw4w9WgXcQ")
      ).toBe("dQw4w9WgXcQ");
    });

    it("extracts ID from watch URL without www", () => {
      expect(extractVideoId("https://youtube.com/watch?v=dQw4w9WgXcQ")).toBe(
        "dQw4w9WgXcQ"
      );
    });

    it("extracts ID from watch URL with additional params", () => {
      expect(
        extractVideoId("https://www.youtube.com/watch?v=dQw4w9WgXcQ&t=120")
      ).toBe("dQw4w9WgXcQ");
    });

    it("extracts ID from watch URL with params before v", () => {
      expect(
        extractVideoId(
          "https://www.youtube.com/watch?feature=share&v=dQw4w9WgXcQ"
        )
      ).toBe("dQw4w9WgXcQ");
    });
  });

  describe("short YouTube URLs", () => {
    it("extracts ID from youtu.be URL", () => {
      expect(extractVideoId("https://youtu.be/dQw4w9WgXcQ")).toBe(
        "dQw4w9WgXcQ"
      );
    });

    it("extracts ID from youtu.be URL with timestamp", () => {
      expect(extractVideoId("https://youtu.be/dQw4w9WgXcQ?t=120")).toBe(
        "dQw4w9WgXcQ"
      );
    });
  });

  describe("embed URLs", () => {
    it("extracts ID from embed URL", () => {
      expect(extractVideoId("https://www.youtube.com/embed/dQw4w9WgXcQ")).toBe(
        "dQw4w9WgXcQ"
      );
    });

    it("extracts ID from embed URL with params", () => {
      expect(
        extractVideoId("https://www.youtube.com/embed/dQw4w9WgXcQ?autoplay=1")
      ).toBe("dQw4w9WgXcQ");
    });
  });

  describe("direct video ID", () => {
    it("accepts valid 11-character video ID", () => {
      expect(extractVideoId("dQw4w9WgXcQ")).toBe("dQw4w9WgXcQ");
    });

    it("accepts ID with underscores and hyphens", () => {
      expect(extractVideoId("abc_123-XYZ")).toBe("abc_123-XYZ");
    });
  });

  describe("invalid inputs", () => {
    it("returns null for empty string", () => {
      expect(extractVideoId("")).toBeNull();
    });

    it("returns null for random text", () => {
      expect(extractVideoId("not a youtube url")).toBeNull();
    });

    it("returns null for too short ID", () => {
      expect(extractVideoId("abc123")).toBeNull();
    });

    it("returns null for too long ID", () => {
      expect(extractVideoId("abcdefghijklm")).toBeNull();
    });

    it("returns null for other video platforms", () => {
      expect(extractVideoId("https://vimeo.com/123456789")).toBeNull();
    });
  });
});

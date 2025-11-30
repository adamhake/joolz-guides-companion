import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { AddPointDialog } from "./AddPointDialog";

describe("AddPointDialog", () => {
  const defaultProps = {
    isOpen: true,
    onClose: vi.fn(),
    coordinates: { lat: 51.5074, lng: -0.1278 },
    currentTimestamp: 120,
    onAddPathPoint: vi.fn(),
    onAddStop: vi.fn(),
  };

  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe("rendering", () => {
    it("renders dialog when open", () => {
      render(<AddPointDialog {...defaultProps} />);

      expect(screen.getByRole("dialog")).toBeInTheDocument();
      expect(screen.getByText(/add to map/i)).toBeInTheDocument();
    });

    it("does not render dialog when closed", () => {
      render(<AddPointDialog {...defaultProps} isOpen={false} />);

      expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    });

    it("does not render when coordinates are null", () => {
      render(<AddPointDialog {...defaultProps} coordinates={null} />);

      expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    });

    it("displays coordinates", () => {
      render(<AddPointDialog {...defaultProps} />);

      expect(screen.getByText(/51\.50740/)).toBeInTheDocument();
      expect(screen.getByText(/-0\.12780/)).toBeInTheDocument();
    });

    it("displays formatted timestamp", () => {
      render(<AddPointDialog {...defaultProps} currentTimestamp={125} />);

      expect(screen.getByText(/2:05/)).toBeInTheDocument();
    });

    it("displays path point option", () => {
      render(<AddPointDialog {...defaultProps} />);

      expect(screen.getByText(/path point/i)).toBeInTheDocument();
      expect(screen.getByText(/waypoint to trace/i)).toBeInTheDocument();
    });

    it("displays tour stop option", () => {
      render(<AddPointDialog {...defaultProps} />);

      expect(screen.getByText(/tour stop/i)).toBeInTheDocument();
      expect(screen.getByText(/point of interest/i)).toBeInTheDocument();
    });

    it("displays cancel button", () => {
      render(<AddPointDialog {...defaultProps} />);

      expect(
        screen.getByRole("button", { name: /cancel/i })
      ).toBeInTheDocument();
    });
  });

  describe("path point selection", () => {
    it("calls onAddPathPoint when path point option clicked", async () => {
      const user = userEvent.setup();
      render(<AddPointDialog {...defaultProps} />);

      const pathPointButton = screen.getByText(/path point/i).closest("button");
      await user.click(pathPointButton!);

      expect(defaultProps.onAddPathPoint).toHaveBeenCalledTimes(1);
    });

    it("calls onClose after adding path point", async () => {
      const user = userEvent.setup();
      render(<AddPointDialog {...defaultProps} />);

      const pathPointButton = screen.getByText(/path point/i).closest("button");
      await user.click(pathPointButton!);

      expect(defaultProps.onClose).toHaveBeenCalledTimes(1);
    });
  });

  describe("stop selection", () => {
    it("calls onAddStop when tour stop option clicked", async () => {
      const user = userEvent.setup();
      render(<AddPointDialog {...defaultProps} />);

      const stopButton = screen.getByText(/tour stop/i).closest("button");
      await user.click(stopButton!);

      expect(defaultProps.onAddStop).toHaveBeenCalledTimes(1);
    });

    it("does not close dialog when adding stop (stop form opens)", async () => {
      const user = userEvent.setup();
      render(<AddPointDialog {...defaultProps} />);

      const stopButton = screen.getByText(/tour stop/i).closest("button");
      await user.click(stopButton!);

      // onClose should NOT be called - the stop form will handle closing
      expect(defaultProps.onClose).not.toHaveBeenCalled();
    });
  });

  describe("cancel", () => {
    it("calls onClose when cancel button clicked", async () => {
      const user = userEvent.setup();
      render(<AddPointDialog {...defaultProps} />);

      await user.click(screen.getByRole("button", { name: /cancel/i }));

      expect(defaultProps.onClose).toHaveBeenCalledTimes(1);
    });
  });

  describe("timestamp formatting", () => {
    it("formats 0 seconds correctly", () => {
      render(<AddPointDialog {...defaultProps} currentTimestamp={0} />);

      expect(screen.getByText(/0:00/)).toBeInTheDocument();
    });

    it("formats minutes and seconds correctly", () => {
      render(<AddPointDialog {...defaultProps} currentTimestamp={65} />);

      expect(screen.getByText(/1:05/)).toBeInTheDocument();
    });

    it("formats hours correctly", () => {
      render(<AddPointDialog {...defaultProps} currentTimestamp={3665} />);

      // 3665 = 1 hour, 1 minute, 5 seconds = 61:05
      expect(screen.getByText(/61:05/)).toBeInTheDocument();
    });
  });
});

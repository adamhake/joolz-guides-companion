import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { StopForm } from "./StopForm";

describe("StopForm", () => {
  const mockOnSubmit = vi.fn();
  const mockOnCancel = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe("rendering", () => {
    it("renders all form fields", () => {
      render(<StopForm onSubmit={mockOnSubmit} onCancel={mockOnCancel} />);

      expect(screen.getByLabelText(/title/i)).toBeInTheDocument();
      expect(screen.getByLabelText(/category/i)).toBeInTheDocument();
      expect(screen.getByLabelText(/description/i)).toBeInTheDocument();
      expect(screen.getByLabelText(/historical period/i)).toBeInTheDocument();
      expect(screen.getByLabelText(/notable people/i)).toBeInTheDocument();
      expect(screen.getByLabelText(/image url/i)).toBeInTheDocument();
    });

    it("renders submit and cancel buttons", () => {
      render(<StopForm onSubmit={mockOnSubmit} onCancel={mockOnCancel} />);

      expect(
        screen.getByRole("button", { name: /add stop/i })
      ).toBeInTheDocument();
      expect(
        screen.getByRole("button", { name: /cancel/i })
      ).toBeInTheDocument();
    });

    it("renders with custom submit label", () => {
      render(
        <StopForm
          onSubmit={mockOnSubmit}
          onCancel={mockOnCancel}
          submitLabel="Save Changes"
        />
      );

      expect(
        screen.getByRole("button", { name: /save changes/i })
      ).toBeInTheDocument();
    });

    it("renders with initial data", () => {
      render(
        <StopForm
          onSubmit={mockOnSubmit}
          onCancel={mockOnCancel}
          initialData={{
            title: "The Museum Tavern",
            description: "Historic pub",
            category: "pub",
          }}
        />
      );

      expect(screen.getByLabelText(/title/i)).toHaveValue("The Museum Tavern");
      expect(screen.getByLabelText(/description/i)).toHaveValue("Historic pub");
    });
  });

  describe("validation", () => {
    it("shows error when title is empty on submit", async () => {
      const user = userEvent.setup();
      render(<StopForm onSubmit={mockOnSubmit} onCancel={mockOnCancel} />);

      await user.click(screen.getByRole("button", { name: /add stop/i }));

      await waitFor(() => {
        expect(screen.getByText(/title is required/i)).toBeInTheDocument();
      });
      expect(mockOnSubmit).not.toHaveBeenCalled();
    });

    it("clears error when user starts typing", async () => {
      const user = userEvent.setup();
      render(<StopForm onSubmit={mockOnSubmit} onCancel={mockOnCancel} />);

      // Submit to trigger error
      await user.click(screen.getByRole("button", { name: /add stop/i }));
      await waitFor(() => {
        expect(screen.getByText(/title is required/i)).toBeInTheDocument();
      });

      // Start typing
      await user.type(screen.getByLabelText(/title/i), "T");

      await waitFor(() => {
        expect(
          screen.queryByText(/title is required/i)
        ).not.toBeInTheDocument();
      });
    });
  });

  describe("submission", () => {
    it("calls onSubmit with form data", async () => {
      const user = userEvent.setup();
      render(<StopForm onSubmit={mockOnSubmit} onCancel={mockOnCancel} />);

      await user.type(screen.getByLabelText(/title/i), "The Museum Tavern");
      await user.type(
        screen.getByLabelText(/description/i),
        "A historic pub near the British Museum"
      );

      await user.click(screen.getByRole("button", { name: /add stop/i }));

      await waitFor(() => {
        expect(mockOnSubmit).toHaveBeenCalledTimes(1);
        expect(mockOnSubmit).toHaveBeenCalledWith(
          expect.objectContaining({
            title: "The Museum Tavern",
            description: "A historic pub near the British Museum",
            category: "landmark", // default
          })
        );
      });
    });

    it("trims whitespace from title", async () => {
      const user = userEvent.setup();
      render(<StopForm onSubmit={mockOnSubmit} onCancel={mockOnCancel} />);

      await user.type(screen.getByLabelText(/title/i), "  The Museum Tavern  ");
      await user.click(screen.getByRole("button", { name: /add stop/i }));

      await waitFor(() => {
        expect(mockOnSubmit).toHaveBeenCalledWith(
          expect.objectContaining({
            title: "The Museum Tavern",
          })
        );
      });
    });

    it("parses notable people from comma-separated string", async () => {
      const user = userEvent.setup();
      render(<StopForm onSubmit={mockOnSubmit} onCancel={mockOnCancel} />);

      await user.type(screen.getByLabelText(/title/i), "Test Location");
      await user.type(
        screen.getByLabelText(/notable people/i),
        "Charles Dickens, Samuel Johnson, Virginia Woolf"
      );
      await user.click(screen.getByRole("button", { name: /add stop/i }));

      await waitFor(() => {
        expect(mockOnSubmit).toHaveBeenCalledWith(
          expect.objectContaining({
            notablePeople: [
              "Charles Dickens",
              "Samuel Johnson",
              "Virginia Woolf",
            ],
          })
        );
      });
    });

    it("omits empty optional fields", async () => {
      const user = userEvent.setup();
      render(<StopForm onSubmit={mockOnSubmit} onCancel={mockOnCancel} />);

      await user.type(screen.getByLabelText(/title/i), "Test Location");
      await user.click(screen.getByRole("button", { name: /add stop/i }));

      await waitFor(() => {
        expect(mockOnSubmit).toHaveBeenCalledWith({
          title: "Test Location",
          category: "landmark",
          description: undefined,
          historicalPeriod: undefined,
          notablePeople: undefined,
          imageUrl: undefined,
        });
      });
    });
  });

  describe("cancel", () => {
    it("calls onCancel when cancel button clicked", async () => {
      const user = userEvent.setup();
      render(<StopForm onSubmit={mockOnSubmit} onCancel={mockOnCancel} />);

      await user.click(screen.getByRole("button", { name: /cancel/i }));

      expect(mockOnCancel).toHaveBeenCalledTimes(1);
    });
  });

  describe("loading state", () => {
    it("disables submit button when loading", () => {
      render(
        <StopForm
          onSubmit={mockOnSubmit}
          onCancel={mockOnCancel}
          isLoading={true}
        />
      );

      expect(screen.getByRole("button", { name: /saving/i })).toBeDisabled();
    });

    it("shows loading text when loading", () => {
      render(
        <StopForm
          onSubmit={mockOnSubmit}
          onCancel={mockOnCancel}
          isLoading={true}
        />
      );

      expect(
        screen.getByRole("button", { name: /saving/i })
      ).toBeInTheDocument();
    });
  });
});

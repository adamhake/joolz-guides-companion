import { Header } from "@/components/layout/Header";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useForm } from "@tanstack/react-form-start";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useMutation } from "convex/react";
import { useState } from "react";
import { api } from "../../../convex/_generated/api";

export const Route = createFileRoute("/edit/")({
  component: CreateTourPage,
});

// Extract video ID from YouTube URL
function extractVideoId(url: string): string | null {
  const patterns = [
    /(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/embed\/)([^&\n?#]+)/,
    /^[a-zA-Z0-9_-]{11}$/, // Direct video ID
  ];

  for (const pattern of patterns) {
    const match = url.match(pattern);
    if (match) {
      return match[1] || match[0];
    }
  }
  return null;
}

function CreateTourPage() {
  const navigate = useNavigate();
  const createTour = useMutation(api.tours.create);
  const [submitError, setSubmitError] = useState<string | null>(null);

  const form = useForm({
    defaultValues: {
      youtubeUrl: "",
      title: "",
      description: "",
    },
    onSubmit: async ({ value }) => {
      setSubmitError(null);

      const videoId = extractVideoId(value.youtubeUrl);
      if (!videoId) {
        setSubmitError("Please enter a valid YouTube URL or video ID");
        return;
      }

      try {
        const tourId = await createTour({
          youtubeVideoId: videoId,
          title: value.title.trim(),
          description: value.description.trim() || undefined,
        });

        void navigate({ to: "/edit/$tourId", params: { tourId } });
      } catch (err) {
        setSubmitError(
          err instanceof Error ? err.message : "Failed to create tour"
        );
      }
    },
  });

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main className="container mx-auto px-4 py-8 max-w-2xl">
        <Card>
          <CardHeader>
            <CardTitle>Create New Tour</CardTitle>
            <CardDescription>
              Add a YouTube walking tour video to create an interactive
              companion experience
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                e.stopPropagation();
                void form.handleSubmit();
              }}
              className="space-y-6"
            >
              <form.Field
                name="youtubeUrl"
                validators={{
                  onBlur: ({ value }) => {
                    if (!value) return "YouTube URL is required";
                    if (!extractVideoId(value)) {
                      return "Please enter a valid YouTube URL or video ID";
                    }
                    return undefined;
                  },
                }}
              >
                {(field) => (
                  <div className="space-y-2">
                    <Label htmlFor="youtube-url">YouTube Video URL</Label>
                    <Input
                      id="youtube-url"
                      placeholder="https://youtube.com/watch?v=... or video ID"
                      value={field.state.value}
                      onChange={(e) => field.handleChange(e.target.value)}
                      onBlur={field.handleBlur}
                    />
                    <p className="text-xs text-muted-foreground">
                      Paste a YouTube URL or just the video ID
                    </p>
                    {field.state.meta.errors.length > 0 && (
                      <p className="text-sm text-destructive">
                        {field.state.meta.errors[0]}
                      </p>
                    )}
                  </div>
                )}
              </form.Field>

              <form.Field
                name="title"
                validators={{
                  onBlur: ({ value }) => {
                    if (!value.trim()) return "Title is required";
                    return undefined;
                  },
                }}
              >
                {(field) => (
                  <div className="space-y-2">
                    <Label htmlFor="title">Tour Title</Label>
                    <Input
                      id="title"
                      placeholder="e.g., The Pubs of Bloomsbury"
                      value={field.state.value}
                      onChange={(e) => field.handleChange(e.target.value)}
                      onBlur={field.handleBlur}
                    />
                    {field.state.meta.errors.length > 0 && (
                      <p className="text-sm text-destructive">
                        {field.state.meta.errors[0]}
                      </p>
                    )}
                  </div>
                )}
              </form.Field>

              <form.Field name="description">
                {(field) => (
                  <div className="space-y-2">
                    <Label htmlFor="description">Description (optional)</Label>
                    <Textarea
                      id="description"
                      placeholder="Brief description of the tour..."
                      value={field.state.value}
                      onChange={(e) => field.handleChange(e.target.value)}
                      rows={3}
                    />
                  </div>
                )}
              </form.Field>

              {submitError && (
                <p className="text-sm text-destructive">{submitError}</p>
              )}

              <form.Subscribe selector={(state) => state.isSubmitting}>
                {(isSubmitting) => (
                  <Button
                    type="submit"
                    className="w-full"
                    disabled={isSubmitting}
                  >
                    {isSubmitting ? "Creating..." : "Create Tour"}
                  </Button>
                )}
              </form.Subscribe>
            </form>
          </CardContent>
        </Card>
      </main>
    </div>
  );
}

import { useState, useEffect } from "react";
import { useAction, useQuery } from "convex/react";
import { api } from "../../../convex/_generated/api";
import type { Id } from "../../../convex/_generated/dataModel";
import { TranscriptInput } from "./TranscriptInput";
import { AnalysisStatusCard } from "./AnalysisStatusCard";
import { SuggestionReviewList } from "./SuggestionReviewList";
import { Button } from "@/components/ui/button";
import { RotateCcw } from "lucide-react";

interface TranscriptAnalyzerProps {
  tourId: Id<"tours">;
}

export function TranscriptAnalyzer({ tourId }: TranscriptAnalyzerProps) {
  const [currentJobId, setCurrentJobId] = useState<Id<"analysisJobs"> | null>(
    null
  );
  const [isStarting, setIsStarting] = useState(false);
  const [startError, setStartError] = useState<string | undefined>();

  // Actions
  const startAnalysis = useAction(api.analysis.startAnalysis);
  const analyzeManual = useAction(api.analysis.analyzeManualTranscript);

  // Query for the latest job for this tour
  const latestJob = useQuery(api.analysisJobs.getByTour, { tourId });

  // Query for the current job if we have one
  const currentJob = useQuery(
    api.analysisJobs.get,
    currentJobId ? { id: currentJobId } : "skip"
  );

  // Use the current job or fall back to latest
  const job = currentJob ?? latestJob;

  // Reset to show input when no active job
  const showInput =
    !job || job.status === "committed" || job.status === "failed";

  // Handle auto-fetch
  const handleAutoFetch = async () => {
    setIsStarting(true);
    setStartError(undefined);
    try {
      const result = await startAnalysis({ tourId });
      if (result.success) {
        setCurrentJobId(result.jobId);
      } else {
        setStartError(result.error);
      }
    } catch (error) {
      setStartError(
        error instanceof Error ? error.message : "Failed to start analysis"
      );
    } finally {
      setIsStarting(false);
    }
  };

  // Handle manual transcript submission
  const handleManualSubmit = async (transcript: string) => {
    setIsStarting(true);
    setStartError(undefined);
    try {
      const result = await analyzeManual({ tourId, transcript });
      if (result.success) {
        setCurrentJobId(result.jobId);
      } else {
        setStartError(result.error);
      }
    } catch (error) {
      setStartError(
        error instanceof Error ? error.message : "Failed to start analysis"
      );
    } finally {
      setIsStarting(false);
    }
  };

  // Handle starting a new analysis (reset)
  const handleStartNew = () => {
    setCurrentJobId(null);
    setStartError(undefined);
  };

  // Update currentJobId when latestJob changes
  useEffect(() => {
    if (latestJob && !currentJobId) {
      // Only set if it's an active job
      if (latestJob.status !== "committed" && latestJob.status !== "failed") {
        setCurrentJobId(latestJob._id);
      }
    }
  }, [latestJob, currentJobId]);

  // Show input form
  if (showInput) {
    return (
      <div className="space-y-4">
        {job?.status === "failed" && (
          <div className="flex items-center justify-between p-3 bg-destructive/10 rounded-lg">
            <span className="text-sm text-destructive">
              Previous analysis failed: {job.error || "Unknown error"}
            </span>
            <Button variant="outline" size="sm" onClick={handleStartNew}>
              <RotateCcw className="h-4 w-4 mr-2" />
              Try Again
            </Button>
          </div>
        )}
        <TranscriptInput
          onAutoFetch={handleAutoFetch}
          onManualSubmit={handleManualSubmit}
          isLoading={isStarting}
          error={startError}
        />
      </div>
    );
  }

  // Show status or review
  if (!job) {
    return null;
  }

  // Processing states
  if (
    job.status === "pending" ||
    job.status === "fetching_transcript" ||
    job.status === "analyzing" ||
    job.status === "geocoding"
  ) {
    return (
      <div className="space-y-4">
        <AnalysisStatusCard status={job.status} error={job.error} />
      </div>
    );
  }

  // Ready for review
  if (job.status === "ready_for_review") {
    return (
      <div className="space-y-4">
        <AnalysisStatusCard status={job.status} />
        <SuggestionReviewList jobId={job._id} />
      </div>
    );
  }

  return null;
}

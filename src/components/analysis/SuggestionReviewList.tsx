import { useMutation, useQuery } from "convex/react";
import { api } from "../../../convex/_generated/api";
import type { Id } from "../../../convex/_generated/dataModel";
import type { LocationSuggestion } from "../../../convex/types";
import { SuggestionCard } from "./SuggestionCard";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Check, X, MapPin, Route, AlertTriangle, Loader2 } from "lucide-react";
import { useState } from "react";

interface SuggestionReviewListProps {
  jobId: Id<"analysisJobs">;
}

export function SuggestionReviewList({ jobId }: SuggestionReviewListProps) {
  const [isCommitting, setIsCommitting] = useState(false);
  const [commitError, setCommitError] = useState<string | null>(null);

  const job = useQuery(api.analysisJobs.get, { id: jobId });
  const updateReview = useMutation(api.analysisJobs.updateSuggestionReview);
  const bulkUpdate = useMutation(api.analysisJobs.bulkUpdateReviewStatus);
  const commitApproved = useMutation(api.analysisJobs.commitApproved);

  if (!job || !job.suggestions) {
    return null;
  }

  const suggestions = job.suggestions;

  // Calculate stats
  const stops = suggestions.filter((s) => s.type === "stop");
  const pathPoints = suggestions.filter((s) => s.type === "pathPoint");
  const approved = suggestions.filter((s) => s.reviewStatus === "approved");
  const rejected = suggestions.filter((s) => s.reviewStatus === "rejected");
  const needsReview = suggestions.filter(
    (s) => s.geocodeStatus === "ambiguous" || s.geocodeStatus === "failed"
  );

  const handleUpdateReview = async (
    id: string,
    status: "approved" | "rejected",
    updates?: Partial<LocationSuggestion>
  ) => {
    // Convert updates to the modifications format expected by the API
    const modifications = updates
      ? {
          placeName: updates.placeName,
          lat: updates.lat,
          lng: updates.lng,
          title: updates.title,
          description: updates.description,
          category: updates.category,
          historicalPeriod: updates.historicalPeriod,
          notablePeople: updates.notablePeople,
        }
      : undefined;

    await updateReview({
      jobId,
      suggestionId: id,
      reviewStatus: status,
      modifications,
    });
  };

  const handleApproveAll = async () => {
    const allIds = suggestions.map((s) => s.id);
    await bulkUpdate({
      jobId,
      suggestionIds: allIds,
      reviewStatus: "approved",
    });
  };

  const handleRejectAll = async () => {
    const allIds = suggestions.map((s) => s.id);
    await bulkUpdate({
      jobId,
      suggestionIds: allIds,
      reviewStatus: "rejected",
    });
  };

  const handleCommit = async () => {
    setIsCommitting(true);
    setCommitError(null);
    try {
      await commitApproved({ jobId });
      // Success - the job status will update via the query
    } catch (error) {
      setCommitError(
        error instanceof Error ? error.message : "Failed to commit suggestions"
      );
    } finally {
      setIsCommitting(false);
    }
  };

  const approvedCount = approved.length;
  const hasApproved = approvedCount > 0;

  return (
    <div className="space-y-4">
      {/* Summary Card */}
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-lg flex items-center justify-between">
            <span>Review Suggestions</span>
            <div className="flex items-center gap-2">
              <Badge variant="outline" className="gap-1">
                <MapPin className="h-3 w-3" />
                {stops.length} stops
              </Badge>
              <Badge variant="outline" className="gap-1">
                <Route className="h-3 w-3" />
                {pathPoints.length} path points
              </Badge>
            </div>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-wrap gap-2 mb-4">
            <Badge
              variant="secondary"
              className="gap-1 bg-green-100 text-green-700"
            >
              <Check className="h-3 w-3" />
              {approved.length} approved
            </Badge>
            <Badge
              variant="secondary"
              className="gap-1 bg-red-100 text-red-700"
            >
              <X className="h-3 w-3" />
              {rejected.length} rejected
            </Badge>
            {needsReview.length > 0 && (
              <Badge variant="destructive" className="gap-1">
                <AlertTriangle className="h-3 w-3" />
                {needsReview.length} need location review
              </Badge>
            )}
          </div>

          {/* Bulk Actions */}
          <div className="flex flex-wrap gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => void handleApproveAll()}
            >
              <Check className="h-4 w-4 mr-1" />
              Approve All
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => void handleRejectAll()}
            >
              <X className="h-4 w-4 mr-1" />
              Reject All
            </Button>
            <div className="flex-1" />
            <Button
              onClick={() => void handleCommit()}
              disabled={!hasApproved || isCommitting}
              className="bg-green-600 hover:bg-green-700"
            >
              {isCommitting ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  Committing...
                </>
              ) : (
                <>
                  <Check className="h-4 w-4 mr-2" />
                  Commit {approvedCount} Suggestion
                  {approvedCount !== 1 ? "s" : ""}
                </>
              )}
            </Button>
          </div>

          {commitError && (
            <p className="text-sm text-destructive mt-2">{commitError}</p>
          )}
        </CardContent>
      </Card>

      {/* Suggestions that need location review first */}
      {needsReview.length > 0 && (
        <div className="space-y-2">
          <h3 className="text-sm font-medium text-destructive flex items-center gap-2">
            <AlertTriangle className="h-4 w-4" />
            Locations Needing Review
          </h3>
          {needsReview.map((suggestion) => (
            <SuggestionCard
              key={suggestion.id}
              suggestion={suggestion}
              onUpdateReview={(...args) => void handleUpdateReview(...args)}
            />
          ))}
        </div>
      )}

      {/* Stops */}
      {stops.length > 0 && (
        <div className="space-y-2">
          <h3 className="text-sm font-medium flex items-center gap-2">
            <MapPin className="h-4 w-4" />
            Stops ({stops.length})
          </h3>
          {stops
            .filter(
              (s) =>
                s.geocodeStatus !== "ambiguous" && s.geocodeStatus !== "failed"
            )
            .map((suggestion) => (
              <SuggestionCard
                key={suggestion.id}
                suggestion={suggestion}
                onUpdateReview={(...args) => void handleUpdateReview(...args)}
              />
            ))}
        </div>
      )}

      {/* Path Points */}
      {pathPoints.length > 0 && (
        <div className="space-y-2">
          <h3 className="text-sm font-medium flex items-center gap-2">
            <Route className="h-4 w-4" />
            Path Points ({pathPoints.length})
          </h3>
          {pathPoints
            .filter(
              (s) =>
                s.geocodeStatus !== "ambiguous" && s.geocodeStatus !== "failed"
            )
            .map((suggestion) => (
              <SuggestionCard
                key={suggestion.id}
                suggestion={suggestion}
                onUpdateReview={(...args) => void handleUpdateReview(...args)}
              />
            ))}
        </div>
      )}
    </div>
  );
}

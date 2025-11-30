import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Loader2,
  FileSearch,
  Brain,
  MapPin,
  CheckCircle,
  XCircle,
} from "lucide-react";
import type { AnalysisJobStatus } from "../../../convex/types";

interface AnalysisStatusCardProps {
  status: AnalysisJobStatus;
  error?: string;
}

const statusConfig: Record<
  AnalysisJobStatus,
  { icon: React.ReactNode; title: string; description: string; color: string }
> = {
  pending: {
    icon: <Loader2 className="h-8 w-8 animate-spin" />,
    title: "Starting Analysis",
    description: "Preparing to analyze the transcript...",
    color: "text-muted-foreground",
  },
  fetching_transcript: {
    icon: <FileSearch className="h-8 w-8 animate-pulse" />,
    title: "Fetching Transcript",
    description: "Downloading the video transcript from YouTube...",
    color: "text-blue-500",
  },
  analyzing: {
    icon: <Brain className="h-8 w-8 animate-pulse" />,
    title: "AI Analysis",
    description: "Claude is analyzing the transcript to extract locations...",
    color: "text-purple-500",
  },
  geocoding: {
    icon: <MapPin className="h-8 w-8 animate-bounce" />,
    title: "Geocoding Locations",
    description: "Converting place names to coordinates...",
    color: "text-green-500",
  },
  ready_for_review: {
    icon: <CheckCircle className="h-8 w-8" />,
    title: "Ready for Review",
    description: "Analysis complete! Review the suggestions below.",
    color: "text-green-600",
  },
  committed: {
    icon: <CheckCircle className="h-8 w-8" />,
    title: "Committed",
    description: "Suggestions have been added to the tour.",
    color: "text-green-600",
  },
  failed: {
    icon: <XCircle className="h-8 w-8" />,
    title: "Analysis Failed",
    description: "Something went wrong during analysis.",
    color: "text-destructive",
  },
};

export function AnalysisStatusCard({ status, error }: AnalysisStatusCardProps) {
  const config = statusConfig[status];

  return (
    <Card>
      <CardHeader className="text-center pb-2">
        <div className={`mx-auto mb-2 ${config.color}`}>{config.icon}</div>
        <CardTitle className="text-lg">{config.title}</CardTitle>
        <CardDescription>
          {status === "failed" && error ? error : config.description}
        </CardDescription>
      </CardHeader>
      {status !== "ready_for_review" &&
        status !== "committed" &&
        status !== "failed" && (
          <CardContent>
            <div className="w-full bg-muted rounded-full h-2">
              <div
                className={`h-2 rounded-full transition-all duration-500 ${
                  status === "pending"
                    ? "w-1/4 bg-muted-foreground"
                    : status === "fetching_transcript"
                      ? "w-2/4 bg-blue-500"
                      : status === "analyzing"
                        ? "w-3/4 bg-purple-500"
                        : "w-full bg-green-500"
                }`}
              />
            </div>
          </CardContent>
        )}
    </Card>
  );
}

import { useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  MapPin,
  Clock,
  Check,
  X,
  AlertTriangle,
  ChevronDown,
  ChevronUp,
  Edit2,
} from "lucide-react";
import type { LocationSuggestion } from "../../../convex/types";
import { LocationPicker } from "./LocationPicker";

interface SuggestionCardProps {
  suggestion: LocationSuggestion;
  onUpdateReview: (
    id: string,
    status: "approved" | "rejected",
    updates?: Partial<LocationSuggestion>
  ) => void;
}

function formatTimestamp(seconds: number): string {
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${mins}:${secs.toString().padStart(2, "0")}`;
}

export function SuggestionCard({
  suggestion,
  onUpdateReview,
}: SuggestionCardProps) {
  const [isExpanded, setIsExpanded] = useState(false);
  const [showLocationPicker, setShowLocationPicker] = useState(false);

  const isApproved = suggestion.reviewStatus === "approved";
  const isRejected = suggestion.reviewStatus === "rejected";

  const handleApprove = () => {
    onUpdateReview(suggestion.id, "approved");
  };

  const handleReject = () => {
    onUpdateReview(suggestion.id, "rejected");
  };

  const handleLocationSelect = (lat: number, lng: number, name?: string) => {
    onUpdateReview(suggestion.id, "approved", {
      lat,
      lng,
      geocodeStatus: "success",
      geocodeConfidence: 1.0,
      placeName: name || suggestion.placeName,
    });
    setShowLocationPicker(false);
  };

  return (
    <Card
      className={`transition-all ${
        isRejected ? "opacity-50" : ""
      } ${isApproved ? "border-green-500/50" : ""}`}
    >
      <CardContent className="p-4">
        {/* Header Row */}
        <div className="flex items-start justify-between gap-4">
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <Badge
                variant={suggestion.type === "stop" ? "default" : "secondary"}
              >
                {suggestion.type === "stop" ? "Stop" : "Path Point"}
              </Badge>
              {suggestion.category && (
                <Badge variant="outline" className="capitalize">
                  {suggestion.category}
                </Badge>
              )}
              {suggestion.geocodeStatus === "ambiguous" && (
                <Badge variant="destructive" className="gap-1">
                  <AlertTriangle className="h-3 w-3" />
                  Needs Review
                </Badge>
              )}
              {suggestion.geocodeStatus === "failed" && (
                <Badge variant="destructive" className="gap-1">
                  <X className="h-3 w-3" />
                  Not Found
                </Badge>
              )}
            </div>

            <h3 className="font-semibold mt-2 truncate">
              {suggestion.title || suggestion.placeName}
            </h3>

            <div className="flex items-center gap-4 mt-1 text-sm text-muted-foreground">
              <span className="flex items-center gap-1">
                <Clock className="h-3 w-3" />
                {formatTimestamp(suggestion.timestampSeconds)}
              </span>
              {suggestion.lat && suggestion.lng && (
                <span className="flex items-center gap-1">
                  <MapPin className="h-3 w-3" />
                  {suggestion.geocodeConfidence !== undefined && (
                    <span>
                      {Math.round(suggestion.geocodeConfidence * 100)}%
                      confidence
                    </span>
                  )}
                </span>
              )}
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex items-center gap-2">
            {(suggestion.geocodeStatus === "ambiguous" ||
              suggestion.geocodeStatus === "failed") && (
              <Button
                variant="outline"
                size="sm"
                onClick={() => setShowLocationPicker(true)}
              >
                <Edit2 className="h-4 w-4" />
              </Button>
            )}
            <Button
              variant={isApproved ? "default" : "outline"}
              size="sm"
              onClick={handleApprove}
              className={isApproved ? "bg-green-600 hover:bg-green-700" : ""}
            >
              <Check className="h-4 w-4" />
            </Button>
            <Button
              variant={isRejected ? "destructive" : "outline"}
              size="sm"
              onClick={handleReject}
            >
              <X className="h-4 w-4" />
            </Button>
          </div>
        </div>

        {/* Description Preview */}
        {suggestion.description && (
          <p className="text-sm text-muted-foreground mt-2 line-clamp-2">
            {suggestion.description}
          </p>
        )}

        {/* Expand/Collapse */}
        {(suggestion.transcriptExcerpt ||
          suggestion.historicalPeriod ||
          suggestion.notablePeople?.length) && (
          <Button
            variant="ghost"
            size="sm"
            className="w-full mt-2"
            onClick={() => setIsExpanded(!isExpanded)}
          >
            {isExpanded ? (
              <>
                <ChevronUp className="h-4 w-4 mr-1" />
                Show Less
              </>
            ) : (
              <>
                <ChevronDown className="h-4 w-4 mr-1" />
                Show More
              </>
            )}
          </Button>
        )}

        {/* Expanded Content */}
        {isExpanded && (
          <div className="mt-3 pt-3 border-t space-y-2">
            {suggestion.transcriptExcerpt && (
              <div>
                <span className="text-xs font-medium text-muted-foreground">
                  Transcript Excerpt:
                </span>
                <p className="text-sm italic mt-1">
                  "{suggestion.transcriptExcerpt}"
                </p>
              </div>
            )}
            {suggestion.historicalPeriod && (
              <div className="flex items-center gap-2">
                <span className="text-xs font-medium text-muted-foreground">
                  Period:
                </span>
                <Badge variant="outline">{suggestion.historicalPeriod}</Badge>
              </div>
            )}
            {suggestion.notablePeople &&
              suggestion.notablePeople.length > 0 && (
                <div>
                  <span className="text-xs font-medium text-muted-foreground">
                    Notable People:
                  </span>
                  <div className="flex flex-wrap gap-1 mt-1">
                    {suggestion.notablePeople.map((person) => (
                      <Badge key={person} variant="secondary">
                        {person}
                      </Badge>
                    ))}
                  </div>
                </div>
              )}
          </div>
        )}

        {/* Location Picker Modal */}
        {showLocationPicker && (
          <LocationPicker
            placeName={suggestion.placeName}
            alternatives={suggestion.alternativeLocations}
            currentLat={suggestion.lat}
            currentLng={suggestion.lng}
            onSelect={handleLocationSelect}
            onClose={() => setShowLocationPicker(false)}
          />
        )}
      </CardContent>
    </Card>
  );
}

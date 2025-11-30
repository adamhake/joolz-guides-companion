import { Link } from "@tanstack/react-router";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { MapPin, Clock, Play } from "lucide-react";
import type { Doc } from "../../../convex/_generated/dataModel";

interface TourCardProps {
  tour: Doc<"tours">;
  pathPointCount?: number;
  stopCount?: number;
}

function formatDuration(seconds?: number): string {
  if (!seconds) return "";
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  if (hours > 0) {
    return `${hours}h ${minutes}m`;
  }
  return `${minutes}m`;
}

export function TourCard({
  tour,
  pathPointCount = 0,
  stopCount = 0,
}: TourCardProps) {
  const thumbnailUrl =
    tour.thumbnailUrl ||
    `https://img.youtube.com/vi/${tour.youtubeVideoId}/mqdefault.jpg`;

  return (
    <Link to="/tour/$tourId" params={{ tourId: tour._id }}>
      <Card className="h-full overflow-hidden hover:shadow-lg transition-shadow cursor-pointer group">
        {/* Thumbnail */}
        <div className="relative aspect-video bg-muted overflow-hidden">
          <img
            src={thumbnailUrl}
            alt={tour.title}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
          />
          <div className="absolute inset-0 bg-black/0 group-hover:bg-black/10 transition-colors" />

          {/* Play indicator */}
          <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
            <div className="w-16 h-16 rounded-full bg-white/90 flex items-center justify-center">
              <Play className="h-8 w-8 text-primary fill-primary ml-1" />
            </div>
          </div>

          {/* Duration badge */}
          {tour.durationSeconds && (
            <div className="absolute bottom-2 right-2 bg-black/80 text-white text-xs px-2 py-1 rounded">
              {formatDuration(tour.durationSeconds)}
            </div>
          )}
        </div>

        <CardHeader className="pb-2">
          <CardTitle className="text-lg line-clamp-2">{tour.title}</CardTitle>
        </CardHeader>

        <CardContent className="pt-0 space-y-3">
          {/* Description */}
          {tour.description && (
            <p className="text-sm text-muted-foreground line-clamp-2">
              {tour.description}
            </p>
          )}

          {/* Stats */}
          <div className="flex items-center gap-4 text-sm text-muted-foreground">
            {stopCount > 0 && (
              <span className="flex items-center gap-1">
                <MapPin className="h-4 w-4" />
                {stopCount} stops
              </span>
            )}
            {pathPointCount > 0 && (
              <span className="flex items-center gap-1">
                <Clock className="h-4 w-4" />
                {pathPointCount} points
              </span>
            )}
          </div>

          {/* Neighborhoods */}
          {tour.neighborhoodsVisited &&
            tour.neighborhoodsVisited.length > 0 && (
              <div className="flex flex-wrap gap-1">
                {tour.neighborhoodsVisited.slice(0, 3).map((neighborhood) => (
                  <Badge
                    key={neighborhood}
                    variant="secondary"
                    className="text-xs"
                  >
                    {neighborhood}
                  </Badge>
                ))}
                {tour.neighborhoodsVisited.length > 3 && (
                  <Badge variant="secondary" className="text-xs">
                    +{tour.neighborhoodsVisited.length - 3}
                  </Badge>
                )}
              </div>
            )}

          {/* Themes */}
          {tour.themes && tour.themes.length > 0 && (
            <div className="flex flex-wrap gap-1">
              {tour.themes.slice(0, 2).map((theme) => (
                <Badge key={theme} variant="outline" className="text-xs">
                  {theme}
                </Badge>
              ))}
              {tour.themes.length > 2 && (
                <Badge variant="outline" className="text-xs">
                  +{tour.themes.length - 2}
                </Badge>
              )}
            </div>
          )}
        </CardContent>
      </Card>
    </Link>
  );
}

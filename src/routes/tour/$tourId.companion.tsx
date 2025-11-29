import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "convex/react";
import { useMemo } from "react";
import { api } from "../../../convex/_generated/api";
import { Id } from "../../../convex/_generated/dataModel";
import { Header } from "@/components/layout/Header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Separator } from "@/components/ui/separator";
import { Button } from "@/components/ui/button";
import { StopIcon } from "@/components/stops/StopIcon";
import { StopBadge } from "@/components/stops/StopBadge";
import {
  TourMap,
  StopMarker,
  StaticPath,
  calculateBounds,
} from "@/components/map";
import { MapPin, Clock, Monitor } from "lucide-react";
import type { StopCategory } from "../../../convex/types";

export const Route = createFileRoute("/tour/$tourId/companion")({
  component: CompanionPage,
});

function formatTimestamp(seconds: number): string {
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${mins}:${String(secs).padStart(2, "0")}`;
}

function CompanionPage() {
  const { tourId } = Route.useParams();
  const tourData = useQuery(api.tours.getFullTour, {
    id: tourId as Id<"tours">,
  });

  // Calculate map bounds from path points
  const mapBounds = useMemo(() => {
    if (!tourData?.pathPoints || tourData.pathPoints.length === 0)
      return undefined;
    return calculateBounds(
      tourData.pathPoints.map((p) => ({ lat: p.lat, lng: p.lng }))
    );
  }, [tourData?.pathPoints]);

  if (tourData === undefined) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Header />
        <main className="container mx-auto px-4 py-8 max-w-2xl">
          <Skeleton className="h-8 w-64 mb-4" />
          <Skeleton className="h-4 w-full mb-2" />
          <Skeleton className="h-4 w-3/4 mb-6" />
          <Skeleton className="h-48 w-full rounded-lg mb-6" />
          <div className="space-y-4">
            {[1, 2, 3].map((i) => (
              <Skeleton key={i} className="h-32 w-full rounded-lg" />
            ))}
          </div>
        </main>
      </div>
    );
  }

  if (tourData === null) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Header />
        <main className="container mx-auto px-4 py-8">
          <h1 className="text-2xl font-bold text-gray-900">Tour not found</h1>
          <p className="text-gray-600 mt-2">
            This tour may have been deleted or doesn't exist.
          </p>
        </main>
      </div>
    );
  }

  const { tour, pathPoints, stops } = tourData;

  // Convert path points to coordinates for the path component
  const pathCoordinates = pathPoints.map((p) => ({ lat: p.lat, lng: p.lng }));

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />
      <main className="container mx-auto px-4 py-8 max-w-2xl">
        {/* Tour Header */}
        <div className="mb-6">
          <div className="flex items-start justify-between gap-4">
            <h1 className="text-2xl md:text-3xl font-bold text-gray-900 tracking-tight">
              {tour.title}
            </h1>
            <Link to="/tour/$tourId" params={{ tourId }}>
              <Button variant="outline" size="sm" className="shrink-0">
                <Monitor className="w-4 h-4 mr-2" />
                Desktop
              </Button>
            </Link>
          </div>
          {tour.description && (
            <p className="text-gray-600 mt-2 leading-relaxed">
              {tour.description}
            </p>
          )}
          <div className="flex flex-wrap gap-2 mt-4">
            {tour.neighborhoodsVisited?.map((hood) => (
              <Badge
                key={hood}
                variant="secondary"
                className="bg-blue-50 text-blue-700 border-blue-200"
              >
                <MapPin className="w-3 h-3 mr-1" />
                {hood}
              </Badge>
            ))}
            {tour.themes?.map((theme) => (
              <Badge key={theme} variant="outline" className="text-gray-600">
                {theme}
              </Badge>
            ))}
          </div>
        </div>

        {/* Static map showing full route */}
        <div className="h-48 rounded-lg overflow-hidden mb-6 border">
          <TourMap
            initialBounds={mapBounds}
            interactive={false}
            className="h-full"
          >
            <StaticPath coordinates={pathCoordinates} variant="static" />
            {stops.map((stop, index) => (
              <StopMarker
                key={stop._id}
                lat={stop.lat}
                lng={stop.lng}
                category={stop.category as StopCategory}
                title={stop.title}
                index={index + 1}
              />
            ))}
          </TourMap>
        </div>

        <Separator className="my-6" />

        {/* Stops List */}
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold text-gray-900">Stops</h2>
          <span className="text-sm text-gray-500">
            {stops.length} locations
          </span>
        </div>

        <div className="space-y-4">
          {stops.map((stop, index) => (
            <Card
              key={stop._id}
              className="overflow-hidden hover:shadow-md transition-shadow"
            >
              <CardHeader className="pb-2">
                <div className="flex items-start gap-3">
                  {/* Stop number with category icon */}
                  <div className="relative">
                    <StopIcon
                      category={stop.category as StopCategory}
                      size="lg"
                      showBackground
                    />
                    <span className="absolute -top-1 -right-1 flex h-5 w-5 items-center justify-center rounded-full bg-white text-xs font-bold text-gray-700 shadow border">
                      {index + 1}
                    </span>
                  </div>

                  <div className="flex-1 min-w-0">
                    <CardTitle className="text-lg text-gray-900">
                      {stop.title}
                    </CardTitle>
                    <div className="flex items-center gap-2 mt-1 flex-wrap">
                      <StopBadge
                        category={stop.category as StopCategory}
                        showIcon={false}
                      />
                      {stop.historicalPeriod && (
                        <Badge variant="secondary" className="text-xs">
                          {stop.historicalPeriod}
                        </Badge>
                      )}
                      <span className="text-xs text-gray-400 font-mono flex items-center gap-1">
                        <Clock className="w-3 h-3" />
                        {formatTimestamp(stop.timestamp)}
                      </span>
                    </div>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                {stop.description && (
                  <p className="text-sm text-gray-600 leading-relaxed mb-3">
                    {stop.description}
                  </p>
                )}
                {stop.notablePeople && stop.notablePeople.length > 0 && (
                  <div className="pt-2 border-t">
                    <p className="text-xs font-medium text-gray-500 mb-2">
                      Notable People
                    </p>
                    <div className="flex flex-wrap gap-1">
                      {stop.notablePeople.map((person) => (
                        <Badge
                          key={person}
                          variant="secondary"
                          className="text-xs bg-violet-50 text-violet-700"
                        >
                          {person}
                        </Badge>
                      ))}
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      </main>
    </div>
  );
}

import { Header } from "@/components/layout/Header";
import { MobileDetector } from "@/components/layout/MobileDetector";
import {
  AnimatedPath,
  calculateBounds,
  CurrentPositionMarker,
  StopMarker,
  TourMap,
} from "@/components/map";
import { interpolatePosition } from "@/components/map/AnimatedPath";
import { StopDrawer } from "@/components/tour/StopDrawer";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { TimestampDisplay } from "@/components/video/TimestampDisplay";
import { YouTubePlayer } from "@/components/video/YouTubePlayer";
import { useVideoSync } from "@/hooks/useVideoSync";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "convex/react";
import { Pencil, Smartphone } from "lucide-react";
import { useMemo, useState } from "react";
import { api } from "../../../convex/_generated/api";
import { Id } from "../../../convex/_generated/dataModel";
import type { StopCategory } from "../../../convex/types";

export const Route = createFileRoute("/tour/$tourId")({
  component: TourViewerPage,
});

function TourViewerPage() {
  const { tourId } = Route.useParams();
  const tourData = useQuery(api.tours.getFullTour, {
    id: tourId as Id<"tours">,
  });
  const [selectedStopId, setSelectedStopId] = useState<string | null>(null);
  const [drawerStopId, setDrawerStopId] = useState<string | null>(null);

  // Video sync state
  const {
    currentTime,
    duration,
    isPlaying,
    handleTimeUpdate,
    handleDurationChange,
    handlePlayStateChange,
    handleReady,
    seekTo,
    playerRef,
  } = useVideoSync();

  // Calculate map bounds from path points
  const mapBounds = useMemo(() => {
    if (!tourData?.pathPoints || tourData.pathPoints.length === 0)
      return undefined;
    return calculateBounds(
      tourData.pathPoints.map((p) => ({ lat: p.lat, lng: p.lng }))
    );
  }, [tourData?.pathPoints]);

  // Calculate current position for the marker
  const currentPosition = useMemo(() => {
    if (!tourData?.pathPoints || tourData.pathPoints.length === 0) return null;
    const pathPointsWithTimestamp = tourData.pathPoints.map((p) => ({
      lat: p.lat,
      lng: p.lng,
      timestamp: p.timestamp,
    }));
    return interpolatePosition(pathPointsWithTimestamp, currentTime);
  }, [tourData?.pathPoints, currentTime]);

  // Find the currently active stop based on video time
  const activeStopId = useMemo(() => {
    if (!tourData?.stops || tourData.stops.length === 0) return null;
    // Find the most recent stop that has been passed
    const passedStops = tourData.stops.filter(
      (s) => s.timestamp <= currentTime
    );
    if (passedStops.length === 0) return null;
    // Get the most recently passed stop
    return passedStops[passedStops.length - 1]._id;
  }, [tourData?.stops, currentTime]);

  if (tourData === undefined) {
    return (
      <div className="min-h-screen bg-background">
        <Header />
        <main className="container mx-auto px-4 py-8">
          <Skeleton className="h-8 w-64 mb-4" />
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 h-[calc(100vh-200px)]">
            <Skeleton className="h-full" />
            <Skeleton className="h-full" />
          </div>
        </main>
      </div>
    );
  }

  if (tourData === null) {
    return (
      <div className="min-h-screen bg-background">
        <Header />
        <main className="container mx-auto px-4 py-8">
          <h1 className="text-2xl font-bold">Tour not found</h1>
        </main>
      </div>
    );
  }

  const { tour, pathPoints, stops } = tourData;

  // Convert path points to the format needed by AnimatedPath
  const animatedPathPoints = pathPoints.map((p) => ({
    lat: p.lat,
    lng: p.lng,
    timestamp: p.timestamp,
  }));

  // Handle clicking on a stop - open drawer (no auto-seek)
  const handleStopClick = (stopId: string) => {
    setSelectedStopId(selectedStopId === stopId ? null : stopId);
    setDrawerStopId(stopId);
  };

  // Handle seeking to stop from drawer
  const handleSeekToStop = (timestamp: number) => {
    seekTo(timestamp);
  };

  // Handle closing drawer
  const handleCloseDrawer = () => {
    setDrawerStopId(null);
  };

  // Get the stop to show in drawer
  const drawerStop = stops.find((s) => s._id === drawerStopId) ?? null;

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <MobileDetector tourId={tourId} />
      <main className="container mx-auto px-4 py-4">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h1 className="text-2xl font-bold">{tour.title}</h1>
            {tour.description && (
              <p className="text-muted-foreground text-sm mt-1">
                {tour.description}
              </p>
            )}
          </div>
          <div className="flex gap-2">
            <Link to="/edit/$tourId" params={{ tourId }}>
              <Button variant="outline" size="sm">
                <Pencil className="w-4 h-4 mr-2" />
                Edit Tour
              </Button>
            </Link>
            <Link to="/tour/$tourId/companion" params={{ tourId }}>
              <Button variant="outline" size="sm">
                <Smartphone className="w-4 h-4 mr-2" />
                Companion Mode
              </Button>
            </Link>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 h-[calc(100vh-200px)]">
          {/* YouTube Player */}
          <div className="flex flex-col gap-3">
            <YouTubePlayer
              ref={playerRef}
              videoId={tour.youtubeVideoId}
              onTimeUpdate={handleTimeUpdate}
              onDurationChange={handleDurationChange}
              onPlayStateChange={handlePlayStateChange}
              onReady={handleReady}
              className="aspect-video"
            />
            <TimestampDisplay
              currentTime={currentTime}
              duration={duration}
              className="px-2"
            />
          </div>

          {/* Interactive Map with Animated Path */}
          <div className="rounded-lg overflow-hidden border">
            <TourMap
              initialBounds={mapBounds}
              interactive={true}
              className="h-full"
            >
              {/* Animated path that grows with video progress */}
              <AnimatedPath
                pathPoints={animatedPathPoints}
                currentTime={currentTime}
                showFuturePath={true}
              />

              {/* Current position marker */}
              {currentPosition && isPlaying && (
                <CurrentPositionMarker
                  lat={currentPosition.lat}
                  lng={currentPosition.lng}
                />
              )}

              {/* Show stop markers */}
              {stops.map((stop, index) => (
                <StopMarker
                  key={stop._id}
                  lat={stop.lat}
                  lng={stop.lng}
                  category={stop.category as StopCategory}
                  title={stop.title}
                  index={index + 1}
                  isActive={activeStopId === stop._id}
                  isSelected={selectedStopId === stop._id}
                  onClick={() => handleStopClick(stop._id)}
                />
              ))}
            </TourMap>
          </div>
        </div>
      </main>

      {/* Stop Information Drawer */}
      <StopDrawer
        stop={drawerStop as Parameters<typeof StopDrawer>[0]["stop"]}
        isOpen={drawerStopId !== null}
        onClose={handleCloseDrawer}
        onSeekToStop={handleSeekToStop}
      />
    </div>
  );
}

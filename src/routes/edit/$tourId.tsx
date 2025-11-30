import { createFileRoute } from "@tanstack/react-router";
import { useMutation, useQuery } from "convex/react";
import { api } from "../../../convex/_generated/api";
import { Id } from "../../../convex/_generated/dataModel";
import { Header } from "@/components/layout/Header";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { ChevronDown, ChevronUp, MapPin, Sparkles } from "lucide-react";
import { YouTubePlayer } from "@/components/video/YouTubePlayer";
import { TimestampDisplay } from "@/components/video/TimestampDisplay";
import { useVideoSync } from "@/hooks/useVideoSync";
import {
  TourMap,
  StaticPath,
  DraggableStopMarker,
  calculateBounds,
} from "@/components/map";
import {
  AddPointDialog,
  StopForm,
  PathPointList,
  GeocodeResultPicker,
  type StopFormData,
} from "@/components/editor";
import { TranscriptAnalyzer } from "@/components/analysis";
import { useGeocode, type GeocodeResponse } from "@/hooks/useGeocode";
import type { StopCategory } from "../../../convex/types";
import { useMemo, useState } from "react";

export const Route = createFileRoute("/edit/$tourId")({
  component: EditTourPage,
});

function EditTourPage() {
  const { tourId } = Route.useParams();
  const tourData = useQuery(api.tours.getFullTour, {
    id: tourId as Id<"tours">,
  });

  // Video sync state
  const {
    currentTime,
    duration,
    handleTimeUpdate,
    handleDurationChange,
    handlePlayStateChange,
    handleReady,
    playerRef,
  } = useVideoSync();

  // Map click state
  const [clickedCoords, setClickedCoords] = useState<{
    lat: number;
    lng: number;
  } | null>(null);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isStopFormOpen, setIsStopFormOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Stop editing state
  const [editingStopId, setEditingStopId] = useState<string | null>(null);

  // Video collapse state
  const [isVideoCollapsed, setIsVideoCollapsed] = useState(false);

  // Geocoding state
  const { geocode, isLoading: isGeocoding } = useGeocode();
  const [geocodeResults, setGeocodeResults] = useState<{
    response: GeocodeResponse;
    searchTerm: string;
    forStopId: string | null; // null means creating new stop
  } | null>(null);

  // Controlled coordinates for stop editing (updated by geocoding)
  const [editingCoords, setEditingCoords] = useState<{
    lat: number | undefined;
    lng: number | undefined;
  }>({ lat: undefined, lng: undefined });

  // Mutations
  const addPathPoint = useMutation(api.pathPoints.add);
  const createStopWithPathPoint = useMutation(api.stops.createWithPathPoint);
  const updateStop = useMutation(api.stops.update);
  const updatePathPoint = useMutation(api.pathPoints.update);

  // Handle map click
  const handleMapClick = (lat: number, lng: number) => {
    setClickedCoords({ lat, lng });
    setIsDialogOpen(true);
  };

  // Handle adding a path point only
  const handleAddPathPoint = () => {
    if (!clickedCoords) return;

    void addPathPoint({
      tourId: tourId as Id<"tours">,
      lat: clickedCoords.lat,
      lng: clickedCoords.lng,
      timestamp: Math.floor(currentTime),
    })
      .then(() => {
        setClickedCoords(null);
      })
      .catch((err) => {
        console.error("Failed to add path point:", err);
      });
  };

  // Handle opening the stop form
  const handleOpenStopForm = () => {
    setIsDialogOpen(false);
    setIsStopFormOpen(true);
  };

  // Handle creating a stop
  const handleCreateStop = (data: StopFormData) => {
    if (!clickedCoords) return;

    setIsSubmitting(true);
    void createStopWithPathPoint({
      tourId: tourId as Id<"tours">,
      lat: clickedCoords.lat,
      lng: clickedCoords.lng,
      timestamp: Math.floor(currentTime),
      title: data.title,
      category: data.category,
      description: data.description,
      historicalPeriod: data.historicalPeriod,
      notablePeople: data.notablePeople,
      imageUrl: data.imageUrl,
    })
      .then(() => {
        setIsStopFormOpen(false);
        setClickedCoords(null);
      })
      .catch((err) => {
        console.error("Failed to create stop:", err);
      })
      .finally(() => {
        setIsSubmitting(false);
      });
  };

  // Handle updating a stop
  const handleUpdateStop = (data: StopFormData) => {
    if (!editingStopId) return;

    const stop = stops.find((s) => s._id === editingStopId);
    if (!stop) return;

    setIsSubmitting(true);

    // Update stop metadata
    void updateStop({
      id: editingStopId as Id<"stops">,
      title: data.title,
      category: data.category,
      description: data.description,
      historicalPeriod: data.historicalPeriod,
      notablePeople: data.notablePeople,
      imageUrl: data.imageUrl,
    })
      .then(() => {
        // Update coordinates if changed
        if (
          data.lat !== undefined &&
          data.lng !== undefined &&
          (data.lat !== stop.lat || data.lng !== stop.lng)
        ) {
          return updatePathPoint({
            id: stop.pathPointId as Id<"pathPoints">,
            lat: data.lat,
            lng: data.lng,
          });
        }
      })
      .then(() => {
        setEditingStopId(null);
        setEditingCoords({ lat: undefined, lng: undefined });
      })
      .catch((err) => {
        console.error("Failed to update stop:", err);
      })
      .finally(() => {
        setIsSubmitting(false);
      });
  };

  // Handle geocoding from stop title
  const handleGeocode = (placeName: string, stopId: string | null) => {
    void geocode(placeName).then((result) => {
      if (result) {
        setGeocodeResults({
          response: result,
          searchTerm: placeName,
          forStopId: stopId,
        });
      }
    });
  };

  // Handle selecting a geocode result
  const handleGeocodeSelect = (lat: number, lng: number) => {
    setEditingCoords({ lat, lng });
    setGeocodeResults(null);
  };

  // Handle starting to edit a stop
  const handleStartEditingStop = (stopId: string) => {
    const stop = stops.find((s) => s._id === stopId);
    if (stop) {
      setEditingStopId(stopId);
      setEditingCoords({ lat: stop.lat, lng: stop.lng });
    }
  };

  // Handle closing edit stop dialog
  const handleCloseEditStop = () => {
    setEditingStopId(null);
    setEditingCoords({ lat: undefined, lng: undefined });
  };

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

  // Get the stop being edited
  const editingStop = editingStopId
    ? stops.find((s) => s._id === editingStopId)
    : null;

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main className="h-[calc(100vh-64px)] flex flex-col">
        {/* Top bar with title */}
        <div className="border-b px-4 py-3 flex items-center justify-between">
          <div>
            <h1 className="text-lg font-semibold">{tour.title}</h1>
            <p className="text-sm text-muted-foreground">
              {pathPoints.length} path points, {stops.length} stops
            </p>
          </div>
          <Badge variant="outline">Editing</Badge>
        </div>

        {/* Main editor area - 40% left panel, 60% map */}
        <div className="flex-1 grid grid-cols-1 lg:grid-cols-[2fr_3fr] gap-0 overflow-hidden">
          {/* Left side: Video + Controls */}
          <div className="border-r flex flex-col overflow-hidden">
            {/* YouTube Player - Collapsible */}
            {isVideoCollapsed ? (
              <div className="h-12 flex items-center justify-between px-3 bg-muted/50 border-b shrink-0">
                <TimestampDisplay
                  currentTime={currentTime}
                  duration={duration}
                />
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() => setIsVideoCollapsed(false)}
                >
                  <ChevronDown className="h-4 w-4 mr-1" />
                  Show Video
                </Button>
              </div>
            ) : (
              <>
                <div className="shrink-0 relative">
                  <YouTubePlayer
                    ref={playerRef}
                    videoId={tour.youtubeVideoId}
                    onTimeUpdate={handleTimeUpdate}
                    onDurationChange={handleDurationChange}
                    onPlayStateChange={handlePlayStateChange}
                    onReady={handleReady}
                    className="aspect-video"
                  />
                  <Button
                    size="icon"
                    variant="secondary"
                    className="absolute top-2 right-2 h-8 w-8 opacity-80 hover:opacity-100"
                    onClick={() => setIsVideoCollapsed(true)}
                  >
                    <ChevronUp className="h-4 w-4" />
                  </Button>
                </div>

                {/* Timestamp display */}
                <div className="border-t p-3 bg-muted/50">
                  <TimestampDisplay
                    currentTime={currentTime}
                    duration={duration}
                  />
                </div>
              </>
            )}

            {/* Path points / Stops list */}
            <div className="flex-1 min-h-0 overflow-auto p-4">
              <Tabs defaultValue="stops">
                <TabsList className="w-full">
                  <TabsTrigger value="stops" className="flex-1">
                    Stops ({stops.length})
                  </TabsTrigger>
                  <TabsTrigger value="path" className="flex-1">
                    Path ({pathPoints.length})
                  </TabsTrigger>
                  <TabsTrigger value="ai" className="flex-1 gap-1">
                    <Sparkles className="h-3 w-3" />
                    AI
                  </TabsTrigger>
                </TabsList>
                <TabsContent value="stops" className="mt-4 space-y-2">
                  {stops.length === 0 ? (
                    <p className="text-sm text-muted-foreground text-center py-8">
                      No stops yet. Click on the map to add stops.
                    </p>
                  ) : (
                    stops.map((stop) => (
                      <Card
                        key={stop._id}
                        className="cursor-pointer hover:bg-accent/50"
                        onClick={() => handleStartEditingStop(stop._id)}
                      >
                        <CardHeader className="p-3">
                          <CardTitle className="text-sm flex items-center gap-2">
                            <MapPin className="h-4 w-4" />
                            {stop.title}
                          </CardTitle>
                        </CardHeader>
                      </Card>
                    ))
                  )}
                </TabsContent>
                <TabsContent value="path" className="mt-4">
                  <PathPointList
                    tourId={tourId as Id<"tours">}
                    pathPoints={pathPoints}
                    stops={stops}
                    onEditStop={(stopId) => handleStartEditingStop(stopId)}
                  />
                </TabsContent>
                <TabsContent value="ai" className="mt-4">
                  <TranscriptAnalyzer tourId={tourId as Id<"tours">} />
                </TabsContent>
              </Tabs>
            </div>
          </div>

          {/* Right side: Map */}
          <div className="relative">
            <TourMap
              initialBounds={mapBounds}
              onMapClick={handleMapClick}
              interactive={true}
              className="h-full"
            >
              {/* Show existing path */}
              {pathPoints.length > 0 && (
                <StaticPath
                  coordinates={pathPoints.map((p) => ({
                    lat: p.lat,
                    lng: p.lng,
                  }))}
                />
              )}

              {/* Show draggable stop markers */}
              {stops.map((stop, index) => (
                <DraggableStopMarker
                  key={stop._id}
                  lat={stop.lat}
                  lng={stop.lng}
                  category={stop.category as StopCategory}
                  title={stop.title}
                  index={index + 1}
                  onClick={() => handleStartEditingStop(stop._id)}
                  onDragEnd={(lat, lng) => {
                    void updatePathPoint({
                      id: stop.pathPointId as Id<"pathPoints">,
                      lat,
                      lng,
                    }).catch((err) => {
                      console.error("Failed to update marker position:", err);
                    });
                  }}
                />
              ))}
            </TourMap>

            {/* Map instructions overlay */}
            {pathPoints.length === 0 && (
              <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                <div className="bg-background/80 backdrop-blur-sm rounded-lg p-4 text-center">
                  <MapPin className="h-8 w-8 mx-auto mb-2 text-muted-foreground" />
                  <p className="text-sm text-muted-foreground">
                    Click on the map to add path points or stops
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>
      </main>

      {/* Add Point Dialog */}
      <AddPointDialog
        isOpen={isDialogOpen}
        onClose={() => {
          setIsDialogOpen(false);
          setClickedCoords(null);
        }}
        coordinates={clickedCoords}
        currentTimestamp={currentTime}
        onAddPathPoint={handleAddPathPoint}
        onAddStop={handleOpenStopForm}
      />

      {/* Stop Form Dialog */}
      <Dialog
        open={isStopFormOpen}
        onOpenChange={(open) => {
          if (!open) {
            setIsStopFormOpen(false);
            setClickedCoords(null);
          }
        }}
      >
        <DialogContent className="sm:max-w-lg max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Add Tour Stop</DialogTitle>
          </DialogHeader>
          <StopForm
            onSubmit={handleCreateStop}
            onCancel={() => {
              setIsStopFormOpen(false);
              setClickedCoords(null);
            }}
            isLoading={isSubmitting}
          />
        </DialogContent>
      </Dialog>

      {/* Edit Stop Dialog */}
      <Dialog
        open={!!editingStopId}
        onOpenChange={(open) => {
          if (!open) {
            handleCloseEditStop();
          }
        }}
      >
        <DialogContent className="sm:max-w-lg max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Edit Stop</DialogTitle>
          </DialogHeader>
          {editingStop && (
            <StopForm
              initialData={{
                title: editingStop.title,
                category: editingStop.category as StopFormData["category"],
                description: editingStop.description,
                historicalPeriod: editingStop.historicalPeriod,
                notablePeople: editingStop.notablePeople,
                imageUrl: editingStop.imageUrl,
              }}
              onSubmit={handleUpdateStop}
              onCancel={handleCloseEditStop}
              isLoading={isSubmitting}
              submitLabel="Save Changes"
              showCoordinates={true}
              onGeocode={(placeName) => handleGeocode(placeName, editingStopId)}
              isGeocoding={isGeocoding}
              controlledLat={editingCoords.lat}
              controlledLng={editingCoords.lng}
              onCoordinatesChange={(lat, lng) => setEditingCoords({ lat, lng })}
            />
          )}
        </DialogContent>
      </Dialog>

      {/* Geocode Result Picker */}
      {geocodeResults && (
        <GeocodeResultPicker
          isOpen={true}
          onClose={() => setGeocodeResults(null)}
          searchTerm={geocodeResults.searchTerm}
          primary={geocodeResults.response.primary}
          alternatives={geocodeResults.response.alternatives}
          onSelect={handleGeocodeSelect}
        />
      )}
    </div>
  );
}

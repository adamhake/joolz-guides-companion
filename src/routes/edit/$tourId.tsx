import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "convex/react";
import { api } from "../../../convex/_generated/api";
import { Id } from "../../../convex/_generated/dataModel";
import { Header } from "@/components/layout/Header";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { MapPin, Play } from "lucide-react";

export const Route = createFileRoute("/edit/$tourId")({
  component: EditTourPage,
});

function EditTourPage() {
  const { tourId } = Route.useParams();
  const tourData = useQuery(api.tours.getFullTour, {
    id: tourId as Id<"tours">,
  });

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

        {/* Main editor area */}
        <div className="flex-1 grid grid-cols-1 lg:grid-cols-2 gap-0 overflow-hidden">
          {/* Left side: Video + Controls */}
          <div className="border-r flex flex-col">
            {/* Video placeholder */}
            <div className="aspect-video bg-muted flex items-center justify-center">
              <div className="text-center text-muted-foreground">
                <Play className="h-12 w-12 mx-auto mb-2" />
                <p>YouTube Player (Phase 7)</p>
                <p className="text-sm">Video ID: {tour.youtubeVideoId}</p>
              </div>
            </div>

            {/* Timestamp display */}
            <div className="border-t p-4 bg-muted/50">
              <p className="text-sm font-mono">Current Time: 00:00</p>
            </div>

            {/* Path points / Stops list */}
            <div className="flex-1 overflow-auto p-4">
              <Tabs defaultValue="stops">
                <TabsList className="w-full">
                  <TabsTrigger value="stops" className="flex-1">
                    Stops ({stops.length})
                  </TabsTrigger>
                  <TabsTrigger value="path" className="flex-1">
                    Path ({pathPoints.length})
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
                <TabsContent value="path" className="mt-4 space-y-2">
                  {pathPoints.length === 0 ? (
                    <p className="text-sm text-muted-foreground text-center py-8">
                      No path points yet. Click on the map to add points.
                    </p>
                  ) : (
                    pathPoints.map((point, index) => (
                      <Card
                        key={point._id}
                        className="cursor-pointer hover:bg-accent/50"
                      >
                        <CardContent className="p-3">
                          <div className="flex items-center justify-between">
                            <span className="text-sm font-mono">
                              Point {index + 1}
                            </span>
                            <span className="text-xs text-muted-foreground">
                              {Math.floor(point.timestamp / 60)}:
                              {String(point.timestamp % 60).padStart(2, "0")}
                            </span>
                          </div>
                          <p className="text-xs text-muted-foreground mt-1">
                            {point.lat.toFixed(5)}, {point.lng.toFixed(5)}
                          </p>
                        </CardContent>
                      </Card>
                    ))
                  )}
                </TabsContent>
              </Tabs>
            </div>
          </div>

          {/* Right side: Map */}
          <div className="bg-muted flex items-center justify-center">
            <div className="text-center text-muted-foreground">
              <MapPin className="h-12 w-12 mx-auto mb-2" />
              <p>Interactive Map (Phase 8)</p>
              <p className="text-sm">Click to add path points or stops</p>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}

import { Header } from "@/components/layout/Header";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "convex/react";
import { Clock, MapPin, Plus } from "lucide-react";
import { api } from "../../convex/_generated/api";

export const Route = createFileRoute("/")({
  component: HomePage,
});

function formatDuration(seconds: number): string {
  const hours = Math.floor(seconds / 3600);
  const mins = Math.floor((seconds % 3600) / 60);
  if (hours > 0) {
    return `${hours}h ${mins}m`;
  }
  return `${mins} min`;
}

function HomePage() {
  const tours = useQuery(api.tours.list);

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />
      <main className="container mx-auto px-4 py-8">
        {/* Page Header */}
        <div className="flex items-start justify-between mb-8">
          <div>
            <h1 className="font-sans text-3xl md:text-4xl font-bold text-gray-900 tracking-tight">
              Walking Tours
            </h1>
            <p className="text-gray-600 mt-2 text-lg">
              Explore London's history through guided walking tours
            </p>
          </div>
          <Button asChild>
            <Link to="/edit">
              <Plus className="w-4 h-4" />
              New Tour
            </Link>
          </Button>
        </div>

        {/* Loading State */}
        {tours === undefined ? (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3].map((i) => (
              <Card key={i} className="overflow-hidden">
                <Skeleton className="aspect-video w-full" />
                <CardHeader>
                  <Skeleton className="h-6 w-3/4" />
                  <Skeleton className="h-4 w-full mt-2" />
                </CardHeader>
                <CardContent>
                  <div className="flex gap-2">
                    <Skeleton className="h-5 w-20" />
                    <Skeleton className="h-5 w-16" />
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        ) : tours.length === 0 ? (
          /* Empty State */
          <Card className="max-w-md mx-auto">
            <CardContent className="pt-12 pb-12 text-center">
              <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-blue-50 flex items-center justify-center">
                <MapPin className="h-8 w-8 text-blue-600" />
              </div>
              <h2 className="text-xl font-semibold text-gray-900 mb-2">
                No tours yet
              </h2>
              <p className="text-gray-600 mb-6">
                Create your first walking tour to get started with your London
                exploration companion.
              </p>
              <Button asChild>
                <Link to="/edit">
                  <Plus className="w-4 h-4" />
                  Create Tour
                </Link>
              </Button>
            </CardContent>
          </Card>
        ) : (
          /* Tour Grid */
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {tours.map((tour) => (
              <Link
                key={tour._id}
                to="/tour/$tourId"
                params={{ tourId: tour._id }}
              >
                <Card className="group overflow-hidden hover:shadow-lg transition-all duration-300 cursor-pointer h-full">
                  {/* Thumbnail */}
                  <div className="aspect-video relative overflow-hidden bg-gray-100">
                    <img
                      src={
                        tour.thumbnailUrl ||
                        `https://img.youtube.com/vi/${tour.youtubeVideoId}/mqdefault.jpg`
                      }
                      alt=""
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                    {/* Duration badge */}
                    {tour.durationSeconds && (
                      <div className="absolute bottom-2 right-2 bg-black/75 text-white text-xs px-2 py-1 rounded flex items-center gap-1">
                        <Clock className="w-3 h-3" />
                        {formatDuration(tour.durationSeconds)}
                      </div>
                    )}
                  </div>

                  {/* Content */}
                  <CardHeader className="pb-2">
                    <CardTitle className="text-lg line-clamp-2 group-hover:text-blue-600 transition-colors">
                      {tour.title}
                    </CardTitle>
                    {tour.description && (
                      <CardDescription className="line-clamp-2">
                        {tour.description}
                      </CardDescription>
                    )}
                  </CardHeader>

                  <CardContent>
                    <div className="space-y-2">
                      {/* Neighborhoods */}
                      {tour.neighborhoodsVisited &&
                        tour.neighborhoodsVisited.length > 0 && (
                          <div className="flex items-start gap-1.5 text-sm text-gray-600">
                            <MapPin className="w-4 h-4 mt-0.5 shrink-0 text-gray-400" />
                            <span className="line-clamp-1">
                              {tour.neighborhoodsVisited.join(" · ")}
                            </span>
                          </div>
                        )}

                      {/* Themes */}
                      {tour.themes && tour.themes.length > 0 && (
                        <div className="flex flex-wrap gap-1.5">
                          {tour.themes.slice(0, 3).map((theme) => (
                            <Badge
                              key={theme}
                              variant="secondary"
                              className="text-xs bg-gray-100 text-gray-600 hover:bg-gray-100"
                            >
                              {theme}
                            </Badge>
                          ))}
                          {tour.themes.length > 3 && (
                            <Badge
                              variant="secondary"
                              className="text-xs bg-gray-100 text-gray-500"
                            >
                              +{tour.themes.length - 3}
                            </Badge>
                          )}
                        </div>
                      )}
                    </div>
                  </CardContent>
                </Card>
              </Link>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}

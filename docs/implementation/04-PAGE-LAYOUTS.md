# Page Layouts & Wireframes

## Overview

This document provides detailed layout specifications for each page, including wireframes, responsive behavior, and CSS/Tailwind guidance.

---

## Global Layout

### App Shell

```
┌─────────────────────────────────────────────────────────────┐
│  Header (fixed)                                             │
├─────────────────────────────────────────────────────────────┤
│                                                             │
│                                                             │
│  Main Content (scrollable)                                  │
│                                                             │
│                                                             │
└─────────────────────────────────────────────────────────────┘
```

```tsx
// src/routes/__root.tsx or layout component

<div className="min-h-screen flex flex-col">
  <Header />
  <main className="flex-1">
    <Outlet />
  </main>
</div>
```

### Header

```
┌─────────────────────────────────────────────────────────────┐
│  🚶 London Walks                              [+ New Tour]  │
└─────────────────────────────────────────────────────────────┘
```

```tsx
<header className="sticky top-0 z-50 border-b bg-background/95 backdrop-blur">
  <div className="container flex h-14 items-center justify-between">
    <Link to="/" className="flex items-center gap-2 font-semibold">
      <span>🚶</span>
      <span>London Walks</span>
    </Link>
    <nav className="flex items-center gap-4">
      <Button asChild size="sm">
        <Link to="/edit">+ New Tour</Link>
      </Button>
    </nav>
  </div>
</header>
```

---

## Home Page (`/`)

### Desktop Layout (≥1024px)

```
┌─────────────────────────────────────────────────────────────┐
│  🚶 London Walks                              [+ New Tour]  │
├─────────────────────────────────────────────────────────────┤
│                                                             │
│  Walking Tours                                              │
│  Explore London's history through video walking tours       │
│                                                             │
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐         │
│  │  Thumbnail  │  │  Thumbnail  │  │  Thumbnail  │         │
│  │             │  │             │  │             │         │
│  │  Tour Title │  │  Tour Title │  │  Tour Title │         │
│  │  📍 Areas   │  │  📍 Areas   │  │  📍 Areas   │         │
│  │  🏷️ Themes  │  │  🏷️ Themes  │  │  🏷️ Themes  │         │
│  │  📌 7 stops │  │  📌 5 stops │  │  📌 9 stops │         │
│  └─────────────┘  └─────────────┘  └─────────────┘         │
│                                                             │
│  ┌─────────────┐  ┌─────────────┐                          │
│  │  Thumbnail  │  │  Thumbnail  │                          │
│  │             │  │             │                          │
│  │  Tour Title │  │  Tour Title │                          │
│  │  ...        │  │  ...        │                          │
│  └─────────────┘  └─────────────┘                          │
│                                                             │
└─────────────────────────────────────────────────────────────┘
```

### Tablet Layout (768px - 1023px)

- 2 cards per row

### Mobile Layout (<768px)

- 1 card per row (full width with horizontal padding)

### Implementation

```tsx
// src/routes/index.tsx

export default function HomePage() {
  const tours = useQuery(api.tours.list);

  if (tours === undefined) {
    return <HomePageSkeleton />;
  }

  return (
    <div className="container py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold tracking-tight">Walking Tours</h1>
        <p className="text-muted-foreground mt-2">
          Explore London's history through video walking tours
        </p>
      </div>

      {tours.length === 0 ? (
        <EmptyState />
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {tours.map((tour) => (
            <TourCard key={tour._id} tour={tour} />
          ))}
        </div>
      )}
    </div>
  );
}

function EmptyState() {
  return (
    <Card className="p-12 text-center">
      <h2 className="text-xl font-semibold mb-2">No tours yet</h2>
      <p className="text-muted-foreground mb-4">
        Create your first walking tour to get started
      </p>
      <Button asChild>
        <Link to="/edit">Create Tour</Link>
      </Button>
    </Card>
  );
}
```

---

## Tour Viewer Page (`/tour/[id]`)

### Desktop Layout - Synced Mode (≥1024px)

```
┌─────────────────────────────────────────────────────────────────────────────┐
│  🚶 London Walks                                               [+ New Tour] │
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                             │
│  The Pubs of Bloomsbury                      [🔗 Synced] [📱 Detached]     │
│  📍 Bloomsbury, Fitzrovia  🏷️ Literary, Georgian                           │
│                                                                             │
├───────────────────────────────────┬─────────────────────────────────────────┤
│                                   │                                         │
│                                   │                                         │
│      YouTube Player               │           Mapbox Map                    │
│      (16:9 aspect ratio)          │                                         │
│                                   │       - Animated path                   │
│                                   │       - Stop markers                    │
│                                   │       - Current position dot            │
│                                   │                                         │
│                                   │                                         │
├───────────────────────────────────┴─────────────────────────────────────────┤
│                                                                             │
│  ──●───────────●─────────────●────────────●──────────●──────────────●──    │
│    │           │             │            │          │              │       │
│    Start     Museum       Tavern       Square      Pub          Church      │
│    0:00       5:32         8:15        12:40      18:00         24:30       │
│                                                                             │
└─────────────────────────────────────────────────────────────────────────────┘
```

### Stop Panel (Slides from right when stop is selected)

```
┌─────────────────────────────────────────┐
│  Stop Panel (Sheet)               [✕]   │
│                                         │
│  🍺 The Museum Tavern                   │
│     Pub • Victorian                     │
│                                         │
│  Historic pub frequented by Karl        │
│  Marx while researching Das Kapital     │
│  at the British Museum reading room.    │
│                                         │
│  👤 Karl Marx, Arthur Conan Doyle       │
│                                         │
│  🔗 Wikipedia                           │
│  🔗 Historic England                    │
│                                         │
│  [Go to this point]  [View on Maps]     │
│                                         │
└─────────────────────────────────────────┘
```

### Tablet Layout (768px - 1023px)

- Video and map stack vertically
- Video on top (full width, 16:9)
- Map below (full width, fixed height ~300px)
- Timeline below map

```
┌─────────────────────────────────────────┐
│  Header                                 │
├─────────────────────────────────────────┤
│  Title + Mode Toggle                    │
├─────────────────────────────────────────┤
│                                         │
│        YouTube Player                   │
│        (full width, 16:9)               │
│                                         │
├─────────────────────────────────────────┤
│                                         │
│        Mapbox Map                       │
│        (full width, 300px)              │
│                                         │
├─────────────────────────────────────────┤
│  Timeline                               │
└─────────────────────────────────────────┘
```

### Mobile Layout (<768px)

- Show mobile detection prompt recommending companion mode
- If user stays, same as tablet but smaller map

### Implementation

```tsx
// src/routes/tour/[id].tsx

export default function TourViewerPage() {
  const { id } = useParams();
  const tourData = useQuery(api.tours.getFullTour, { id: id as Id<"tours"> });
  const [viewMode, setViewMode] = useState<"synced" | "detached">("synced");
  const [selectedStop, setSelectedStop] = useState<Stop | null>(null);

  // Video sync state
  const [currentTime, setCurrentTime] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const playerRef = useRef<YouTubePlayerHandle>(null);

  if (tourData === undefined) return <TourViewerSkeleton />;
  if (tourData === null) return <NotFound />;

  const { tour, pathPoints, stops } = tourData;

  // If detached mode, redirect to companion route
  if (viewMode === "detached") {
    return <Navigate to={`/tour/${id}/companion`} />;
  }

  return (
    <div className="min-h-screen flex flex-col">
      {/* Mobile detector */}
      <MobileDetector tourId={id} />

      {/* Header area */}
      <div className="container py-4">
        <div className="flex items-start justify-between">
          <TourHeader tour={tour} />
          <ViewModeToggle mode={viewMode} onChange={setViewMode} />
        </div>
      </div>

      {/* Main content */}
      <div className="flex-1 container pb-4">
        {/* Video + Map row */}
        <div className="grid gap-4 lg:grid-cols-2 mb-4">
          {/* Video */}
          <div className="aspect-video bg-black rounded-lg overflow-hidden">
            <YouTubePlayer
              ref={playerRef}
              videoId={tour.youtubeVideoId}
              onTimeUpdate={setCurrentTime}
              onPlayStateChange={setIsPlaying}
            />
          </div>

          {/* Map */}
          <div className="aspect-video lg:aspect-auto lg:h-full min-h-[300px] rounded-lg overflow-hidden">
            <TourMap
              pathPoints={pathPoints}
              stops={stops}
              mode="synced"
              currentTime={currentTime}
              onStopClick={setSelectedStop}
              selectedStopId={selectedStop?._id}
            />
          </div>
        </div>

        {/* Timeline */}
        <StopTimeline
          stops={stops.map((s) => ({
            ...s,
            timestamp:
              pathPoints.find((p) => p.stopId === s._id)?.timestamp ?? 0,
          }))}
          currentTime={currentTime}
          onStopClick={setSelectedStop}
          selectedStopId={selectedStop?._id}
        />
      </div>

      {/* Stop detail panel */}
      <StopPanel
        stop={selectedStop}
        isOpen={!!selectedStop}
        onClose={() => setSelectedStop(null)}
        onSeekTo={(time) => playerRef.current?.seekTo(time)}
      />
    </div>
  );
}
```

### CSS Classes for Layout

```css
/* Video/Map split - desktop */
.tour-viewer-grid {
  @apply grid gap-4 lg:grid-cols-2;
}

/* Video container maintains 16:9 */
.video-container {
  @apply aspect-video bg-black rounded-lg overflow-hidden;
}

/* Map container - fills available space on desktop */
.map-container {
  @apply aspect-video lg:aspect-auto lg:h-full min-h-[300px] rounded-lg overflow-hidden;
}
```

---

## Companion View Page (`/tour/[id]/companion`)

### Mobile Layout (Primary Target)

```
┌─────────────────────────────┐
│  🚶 London Walks            │
├─────────────────────────────┤
│                             │
│  The Pubs of Bloomsbury     │
│                             │
│  A walking tour exploring   │
│  the literary history...    │
│                             │
│  📍 Bloomsbury • Fitzrovia  │
│  🏷️ Literary • Georgian     │
│  ⏱️ 45 minutes • 7 stops    │
│                             │
├─────────────────────────────┤
│  🗺️ Route Overview          │
│  ┌─────────────────────┐    │
│  │                     │    │
│  │   Static map with   │    │
│  │   full route +      │    │
│  │   all stop markers  │    │
│  │                     │    │
│  └─────────────────────┘    │
│                             │
├─────────────────────────────┤
│  Stops (7)                  │
│                             │
│  ┌─────────────────────┐    │
│  │ 1. 🏛️ British Museum │    │
│  │    Landmark • 0:00   │    │
│  └─────────────────────┘    │
│                             │
│  ┌─────────────────────┐    │
│  │ 2. 🍺 Museum Tavern  │    │
│  │    Pub • 5:32        │    │
│  │                      │    │
│  │  (expanded details   │    │
│  │   when tapped)       │    │
│  │                      │    │
│  │  Historic pub where  │    │
│  │  Karl Marx...        │    │
│  │                      │    │
│  │  👤 Karl Marx        │    │
│  │  🔗 Wikipedia        │    │
│  └─────────────────────┘    │
│                             │
│  ┌─────────────────────┐    │
│  │ 3. 🏛️ Gordon Square  │    │
│  │    Landmark • 12:15  │    │
│  └─────────────────────┘    │
│                             │
│  ... more stops ...         │
│                             │
├─────────────────────────────┤
│  [Switch to Video Mode]     │
└─────────────────────────────┘
```

### Desktop Layout

- Same content but wider layout
- Map can be larger
- Stop cards in 2-column grid

```
┌─────────────────────────────────────────────────────────────┐
│  🚶 London Walks                              [+ New Tour]  │
├─────────────────────────────────────────────────────────────┤
│                                                             │
│  The Pubs of Bloomsbury            [Switch to Video Mode]   │
│                                                             │
│  A walking tour exploring the literary history of           │
│  Bloomsbury, visiting former homes of famous writers...     │
│                                                             │
│  📍 Bloomsbury • Fitzrovia   🏷️ Literary • Georgian         │
│  ⏱️ 45 minutes • 7 stops                                    │
│                                                             │
├────────────────────────────┬────────────────────────────────┤
│                            │  Stops (7)                     │
│   🗺️ Route Map              │                                │
│   ┌────────────────────┐   │  ┌────────────┐ ┌────────────┐ │
│   │                    │   │  │ 1. British │ │ 2. Museum  │ │
│   │   Full static      │   │  │    Museum  │ │    Tavern  │ │
│   │   map              │   │  └────────────┘ └────────────┘ │
│   │                    │   │                                │
│   │                    │   │  ┌────────────┐ ┌────────────┐ │
│   │                    │   │  │ 3. Gordon  │ │ 4. Lamb &  │ │
│   │                    │   │  │    Square  │ │    Flag    │ │
│   └────────────────────┘   │  └────────────┘ └────────────┘ │
│                            │                                │
└────────────────────────────┴────────────────────────────────┘
```

### Implementation

```tsx
// src/routes/tour/[id]/companion.tsx

export default function CompanionViewPage() {
  const { id } = useParams();
  const tourData = useQuery(api.tours.getTourWithStops, {
    id: id as Id<"tours">,
  });
  const [expandedStopId, setExpandedStopId] = useState<string | null>(null);
  const navigate = useNavigate();

  if (tourData === undefined) return <CompanionSkeleton />;
  if (tourData === null) return <NotFound />;

  const { tour, stops } = tourData;

  return (
    <div className="min-h-screen">
      <div className="container py-6">
        {/* Header with switch button */}
        <div className="flex items-start justify-between mb-6">
          <div>
            <h1 className="text-2xl font-bold">{tour.title}</h1>
            {tour.description && (
              <p className="text-muted-foreground mt-2 max-w-2xl">
                {tour.description}
              </p>
            )}
          </div>
          <Button variant="outline" onClick={() => navigate(`/tour/${id}`)}>
            Switch to Video Mode
          </Button>
        </div>

        {/* Metadata badges */}
        <TourMetadata tour={tour} stopCount={stops.length} />

        {/* Main content - responsive grid */}
        <div className="grid gap-6 lg:grid-cols-2 mt-8">
          {/* Map section */}
          <div>
            <h2 className="text-lg font-semibold mb-3">Route Overview</h2>
            <div className="aspect-square lg:aspect-[4/3] rounded-lg overflow-hidden">
              <TourMap
                pathPoints={stops.map((s) => ({
                  _id: s.pathPointId,
                  tourId: s.tourId,
                  lat: s.coordinates?.lat ?? 0,
                  lng: s.coordinates?.lng ?? 0,
                  timestamp: s.timestamp,
                  sortOrder: 0,
                  createdAt: 0,
                }))}
                stops={stops}
                mode="detached"
                onStopClick={(stop) =>
                  setExpandedStopId(
                    expandedStopId === stop._id ? null : stop._id
                  )
                }
                selectedStopId={expandedStopId}
              />
            </div>
          </div>

          {/* Stops list */}
          <div>
            <h2 className="text-lg font-semibold mb-3">
              Stops ({stops.length})
            </h2>
            <div className="space-y-3">
              {stops.map((stop, index) => (
                <StopCardExpandable
                  key={stop._id}
                  stop={stop}
                  index={index + 1}
                  isExpanded={expandedStopId === stop._id}
                  onToggle={() =>
                    setExpandedStopId(
                      expandedStopId === stop._id ? null : stop._id
                    )
                  }
                />
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
```

---

## Editor Pages

### Create Tour Page (`/edit`)

```
┌─────────────────────────────────────────────────────────────┐
│  🚶 London Walks                              [+ New Tour]  │
├─────────────────────────────────────────────────────────────┤
│                                                             │
│  Create New Tour                                            │
│                                                             │
│  ┌─────────────────────────────────────────────────────┐   │
│  │                                                      │   │
│  │  YouTube Video                                       │   │
│  │  ┌────────────────────────────────────────────────┐ │   │
│  │  │ https://youtube.com/watch?v=...              │ │   │
│  │  └────────────────────────────────────────────────┘ │   │
│  │                                                      │   │
│  │  ┌────────────────────────────────────────────────┐ │   │
│  │  │                                                │ │   │
│  │  │     Video Preview (after valid URL)           │ │   │
│  │  │                                                │ │   │
│  │  └────────────────────────────────────────────────┘ │   │
│  │                                                      │   │
│  │  Title *                                             │   │
│  │  ┌────────────────────────────────────────────────┐ │   │
│  │  │ The Pubs of Bloomsbury                        │ │   │
│  │  └────────────────────────────────────────────────┘ │   │
│  │                                                      │   │
│  │  Description                                         │   │
│  │  ┌────────────────────────────────────────────────┐ │   │
│  │  │ A walking tour exploring...                   │ │   │
│  │  │                                                │ │   │
│  │  └────────────────────────────────────────────────┘ │   │
│  │                                                      │   │
│  │  Neighborhoods                                       │   │
│  │  ┌────────────────────────────────────────────────┐ │   │
│  │  │ [Bloomsbury ✕] [Fitzrovia ✕] [+ Add]         │ │   │
│  │  └────────────────────────────────────────────────┘ │   │
│  │                                                      │   │
│  │  Themes                                              │   │
│  │  ┌────────────────────────────────────────────────┐ │   │
│  │  │ [Literary ✕] [Georgian ✕] [+ Add]            │ │   │
│  │  └────────────────────────────────────────────────┘ │   │
│  │                                                      │   │
│  │                          [Cancel]  [Create Tour]    │   │
│  │                                                      │   │
│  └─────────────────────────────────────────────────────┘   │
│                                                             │
└─────────────────────────────────────────────────────────────┘
```

### Edit Tour Page (`/edit/[id]`)

```
┌─────────────────────────────────────────────────────────────────────────────┐
│  🚶 London Walks                                               [+ New Tour] │
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                             │
│  Editing: The Pubs of Bloomsbury                [Preview] [Back to Tours]   │
│  Auto-saved • Last saved 2 seconds ago                                      │
│                                                                             │
├───────────────────────────────────┬─────────────────────────────────────────┤
│                                   │                                         │
│  YouTube Player                   │   Mapbox Map (Clickable)                │
│  ┌─────────────────────────────┐ │   ┌─────────────────────────────────┐   │
│  │                             │ │   │                                 │   │
│  │                             │ │   │  Click anywhere to add a        │   │
│  │                             │ │   │  path point or stop             │   │
│  │                             │ │   │                                 │   │
│  │                             │ │   │  • Shows existing path          │   │
│  └─────────────────────────────┘ │   │  • Shows existing stops         │   │
│                                   │   │                                 │   │
│  Current time: 5:32               │   └─────────────────────────────────┘   │
│  [◀◀] [▶/❚❚] [▶▶]                │                                         │
│                                   │                                         │
├───────────────────────────────────┴─────────────────────────────────────────┤
│                                                                             │
│  Tabs: [Tour Info] [Path & Stops]                                          │
│                                                                             │
│  ┌─────────────────────────────────────────────────────────────────────┐   │
│  │  Path Points & Stops                              [+ Add at End]    │   │
│  │                                                                      │   │
│  │  ⋮⋮  1   📍  51.5194, -0.1270    0:00                        [🗑]   │   │
│  │  ⋮⋮  2   🏛️  British Museum      2:00    [Edit]              [🗑]   │   │
│  │  ⋮⋮  3   📍  51.5175, -0.1250    4:30                        [🗑]   │   │
│  │  ⋮⋮  4   🍺  Museum Tavern       5:32    [Edit]              [🗑]   │   │
│  │  ⋮⋮  5   📍  51.5160, -0.1235    8:00                        [🗑]   │   │
│  │  ⋮⋮  6   🏛️  Gordon Square      12:15    [Edit]              [🗑]   │   │
│  │                                                                      │   │
│  │  Drag to reorder • Click [Edit] to modify stop details              │   │
│  └─────────────────────────────────────────────────────────────────────┘   │
│                                                                             │
└─────────────────────────────────────────────────────────────────────────────┘
```

### Add Point Dialog (appears after map click)

```
┌─────────────────────────────────────────┐
│  Add to Map                       [✕]   │
│                                         │
│  📍 51.5180, -0.1260                    │
│  ⏱️ Current timestamp: 5:32             │
│                                         │
│  What would you like to add?            │
│                                         │
│  ┌─────────────────────────────────┐   │
│  │  📍 Path Point                  │   │
│  │                                  │   │
│  │  A waypoint to trace the        │   │
│  │  walking route                   │   │
│  └─────────────────────────────────┘   │
│                                         │
│  ┌─────────────────────────────────┐   │
│  │  🏛️ Tour Stop                   │   │
│  │                                  │   │
│  │  A point of interest with       │   │
│  │  details (also adds to path)    │   │
│  └─────────────────────────────────┘   │
│                                         │
│                            [Cancel]     │
└─────────────────────────────────────────┘
```

### Stop Form Dialog (after selecting "Tour Stop")

```
┌─────────────────────────────────────────────────────────────┐
│  Add Tour Stop                                        [✕]   │
│                                                             │
│  📍 51.5180, -0.1260  •  ⏱️ 5:32                            │
│                                                             │
│  Title *                                                    │
│  ┌───────────────────────────────────────────────────────┐ │
│  │ The Museum Tavern                                     │ │
│  └───────────────────────────────────────────────────────┘ │
│                                                             │
│  Category *                                                 │
│  ┌───────────────────────────────────────────────────────┐ │
│  │ Pub                                               ▼  │ │
│  └───────────────────────────────────────────────────────┘ │
│                                                             │
│  Description                                                │
│  ┌───────────────────────────────────────────────────────┐ │
│  │ Historic pub frequented by Karl Marx while           │ │
│  │ researching Das Kapital...                           │ │
│  │                                                       │ │
│  └───────────────────────────────────────────────────────┘ │
│                                                             │
│  Historical Period                                          │
│  ┌───────────────────────────────────────────────────────┐ │
│  │ Victorian                                             │ │
│  └───────────────────────────────────────────────────────┘ │
│                                                             │
│  Notable People                                             │
│  ┌───────────────────────────────────────────────────────┐ │
│  │ [Karl Marx ✕] [Arthur Conan Doyle ✕] [+ Add]        │ │
│  └───────────────────────────────────────────────────────┘ │
│                                                             │
│  External Links                                             │
│  ┌───────────────────────────────────────────────────────┐ │
│  │ Wikipedia    │ https://en.wikipedia.org/...    [🗑]  │ │
│  │ ─────────────┼──────────────────────────────────────  │ │
│  │ [+ Add Link]                                          │ │
│  └───────────────────────────────────────────────────────┘ │
│                                                             │
│                                   [Cancel]  [Add Stop]      │
└─────────────────────────────────────────────────────────────┘
```

### Implementation

```tsx
// src/routes/edit/[id].tsx

export default function EditTourPage() {
  const { id } = useParams();
  const tourData = useQuery(api.tours.getFullTour, { id: id as Id<"tours"> });

  // Video state
  const [currentTime, setCurrentTime] = useState(0);
  const playerRef = useRef<YouTubePlayerHandle>(null);

  // Map click state
  const [pendingClick, setPendingClick] = useState<{
    lat: number;
    lng: number;
  } | null>(null);
  const [showAddDialog, setShowAddDialog] = useState(false);
  const [showStopForm, setShowStopForm] = useState(false);

  // Mutations
  const addPathPoint = useMutation(api.pathPoints.add);
  const addStopWithPathPoint = useMutation(api.stops.createWithPathPoint);

  if (tourData === undefined) return <EditorSkeleton />;
  if (tourData === null) return <NotFound />;

  const { tour, pathPoints, stops } = tourData;

  const handleMapClick = (coords: { lat: number; lng: number }) => {
    setPendingClick(coords);
    setShowAddDialog(true);
  };

  const handleAddPathPoint = async () => {
    if (!pendingClick) return;
    await addPathPoint({
      tourId: tour._id,
      lat: pendingClick.lat,
      lng: pendingClick.lng,
      timestamp: currentTime,
    });
    setShowAddDialog(false);
    setPendingClick(null);
  };

  const handleAddStopClick = () => {
    setShowAddDialog(false);
    setShowStopForm(true);
  };

  const handleStopFormSubmit = async (data: StopFormData) => {
    if (!pendingClick) return;
    await addStopWithPathPoint({
      tourId: tour._id,
      lat: pendingClick.lat,
      lng: pendingClick.lng,
      timestamp: currentTime,
      ...data,
    });
    setShowStopForm(false);
    setPendingClick(null);
  };

  return (
    <div className="min-h-screen">
      {/* Editor toolbar */}
      <EditorToolbar tourId={id} />

      <div className="container py-4">
        {/* Video + Map row */}
        <div className="grid gap-4 lg:grid-cols-2 mb-6">
          {/* Video with controls */}
          <div>
            <div className="aspect-video bg-black rounded-lg overflow-hidden mb-2">
              <YouTubePlayer
                ref={playerRef}
                videoId={tour.youtubeVideoId}
                onTimeUpdate={setCurrentTime}
              />
            </div>
            <TimestampDisplay currentTime={currentTime} />
          </div>

          {/* Clickable map */}
          <div className="aspect-video lg:aspect-auto lg:h-full min-h-[300px] rounded-lg overflow-hidden border-2 border-dashed border-muted-foreground/25">
            <TourMap
              pathPoints={pathPoints}
              stops={stops}
              mode="editor"
              onMapClick={handleMapClick}
            />
          </div>
        </div>

        {/* Tabs for tour info / path & stops */}
        <Tabs defaultValue="path">
          <TabsList>
            <TabsTrigger value="info">Tour Info</TabsTrigger>
            <TabsTrigger value="path">Path & Stops</TabsTrigger>
          </TabsList>

          <TabsContent value="info">
            <TourForm initialData={tour} onSubmit={handleUpdateTour} isEdit />
          </TabsContent>

          <TabsContent value="path">
            <PathPointList
              pathPoints={pathPoints}
              stops={stops}
              onDelete={handleDeletePathPoint}
              onPromoteToStop={handlePromoteToStop}
              onReorder={handleReorder}
              onEditStop={handleEditStop}
            />
          </TabsContent>
        </Tabs>
      </div>

      {/* Add point dialog */}
      <AddPointDialog
        isOpen={showAddDialog}
        onClose={() => {
          setShowAddDialog(false);
          setPendingClick(null);
        }}
        coordinates={pendingClick}
        currentTimestamp={currentTime}
        onAddPathPoint={handleAddPathPoint}
        onAddStop={handleAddStopClick}
      />

      {/* Stop form dialog */}
      <Dialog open={showStopForm} onOpenChange={setShowStopForm}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>Add Tour Stop</DialogTitle>
          </DialogHeader>
          <StopForm
            onSubmit={handleStopFormSubmit}
            onCancel={() => {
              setShowStopForm(false);
              setPendingClick(null);
            }}
          />
        </DialogContent>
      </Dialog>
    </div>
  );
}
```

---

## Responsive Breakpoints

| Breakpoint | Width  | Usage                           |
| ---------- | ------ | ------------------------------- |
| `sm`       | 640px  | Mobile landscape, small tablets |
| `md`       | 768px  | Tablets                         |
| `lg`       | 1024px | Desktop, side-by-side layouts   |
| `xl`       | 1280px | Large desktop                   |
| `2xl`      | 1536px | Extra large screens             |

### Key Responsive Behaviors

1. **Home Page Grid**: 1 col → 2 cols (sm) → 3 cols (lg)
2. **Video/Map Split**: Stacked → Side-by-side (lg)
3. **Companion View**: Single column → Two column (lg)
4. **Stop Panel**: Full screen on mobile, side sheet on desktop

---

## Z-Index Scale

| Layer            | Z-Index | Usage                    |
| ---------------- | ------- | ------------------------ |
| Base             | 0       | Default content          |
| Map markers      | 10      | Stop markers             |
| Current position | 20      | Animated position marker |
| Tooltips         | 30      | Marker tooltips          |
| Header           | 50      | Sticky header            |
| Dialogs          | 100     | Modal dialogs            |
| Sheets           | 100     | Slide-out panels         |
| Toasts           | 200     | Notifications            |

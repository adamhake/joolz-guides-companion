# Component Specifications

## Overview

This document provides detailed specifications for each component including props interfaces, implementation notes, and key behaviors.

---

## Map Components

### TourMap

The main map container component that wraps Mapbox GL and coordinates all map-related children.

```typescript
// src/components/map/TourMap.tsx

interface TourMapProps {
  // Data
  pathPoints: PathPoint[];
  stops: Stop[];

  // Mode
  mode: "synced" | "detached" | "editor";

  // Synced mode props
  currentTime?: number; // Current video time in seconds

  // Editor mode props
  onMapClick?: (coords: { lat: number; lng: number }) => void;

  // Interaction
  onStopClick?: (stop: Stop) => void;
  selectedStopId?: string | null;

  // Map options
  initialCenter?: { lat: number; lng: number };
  initialZoom?: number;

  // Styling
  className?: string;
}
```

**Implementation Notes:**

- Use `react-map-gl` with Mapbox GL JS
- Default center: London (51.5074, -0.1278)
- Default zoom: 14 (good for walking tours)
- Map style: Use a light style that shows streets clearly (e.g., `mapbox://styles/mapbox/light-v11`)
- In editor mode, add a click handler that captures coordinates
- Fit bounds to path points on initial load

**Key Behaviors:**

- In `synced` mode: Render AnimatedPath and CurrentPositionMarker
- In `detached` mode: Render StaticPath only
- In `editor` mode: Render StaticPath and handle clicks
- Always render StopMarkers for all stops

```typescript
// Example usage
<TourMap
  pathPoints={pathPoints}
  stops={stops}
  mode="synced"
  currentTime={currentVideoTime}
  onStopClick={handleStopClick}
  selectedStopId={selectedStop?._id}
/>
```

---

### AnimatedPath

Renders the walking path that grows as the video progresses.

```typescript
// src/components/map/AnimatedPath.tsx

interface AnimatedPathProps {
  pathPoints: PathPoint[];
  currentTime: number;
  color?: string; // Default: '#3B82F6' (blue-500)
  width?: number; // Default: 4
  opacity?: number; // Default: 0.8
}
```

**Implementation Notes:**

- Use Mapbox GL `line` layer type
- Calculate visible coordinates using interpolation (see usePathProgress hook)
- Update path coordinates reactively when currentTime changes
- Use smooth line joins for natural appearance

**Path Calculation Logic:**

```typescript
function getVisiblePath(pathPoints: PathPoint[], currentTime: number) {
  const passedPoints = pathPoints.filter((p) => p.timestamp <= currentTime);

  if (passedPoints.length === 0) return [];

  const nextPoint = pathPoints.find((p) => p.timestamp > currentTime);

  if (!nextPoint) {
    // Past the last point, show full path
    return passedPoints.map((p) => [p.lng, p.lat]);
  }

  const lastPassed = passedPoints[passedPoints.length - 1];
  const progress =
    (currentTime - lastPassed.timestamp) /
    (nextPoint.timestamp - lastPassed.timestamp);

  // Interpolate current position
  const currentLng =
    lastPassed.lng + (nextPoint.lng - lastPassed.lng) * progress;
  const currentLat =
    lastPassed.lat + (nextPoint.lat - lastPassed.lat) * progress;

  return [...passedPoints.map((p) => [p.lng, p.lat]), [currentLng, currentLat]];
}
```

---

### StaticPath

Renders the complete walking path (for detached/editor modes).

```typescript
// src/components/map/StaticPath.tsx

interface StaticPathProps {
  pathPoints: PathPoint[];
  color?: string; // Default: '#3B82F6'
  width?: number; // Default: 3
  opacity?: number; // Default: 0.6
  dashed?: boolean; // Default: false
}
```

**Implementation Notes:**

- Simpler than AnimatedPath - just renders all points
- Can optionally show as dashed line (useful in editor to distinguish from animated version)
- Order points by sortOrder before rendering

---

### StopMarker

Custom marker for points of interest.

```typescript
// src/components/map/StopMarker.tsx

interface StopMarkerProps {
  stop: Stop;
  coordinates: { lat: number; lng: number };
  isActive?: boolean; // Currently in video time range
  isSelected?: boolean; // User has clicked on it
  onClick?: () => void;
}
```

**Implementation Notes:**

- Use Mapbox GL Marker with custom HTML element
- Style based on category (different colors/icons per type)
- Animate or highlight when active
- Show tooltip on hover with stop title

**Category Icons/Colors:**

```typescript
const categoryConfig: Record<StopCategory, { color: string; icon: string }> = {
  pub: { color: "#B45309", icon: "🍺" }, // amber-700
  landmark: { color: "#1D4ED8", icon: "🏛️" }, // blue-700
  residence: { color: "#7C3AED", icon: "🏠" }, // violet-600
  park: { color: "#15803D", icon: "🌳" }, // green-700
  church: { color: "#6B7280", icon: "⛪" }, // gray-500
  museum: { color: "#B91C1C", icon: "🏛️" }, // red-700
  shop: { color: "#EA580C", icon: "🛍️" }, // orange-600
  restaurant: { color: "#DC2626", icon: "🍽️" }, // red-600
  theater: { color: "#9333EA", icon: "🎭" }, // purple-600
  other: { color: "#6B7280", icon: "📍" }, // gray-500
};
```

**Marker Styling:**

```tsx
<div
  className={cn(
    "w-8 h-8 rounded-full flex items-center justify-center",
    "border-2 border-white shadow-lg cursor-pointer",
    "transition-transform duration-200",
    isSelected && "scale-125 ring-2 ring-blue-500",
    isActive && "animate-pulse"
  )}
  style={{ backgroundColor: categoryConfig[stop.category].color }}
>
  <span className="text-sm">{categoryConfig[stop.category].icon}</span>
</div>
```

---

### CurrentPositionMarker

Shows the current position along the path during video playback.

```typescript
// src/components/map/CurrentPositionMarker.tsx

interface CurrentPositionMarkerProps {
  coordinates: { lat: number; lng: number };
}
```

**Implementation Notes:**

- Render as a pulsing blue dot
- Position is calculated using the same interpolation as AnimatedPath
- Should appear "on top of" the path line

**Styling:**

```tsx
<div className="relative">
  {/* Pulse ring */}
  <div className="absolute w-6 h-6 bg-blue-500/30 rounded-full animate-ping" />
  {/* Solid dot */}
  <div className="w-4 h-4 bg-blue-500 rounded-full border-2 border-white shadow-lg" />
</div>
```

---

### MapClickHandler

Handles map clicks in editor mode.

```typescript
// src/components/map/MapClickHandler.tsx

interface MapClickHandlerProps {
  onCoordinatesSelected: (coords: { lat: number; lng: number }) => void;
  enabled?: boolean;
}
```

**Implementation Notes:**

- Uses Mapbox's click event
- Only active when enabled prop is true
- Converts click event to lat/lng coordinates
- Could show a temporary marker at click position before confirmation

---

## Video Components

### YouTubePlayer

Wrapper around react-youtube with sync integration.

```typescript
// src/components/video/YouTubePlayer.tsx

interface YouTubePlayerProps {
  videoId: string;
  onTimeUpdate?: (time: number) => void;
  onDurationChange?: (duration: number) => void;
  onPlayStateChange?: (isPlaying: boolean) => void;
  onReady?: () => void;

  // Imperative control via ref
  ref?: React.RefObject<YouTubePlayerHandle>;

  // Styling
  className?: string;
}

interface YouTubePlayerHandle {
  seekTo: (seconds: number) => void;
  play: () => void;
  pause: () => void;
  getCurrentTime: () => number;
}
```

**Implementation Notes:**

- Use `react-youtube` package
- Set up interval to poll current time (YouTube API doesn't emit continuous time events)
- Polling interval: 250ms for smooth map animation
- Handle player state changes (playing, paused, buffering, ended)
- Expose imperative methods via ref

```typescript
// Time polling setup
useEffect(() => {
  if (!isPlaying || !playerRef.current) return;

  const interval = setInterval(() => {
    const time = playerRef.current.getCurrentTime();
    onTimeUpdate?.(time);
  }, 250);

  return () => clearInterval(interval);
}, [isPlaying, onTimeUpdate]);
```

**Player Options:**

```typescript
const opts = {
  height: "100%",
  width: "100%",
  playerVars: {
    autoplay: 0,
    controls: 1,
    modestbranding: 1,
    rel: 0, // Don't show related videos
    enablejsapi: 1, // Enable JS API
  },
};
```

---

### TimestampDisplay

Shows the current video timestamp.

```typescript
// src/components/video/TimestampDisplay.tsx

interface TimestampDisplayProps {
  currentTime: number; // In seconds
  duration?: number; // Total duration in seconds
  className?: string;
}
```

**Implementation Notes:**

- Format time as MM:SS or HH:MM:SS if over an hour
- Show progress bar if duration is provided

```typescript
function formatTime(seconds: number): string {
  const hrs = Math.floor(seconds / 3600);
  const mins = Math.floor((seconds % 3600) / 60);
  const secs = Math.floor(seconds % 60);

  if (hrs > 0) {
    return `${hrs}:${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`;
  }
  return `${mins}:${secs.toString().padStart(2, "0")}`;
}
```

---

## Stop Components

### StopCard

Displays stop information in a card format.

```typescript
// src/components/stops/StopCard.tsx

interface StopCardProps {
  stop: Stop;
  coordinates?: { lat: number; lng: number };
  timestamp?: number;
  isActive?: boolean;
  onClick?: () => void;
  className?: string;
}
```

**Layout:**

```
┌────────────────────────────────────────┐
│ 🍺 The Museum Tavern      [Victorian]  │
│                                        │
│ Historic pub frequented by Karl Marx   │
│ while researching Das Kapital...       │
│                                        │
│ 👤 Karl Marx, Arthur Conan Doyle       │
│                                        │
│ 🔗 Wikipedia  Official Site            │
└────────────────────────────────────────┘
```

**Implementation:**

```tsx
<Card
  className={cn(
    "cursor-pointer transition-all",
    isActive && "ring-2 ring-blue-500 bg-blue-50"
  )}
  onClick={onClick}
>
  <CardHeader className="pb-2">
    <div className="flex items-center justify-between">
      <div className="flex items-center gap-2">
        <span>{categoryConfig[stop.category].icon}</span>
        <CardTitle className="text-lg">{stop.title}</CardTitle>
      </div>
      {stop.historicalPeriod && (
        <Badge variant="secondary">{stop.historicalPeriod}</Badge>
      )}
    </div>
  </CardHeader>
  <CardContent>
    {stop.description && (
      <p className="text-sm text-muted-foreground mb-3">{stop.description}</p>
    )}

    {stop.notablePeople && stop.notablePeople.length > 0 && (
      <div className="flex items-center gap-2 mb-3">
        <span className="text-sm">👤</span>
        <span className="text-sm">{stop.notablePeople.join(", ")}</span>
      </div>
    )}

    {stop.externalLinks && stop.externalLinks.length > 0 && (
      <div className="flex gap-2 flex-wrap">
        {stop.externalLinks.map((link, i) => (
          <a
            key={i}
            href={link.url}
            target="_blank"
            rel="noopener noreferrer"
            className="text-sm text-blue-600 hover:underline"
            onClick={(e) => e.stopPropagation()}
          >
            🔗 {link.label}
          </a>
        ))}
      </div>
    )}
  </CardContent>
</Card>
```

---

### StopCardCompact

Smaller version for timeline or dense lists.

```typescript
// src/components/stops/StopCardCompact.tsx

interface StopCardCompactProps {
  stop: Stop;
  timestamp?: number;
  isActive?: boolean;
  onClick?: () => void;
}
```

**Layout:**

```
┌──────────────────────────┐
│ 🍺 The Museum Tavern     │
│    5:32  •  Pub          │
└──────────────────────────┘
```

---

### StopPanel

Slide-out panel showing full stop details.

```typescript
// src/components/stops/StopPanel.tsx

interface StopPanelProps {
  stop: Stop | null;
  coordinates?: { lat: number; lng: number };
  timestamp?: number;
  isOpen: boolean;
  onClose: () => void;
  onSeekTo?: (timestamp: number) => void; // For synced mode
}
```

**Implementation Notes:**

- Use shadcn Sheet component (slides from right)
- Show all stop details including image if available
- Include "Go to this point" button that calls onSeekTo
- Include "View on Google Maps" link using coordinates

```tsx
<Sheet open={isOpen} onOpenChange={(open) => !open && onClose()}>
  <SheetContent className="w-[400px] sm:w-[540px]">
    <SheetHeader>
      <div className="flex items-center gap-3">
        <div
          className="w-10 h-10 rounded-full flex items-center justify-center"
          style={{ backgroundColor: categoryConfig[stop.category].color }}
        >
          <span className="text-lg">{categoryConfig[stop.category].icon}</span>
        </div>
        <div>
          <SheetTitle>{stop.title}</SheetTitle>
          <SheetDescription>
            {stop.category}{" "}
            {stop.historicalPeriod && `• ${stop.historicalPeriod}`}
          </SheetDescription>
        </div>
      </div>
    </SheetHeader>

    <div className="mt-6 space-y-6">
      {stop.imageUrl && (
        <img
          src={stop.imageUrl}
          alt={stop.title}
          className="w-full h-48 object-cover rounded-lg"
        />
      )}

      {stop.description && (
        <p className="text-sm leading-relaxed">{stop.description}</p>
      )}

      {/* ... notable people, links, etc. */}

      <div className="flex gap-2">
        {timestamp !== undefined && onSeekTo && (
          <Button onClick={() => onSeekTo(timestamp)}>
            Go to this point in video
          </Button>
        )}
        {coordinates && (
          <Button variant="outline" asChild>
            <a
              href={`https://www.google.com/maps?q=${coordinates.lat},${coordinates.lng}`}
              target="_blank"
              rel="noopener noreferrer"
            >
              View on Maps
            </a>
          </Button>
        )}
      </div>
    </div>
  </SheetContent>
</Sheet>
```

---

### StopTimeline

Horizontal timeline showing stops in order.

```typescript
// src/components/stops/StopTimeline.tsx

interface StopTimelineProps {
  stops: Array<Stop & { timestamp: number }>;
  currentTime?: number;
  onStopClick?: (stop: Stop) => void;
  selectedStopId?: string | null;
}
```

**Layout:**

```
──●───────●───────────●──────●────────●──
  │       │           │      │        │
  Pub   Museum     Square  Pub     Church
  0:00   5:32       12:15  18:40   25:00
```

**Implementation Notes:**

- Calculate position based on timestamp relative to total duration
- Highlight stops that have been passed (timestamp < currentTime)
- Show stop title below marker
- Click on marker to select stop

---

### StopList

Vertical scrollable list of stops (for companion mode).

```typescript
// src/components/stops/StopList.tsx

interface StopListProps {
  stops: Array<
    Stop & {
      timestamp: number;
      coordinates: { lat: number; lng: number } | null;
    }
  >;
  onStopClick?: (stop: Stop) => void;
  selectedStopId?: string | null;
}
```

**Implementation Notes:**

- Render StopCard for each stop
- Show stop number/order
- Sort by timestamp
- Scroll selected stop into view

---

### StopForm

Form for editing stop details.

```typescript
// src/components/stops/StopForm.tsx

interface StopFormProps {
  initialData?: Partial<Stop>;
  onSubmit: (data: StopFormData) => void;
  onCancel: () => void;
  isLoading?: boolean;
}

interface StopFormData {
  title: string;
  description?: string;
  category: StopCategory;
  historicalPeriod?: string;
  notablePeople?: string[];
  externalLinks?: Array<{ label: string; url: string }>;
  imageUrl?: string;
}
```

**Fields:**

- Title (required, text input)
- Category (required, select dropdown)
- Description (optional, textarea)
- Historical Period (optional, text input or select)
- Notable People (optional, tag input - can add multiple)
- External Links (optional, repeatable label+url pairs)
- Image URL (optional, text input with preview)

**Implementation Notes:**

- Use React Hook Form for form state
- Use Zod for validation
- shadcn form components for UI

---

## Tour Components

### TourCard

Card for displaying tour in grid.

```typescript
// src/components/tour/TourCard.tsx

interface TourCardProps {
  tour: Tour;
  stopCount?: number;
  onClick?: () => void;
}
```

**Layout:**

```
┌─────────────────────────────┐
│  ┌─────────────────────┐   │
│  │    Thumbnail        │   │
│  │    (YouTube)        │   │
│  └─────────────────────┘   │
│                             │
│  The Pubs of Bloomsbury     │
│                             │
│  📍 Bloomsbury, Fitzrovia   │
│  🏷️ Literary, Georgian      │
│  📌 7 stops                 │
└─────────────────────────────┘
```

**Implementation Notes:**

- Use YouTube thumbnail: `https://img.youtube.com/vi/${videoId}/mqdefault.jpg`
- Fallback to custom thumbnail if provided
- Show badges for neighborhoods and themes
- Navigate to /tour/[id] on click

---

### TourHeader

Header section for tour viewer page.

```typescript
// src/components/tour/TourHeader.tsx

interface TourHeaderProps {
  tour: Tour;
  onToggleDetached?: () => void;
  isDetached?: boolean;
}
```

**Layout:**

```
┌──────────────────────────────────────────────────────────┐
│  The Pubs of Bloomsbury                    [Detached ⚙️] │
│                                                          │
│  📍 Bloomsbury, Fitzrovia   🏷️ Literary, Georgian        │
└──────────────────────────────────────────────────────────┘
```

---

### TourMetadata

Displays tour metadata (for companion mode).

```typescript
// src/components/tour/TourMetadata.tsx

interface TourMetadataProps {
  tour: Tour;
  stopCount?: number;
}
```

**Shows:**

- Description (full text)
- Neighborhoods as badges
- Themes as badges
- Duration (formatted)
- Number of stops

---

### TourForm

Form for creating/editing tour.

```typescript
// src/components/tour/TourForm.tsx

interface TourFormProps {
  initialData?: Partial<Tour>;
  onSubmit: (data: TourFormData) => void;
  onCancel?: () => void;
  isLoading?: boolean;
}

interface TourFormData {
  youtubeVideoId: string;
  title: string;
  description?: string;
  neighborhoodsVisited?: string[];
  themes?: string[];
}
```

**Implementation Notes:**

- Parse YouTube URL to extract video ID
- Accept various YouTube URL formats:
  - `https://www.youtube.com/watch?v=VIDEO_ID`
  - `https://youtu.be/VIDEO_ID`
  - `VIDEO_ID` (just the ID)
- Show embedded preview after valid ID entered
- Neighborhoods and themes as tag inputs

---

## Editor Components

### AddPointDialog

Dialog presented after clicking on map.

```typescript
// src/components/editor/AddPointDialog.tsx

interface AddPointDialogProps {
  isOpen: boolean;
  onClose: () => void;
  coordinates: { lat: number; lng: number };
  currentTimestamp: number;
  onAddPathPoint: () => void;
  onAddStop: () => void;
}
```

**Layout:**

```
┌─────────────────────────────────────────────┐
│  Add to map                           [✕]   │
│                                             │
│  Location: 51.5180, -0.1260                 │
│  Timestamp: 2:00                            │
│                                             │
│  ┌─────────────────────────────────────┐   │
│  │  📍 Path Point                      │   │
│  │  Just a waypoint to trace the route │   │
│  └─────────────────────────────────────┘   │
│                                             │
│  ┌─────────────────────────────────────┐   │
│  │  🏛️ Tour Stop                       │   │
│  │  A point of interest with details   │   │
│  └─────────────────────────────────────┘   │
│                                             │
│  [Cancel]                                   │
└─────────────────────────────────────────────┘
```

---

### PathPointList

List of path points in editor.

```typescript
// src/components/editor/PathPointList.tsx

interface PathPointListProps {
  pathPoints: PathPoint[];
  stops: Stop[];
  onDelete: (id: string) => void;
  onPromoteToStop: (id: string) => void;
  onReorder: (orderedIds: string[]) => void;
  onEditStop: (stopId: string) => void;
}
```

**Implementation Notes:**

- Use @dnd-kit for drag-and-drop reordering
- Show timestamp and coordinates for each point
- Indicate if point is a stop (show stop title)
- Actions: Delete, Promote to Stop (if not already), Edit Stop (if is one)

---

### PathPointItem

Single row in path point list.

```typescript
// src/components/editor/PathPointItem.tsx

interface PathPointItemProps {
  pathPoint: PathPoint;
  stop?: Stop | null;
  index: number;
  onDelete: () => void;
  onPromoteToStop?: () => void;
  onEditStop?: () => void;
  dragHandleProps?: any; // From dnd-kit
}
```

**Layout:**

```
┌────────────────────────────────────────────────────────┐
│  ⋮⋮  1  📍 51.5180, -0.1260   2:00                [🗑]│
└────────────────────────────────────────────────────────┘

┌────────────────────────────────────────────────────────┐
│  ⋮⋮  2  🍺 The Museum Tavern  8:00   [Edit] [🗑]     │
└────────────────────────────────────────────────────────┘
```

---

### EditorToolbar

Toolbar for editor page.

```typescript
// src/components/editor/EditorToolbar.tsx

interface EditorToolbarProps {
  tourId: string;
  onPreview: () => void;
  isSaving?: boolean;
  lastSaved?: Date;
}
```

**Actions:**

- Preview Tour (opens in new tab)
- Back to Tour List
- Auto-save indicator

---

## Layout Components

### Header

App header.

```typescript
// src/components/layout/Header.tsx

interface HeaderProps {
  title?: string;
  showBackButton?: boolean;
  backHref?: string;
  actions?: React.ReactNode;
}
```

---

### MobileDetector

Detects mobile and shows prompt.

```typescript
// src/components/layout/MobileDetector.tsx

interface MobileDetectorProps {
  tourId: string;
}
```

**Implementation Notes:**

- Check viewport width on mount and resize
- Store dismissal in sessionStorage to not show again
- Show shadcn AlertDialog with options

---

### ViewModeToggle

Toggle between synced and detached modes.

```typescript
// src/components/layout/ViewModeToggle.tsx

interface ViewModeToggleProps {
  mode: "synced" | "detached";
  onChange: (mode: "synced" | "detached") => void;
}
```

**Implementation:**

- Use shadcn Tabs or ToggleGroup
- Icons: 🔗 Synced, 📱 Detached

---

## shadcn Components Needed

Install these shadcn components:

```bash
npx shadcn-ui@latest add button
npx shadcn-ui@latest add card
npx shadcn-ui@latest add dialog
npx shadcn-ui@latest add input
npx shadcn-ui@latest add label
npx shadcn-ui@latest add select
npx shadcn-ui@latest add sheet
npx shadcn-ui@latest add badge
npx shadcn-ui@latest add tabs
npx shadcn-ui@latest add textarea
npx shadcn-ui@latest add alert-dialog
npx shadcn-ui@latest add toggle-group
npx shadcn-ui@latest add form
npx shadcn-ui@latest add separator
npx shadcn-ui@latest add skeleton
```

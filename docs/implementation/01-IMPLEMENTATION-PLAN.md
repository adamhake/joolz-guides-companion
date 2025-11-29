# London Walking Tours Companion - Implementation Plan

## Project Overview

### Purpose

A web application that creates an interactive viewing experience for London walking tour YouTube videos. Users can watch videos while seeing the tour path traced on a map, with clickable markers for points of interest that sync with video playback.

### Core Features

1. **Tour Viewer (Desktop)**: Synchronized YouTube player + interactive Mapbox map showing animated path and stop markers
2. **Tour Viewer (Mobile/Detached)**: Companion mode displaying tour metadata and stops list without video sync
3. **Metadata Editor**: Tool for creating and editing tour data by watching videos and clicking on maps
4. **Tour Browser**: Home page listing all available tours

### Target Users

- Primary: The developer and a small group of friends
- No public advertising or user base building planned
- One additional contributor may help create tour metadata

---

## Technology Stack

### Frontend Framework

- **TanStack Start** (React-based, file-based routing, SSR capabilities)
- **React 18+** for UI components and state management

### Styling

- **Tailwind CSS 3.x** for utility-first styling
- **shadcn/ui** for pre-built accessible components

### Mapping

- **Mapbox GL JS** via `react-map-gl` for interactive maps
- Custom markers and animated polylines

### Video

- **react-youtube** wrapper for YouTube IFrame API
- Custom sync hooks for time-based coordination

### Backend/Data

- **Convex** for real-time database and serverless functions
- Document-based storage with TypeScript-first approach

### Hosting

- **Netlify** for frontend deployment
- Convex handles its own hosting for backend

---

## Data Architecture

### Entity Relationship

```
┌─────────────┐       ┌──────────────┐       ┌─────────────┐
│    Tour     │──1:N──│  PathPoint   │──0:1──│    Stop     │
└─────────────┘       └──────────────┘       └─────────────┘
```

- A **Tour** has many **PathPoints** (the walking route)
- A **PathPoint** may optionally be linked to a **Stop** (point of interest)
- A **Stop** is always linked to exactly one **PathPoint**

### Tour Entity

Represents a single YouTube walking tour video.

```typescript
interface Tour {
  _id: Id<"tours">;

  // YouTube Integration
  youtubeVideoId: string; // e.g., "dQw4w9WgXcQ"

  // Basic Metadata
  title: string; // e.g., "The Pubs of Bloomsbury"
  description?: string; // Longer description of the tour

  // Categorization (for mobile companion view)
  neighborhoodsVisited?: string[]; // e.g., ["Bloomsbury", "Fitzrovia"]
  themes?: string[]; // e.g., ["Literary London", "Georgian Architecture"]

  // Video Info
  publishedDate?: string; // YouTube publish date
  durationSeconds?: number; // Total video duration
  thumbnailUrl?: string; // YouTube thumbnail or custom

  // System
  createdAt: number;
  updatedAt: number;
}
```

### PathPoint Entity

A coordinate along the walking route, ordered by sortOrder.

```typescript
interface PathPoint {
  _id: Id<"pathPoints">;
  tourId: Id<"tours">; // Parent tour reference

  // Location
  lat: number; // Latitude
  lng: number; // Longitude

  // Timing
  timestamp: number; // Video timestamp in seconds when at this location

  // Ordering
  sortOrder: number; // For maintaining path order (allows reordering)

  // Stop Reference
  stopId?: Id<"stops">; // If this point is a stop, reference to stop details

  // System
  createdAt: number;
}
```

### Stop Entity

Detailed information about a point of interest.

```typescript
interface Stop {
  _id: Id<"stops">;
  tourId: Id<"tours">; // Parent tour reference
  pathPointId: Id<"pathPoints">; // Linked path point

  // Basic Info
  title: string; // e.g., "The Museum Tavern"
  description?: string; // Detailed description

  // Categorization
  category: StopCategory; // Type of location
  historicalPeriod?: string; // e.g., "Victorian", "Georgian"
  notablePeople?: string[]; // Associated famous people

  // External Resources
  externalLinks?: Array<{
    label: string; // e.g., "Wikipedia", "Official Site"
    url: string;
  }>;
  imageUrl?: string; // Optional image

  // System
  createdAt: number;
  updatedAt: number;
}

type StopCategory =
  | "pub"
  | "landmark"
  | "residence"
  | "park"
  | "church"
  | "museum"
  | "shop"
  | "restaurant"
  | "theater"
  | "other";
```

---

## Application Routes

### Route Structure

| Route                  | Purpose                           | Mode           |
| ---------------------- | --------------------------------- | -------------- |
| `/`                    | Home - Browse all tours           | All            |
| `/tour/[id]`           | Tour viewer with video + map sync | Desktop        |
| `/tour/[id]/companion` | Detached companion view           | Mobile/Desktop |
| `/edit`                | Create new tour                   | Desktop        |
| `/edit/[id]`           | Edit existing tour metadata       | Desktop        |

### Route Details

#### Home (`/`)

- Grid display of tour cards
- Each card shows: thumbnail, title, neighborhoods, theme tags
- Click to navigate to tour viewer
- "Add New Tour" button (could be admin-only if needed later)

#### Tour Viewer (`/tour/[id]`)

- Full interactive experience
- YouTube player synced with Mapbox map
- Path animates as video plays
- Stop markers clickable to show info panel and optionally seek video
- Toggle for "Detached Mode" (switches to companion view)
- Mobile detection prompts user to switch to companion mode

#### Companion View (`/tour/[id]/companion`)

- No video embed
- Static map showing full route and all stops
- Tour metadata: title, description, neighborhoods, themes
- Scrollable list of all stops with full details
- Each stop card shows: title, category, description, notable people, links

#### Create Tour (`/edit`)

- Input YouTube URL/ID
- Auto-fetch video metadata if possible
- Form for tour title, description, neighborhoods, themes
- Saves and redirects to edit page for adding path/stops

#### Edit Tour (`/edit/[id]`)

- YouTube player with playback controls
- Current timestamp display
- Clickable Mapbox map
- Click map → dialog: "Add Path Point" or "Add Tour Stop"
- Path points list (reorderable, deletable)
- Stops list with inline editing
- Real-time save via Convex

---

## Component Architecture

### Core Components

```
src/
├── components/
│   ├── map/
│   │   ├── TourMap.tsx              # Main map container
│   │   ├── AnimatedPath.tsx         # Path that grows with video time
│   │   ├── StaticPath.tsx           # Full path for companion view
│   │   ├── StopMarker.tsx           # Custom marker for stops
│   │   ├── CurrentPositionMarker.tsx # "You are here" indicator
│   │   └── MapClickHandler.tsx      # Handles map clicks in edit mode
│   │
│   ├── video/
│   │   ├── YouTubePlayer.tsx        # Wrapped react-youtube component
│   │   ├── VideoControls.tsx        # Custom playback controls (optional)
│   │   └── TimestampDisplay.tsx     # Shows current video time
│   │
│   ├── stops/
│   │   ├── StopCard.tsx             # Stop info display (viewer)
│   │   ├── StopCardCompact.tsx      # Smaller version for lists
│   │   ├── StopPanel.tsx            # Slide-out detail panel
│   │   ├── StopForm.tsx             # Edit stop details
│   │   ├── StopTimeline.tsx         # Horizontal timeline of stops
│   │   └── StopList.tsx             # Vertical list for companion
│   │
│   ├── tour/
│   │   ├── TourCard.tsx             # Card for home page grid
│   │   ├── TourHeader.tsx           # Title, description, metadata
│   │   ├── TourMetadata.tsx         # Neighborhoods, themes display
│   │   └── TourForm.tsx             # Create/edit tour details
│   │
│   ├── editor/
│   │   ├── AddPointDialog.tsx       # "Path Point or Stop?" dialog
│   │   ├── PathPointList.tsx        # List of path points
│   │   ├── PathPointItem.tsx        # Single path point row
│   │   └── EditorToolbar.tsx        # Editor actions
│   │
│   ├── layout/
│   │   ├── Header.tsx               # App header
│   │   ├── MobileDetector.tsx       # Detects mobile, shows prompt
│   │   └── ViewModeToggle.tsx       # Switch to detached mode
│   │
│   └── ui/                          # shadcn components
│       ├── button.tsx
│       ├── card.tsx
│       ├── dialog.tsx
│       ├── input.tsx
│       ├── label.tsx
│       ├── select.tsx
│       ├── sheet.tsx                # For slide-out panels
│       ├── badge.tsx
│       ├── tabs.tsx
│       └── ... (other shadcn components)
```

### Custom Hooks

```
src/
├── hooks/
│   ├── useVideoSync.ts              # Coordinates video time with map
│   ├── useCurrentStop.ts            # Derives active stop from current time
│   ├── usePathProgress.ts           # Calculates how much path to show
│   ├── useTourData.ts               # Fetches and manages tour data
│   ├── useMapInteraction.ts         # Handles map click events
│   ├── useMobileDetection.ts        # Detects mobile viewport
│   └── useViewMode.ts               # Manages synced vs detached mode
```

---

## State Management

### Video-Map Sync Architecture

The core challenge is keeping the video playback, map display, and UI in sync. Here's the data flow:

```
┌─────────────────────────────────────────────────────────────────┐
│                        TourViewerPage                           │
│                                                                 │
│  ┌─────────────────────────────────────────────────────────┐   │
│  │                   VideoSyncContext                       │   │
│  │                                                          │   │
│  │  State:                                                  │   │
│  │  - currentTime: number (seconds)                        │   │
│  │  - isPlaying: boolean                                   │   │
│  │  - duration: number                                     │   │
│  │                                                          │   │
│  │  Actions:                                                │   │
│  │  - seekTo(time: number)                                 │   │
│  │  - play() / pause()                                     │   │
│  │  - onTimeUpdate(time: number)                           │   │
│  │                                                          │   │
│  └─────────────────────────────────────────────────────────┘   │
│                              │                                  │
│         ┌────────────────────┼────────────────────┐            │
│         ▼                    ▼                    ▼            │
│  ┌─────────────┐     ┌─────────────┐     ┌─────────────┐      │
│  │ YouTubePlayer│     │  TourMap    │     │ StopTimeline│      │
│  │             │     │             │     │             │      │
│  │ Emits time  │     │ Subscribes  │     │ Highlights  │      │
│  │ updates     │     │ to time     │     │ active stop │      │
│  │             │     │             │     │             │      │
│  │ Responds to │     │ Animates    │     │ Click seeks │      │
│  │ seek calls  │     │ path/marker │     │ video       │      │
│  └─────────────┘     └─────────────┘     └─────────────┘      │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘
```

### Context Definition

```typescript
// src/contexts/VideoSyncContext.tsx

interface VideoSyncState {
  currentTime: number;
  isPlaying: boolean;
  duration: number;
  playbackRate: number;
}

interface VideoSyncActions {
  seekTo: (time: number) => void;
  play: () => void;
  pause: () => void;
  setPlaybackRate: (rate: number) => void;
}

interface VideoSyncContextValue extends VideoSyncState, VideoSyncActions {
  // Called by YouTubePlayer on time updates
  onTimeUpdate: (time: number) => void;
  onDurationChange: (duration: number) => void;
  onPlayStateChange: (isPlaying: boolean) => void;

  // Reference to player for imperative control
  playerRef: React.RefObject<YouTubePlayer>;
}
```

### Derived State Hooks

```typescript
// useCurrentStop.ts
// Given current video time and stops data, returns the currently active stop

function useCurrentStop(
  stops: Stop[],
  pathPoints: PathPoint[],
  currentTime: number
): Stop | null {
  return useMemo(() => {
    // Find the path point whose timestamp is closest to but not after currentTime
    // If that path point has a stopId, return the corresponding stop
    const relevantPoint = pathPoints
      .filter((p) => p.timestamp <= currentTime && p.stopId)
      .sort((a, b) => b.timestamp - a.timestamp)[0];

    if (!relevantPoint?.stopId) return null;
    return stops.find((s) => s._id === relevantPoint.stopId) ?? null;
  }, [stops, pathPoints, currentTime]);
}

// usePathProgress.ts
// Given current time and path points, returns coordinates to render

function usePathProgress(
  pathPoints: PathPoint[],
  currentTime: number
): Array<{ lat: number; lng: number }> {
  return useMemo(() => {
    // Include all points up to current time
    // Interpolate position between last passed point and next point
    const passedPoints = pathPoints.filter((p) => p.timestamp <= currentTime);

    // Find next point for interpolation
    const nextPoint = pathPoints.find((p) => p.timestamp > currentTime);

    if (!nextPoint || passedPoints.length === 0) {
      return passedPoints.map((p) => ({ lat: p.lat, lng: p.lng }));
    }

    // Interpolate between last passed and next
    const lastPassed = passedPoints[passedPoints.length - 1];
    const progress =
      (currentTime - lastPassed.timestamp) /
      (nextPoint.timestamp - lastPassed.timestamp);

    const interpolated = {
      lat: lastPassed.lat + (nextPoint.lat - lastPassed.lat) * progress,
      lng: lastPassed.lng + (nextPoint.lng - lastPassed.lng) * progress,
    };

    return [
      ...passedPoints.map((p) => ({ lat: p.lat, lng: p.lng })),
      interpolated,
    ];
  }, [pathPoints, currentTime]);
}
```

---

## View Mode Architecture

### Mode Types

```typescript
type ViewMode = "synced" | "detached";

interface ViewModeContextValue {
  mode: ViewMode;
  setMode: (mode: ViewMode) => void;
  isMobile: boolean;
}
```

### Mode Behavior

| Aspect           | Synced Mode                     | Detached Mode               |
| ---------------- | ------------------------------- | --------------------------- |
| YouTube Player   | Visible, interactive            | Hidden                      |
| Map Animation    | Animated with video time        | Static, shows full path     |
| Stop Markers     | Highlighted based on video time | All equally visible         |
| Current Position | Animated marker follows path    | No current position marker  |
| Stop Interaction | Click seeks video + shows info  | Click shows info only       |
| Use Case         | Active viewing on desktop       | Companion while watching TV |

### Mobile Detection & Prompt

```typescript
// useMobileDetection.ts
function useMobileDetection() {
  const [isMobile, setIsMobile] = useState(false)

  useEffect(() => {
    const check = () => {
      setIsMobile(window.innerWidth < 768) // or use more sophisticated detection
    }
    check()
    window.addEventListener('resize', check)
    return () => window.removeEventListener('resize', check)
  }, [])

  return isMobile
}

// MobileDetector.tsx
// Shows a dialog on mobile suggesting companion mode
function MobileDetector({ tourId }: { tourId: string }) {
  const isMobile = useMobileDetection()
  const [dismissed, setDismissed] = useState(false)
  const navigate = useNavigate()

  if (!isMobile || dismissed) return null

  return (
    <Dialog open>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Watching on another screen?</DialogTitle>
          <DialogDescription>
            For the best mobile experience, try Companion Mode -
            perfect for when you're watching the video on your TV or computer.
          </DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <Button variant="outline" onClick={() => setDismissed(true)}>
            Stay Here
          </Button>
          <Button onClick={() => navigate(`/tour/${tourId}/companion`)}>
            Switch to Companion Mode
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
```

---

## Build Phases

### Phase 1: Project Setup & Infrastructure

- Initialize TanStack Start project
- Configure Tailwind CSS
- Set up shadcn/ui
- Initialize Convex
- Configure Mapbox
- Set up basic routing structure
- Deploy initial scaffold to Netlify

### Phase 2: Data Layer

- Implement Convex schema
- Create all mutations and queries
- Test data operations via Convex dashboard
- Seed sample data for development

### Phase 3: Core Components - Map

- Implement TourMap with Mapbox GL
- Create StopMarker component
- Build StaticPath component
- Add AnimatedPath component
- Test map interactions

### Phase 4: Core Components - Video

- Implement YouTubePlayer wrapper
- Create VideoSyncContext
- Build useVideoSync hook
- Add TimestampDisplay component
- Test video controls and time tracking

### Phase 5: Tour Viewer Page

- Build desktop layout (video + map split)
- Integrate VideoSyncContext with map
- Implement path animation
- Add stop marker interactions
- Create StopPanel for details
- Add StopTimeline component

### Phase 6: Companion Mode

- Create companion route
- Build static map view
- Implement StopList component
- Add tour metadata display
- Test mobile responsiveness
- Add mobile detection and prompt
- Add desktop toggle for detached mode

### Phase 7: Editor - Basic

- Create tour creation page
- Build tour metadata form
- Implement YouTube URL parsing
- Add basic tour editing

### Phase 8: Editor - Map Interaction

- Implement MapClickHandler
- Create AddPointDialog
- Build path point creation flow
- Build stop creation flow with form
- Add PathPointList with reordering
- Implement stop editing

### Phase 9: Home Page & Polish

- Create TourCard component
- Build home page grid
- Add loading states
- Implement error handling
- Add empty states
- Polish responsive design

### Phase 10: Testing & Deployment

- Test all user flows
- Test mobile experience
- Optimize performance
- Configure production environment
- Final Netlify deployment
- Document any manual steps

---

## File Deliverables

This implementation plan is accompanied by the following detailed documents:

1. **01-IMPLEMENTATION-PLAN.md** (this document)
   - Project overview and architecture
   - Data models and state management
   - Component structure and build phases

2. **02-CONVEX-SCHEMA.md**
   - Complete Convex schema definition
   - All mutations with full implementations
   - All queries with full implementations
   - Index definitions and usage

3. **03-COMPONENT-SPECS.md**
   - Detailed specs for each component
   - Props interfaces
   - Implementation notes
   - Styling guidelines

4. **04-PAGE-LAYOUTS.md**
   - Wireframes and layout specifications
   - Responsive breakpoint behavior
   - CSS/Tailwind class suggestions

5. **05-HOOKS-AND-CONTEXT.md**
   - Full implementations of custom hooks
   - Context provider implementations
   - Usage examples

6. **06-SETUP-GUIDE.md**
   - Step-by-step project initialization
   - Package installations
   - Environment configuration
   - API key setup

---

## Notes for Claude Code

### Priority Order

Follow the build phases in order. Each phase builds on the previous.

### Testing Strategy

After each phase, manually test the functionality before proceeding. The Convex dashboard is useful for verifying data operations.

### API Keys Required

- **Mapbox**: Create account at mapbox.com, get public token
- **Convex**: Will be created during `npx convex dev` setup

### Styling Approach

Use Tailwind utilities directly. Avoid creating custom CSS files unless absolutely necessary. shadcn components can be customized via their className props.

### TypeScript Strictness

Use strict TypeScript throughout. Define interfaces for all data structures. Use Convex's generated types for database operations.

### Error Handling

Each component should handle loading, error, and empty states gracefully. Use shadcn's built-in loading patterns where possible.

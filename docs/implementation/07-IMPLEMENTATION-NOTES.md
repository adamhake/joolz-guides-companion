# Implementation Notes for Claude Code

## Overview

This document contains additional context, tips, and edge cases to be aware of during implementation. It's meant to supplement the other documentation with practical guidance.

---

## Build Order Recommendations

### Suggested Implementation Sequence

1. **Start with data layer** - Get Convex schema and mutations working first
2. **Build read-only views** - Home page, tour viewer (display only)
3. **Add video integration** - YouTube player with time tracking
4. **Add map integration** - Static map with markers
5. **Connect sync** - Wire up video time to map animation
6. **Build editor** - Create/edit functionality last

### Why This Order?

- Data layer errors surface early before UI complexity
- Read-only views let you verify data structure works
- Video and map can be tested independently before syncing
- Editor is most complex; having viewer working helps debug

---

## Critical Implementation Details

### YouTube Player Integration

The `react-youtube` package has some quirks:

```typescript
import YouTube, { YouTubeProps } from "react-youtube";

// The player doesn't emit continuous time events
// You MUST poll for current time
const [player, setPlayer] = useState<YT.Player | null>(null);

const onReady: YouTubeProps["onReady"] = (event) => {
  setPlayer(event.target);
};

// Poll for time updates when playing
useEffect(() => {
  if (!player || !isPlaying) return;

  const interval = setInterval(() => {
    const time = player.getCurrentTime();
    onTimeUpdate(time);
  }, 250); // 250ms = smooth enough for map animation

  return () => clearInterval(interval);
}, [player, isPlaying]);
```

**Player State Codes:**

- `-1` = unstarted
- `0` = ended
- `1` = playing
- `2` = paused
- `3` = buffering
- `5` = video cued

### Mapbox Integration

Use `react-map-gl` v7+ for React 18 compatibility:

```typescript
import Map, { Marker, Source, Layer } from 'react-map-gl'
import 'mapbox-gl/dist/mapbox-gl.css'

// IMPORTANT: Set the token globally or per-map
<Map
  mapboxAccessToken={import.meta.env.VITE_MAPBOX_TOKEN}
  initialViewState={{
    longitude: -0.1278,
    latitude: 51.5074,
    zoom: 14
  }}
  style={{ width: '100%', height: '100%' }}
  mapStyle="mapbox://styles/mapbox/light-v11"
>
  {/* Children here */}
</Map>
```

**Common Issues:**

- Map doesn't appear → Container needs explicit height
- Markers wrong position → Check lat/lng order (Mapbox uses [lng, lat])
- Style not loading → Token might be invalid or restricted

### Animated Path with GeoJSON

For the animated path, use a GeoJSON LineString:

```typescript
// Path data as GeoJSON
const pathGeoJson: GeoJSON.Feature<GeoJSON.LineString> = {
  type: 'Feature',
  properties: {},
  geometry: {
    type: 'LineString',
    coordinates: visiblePath.map(p => [p.lng, p.lat]) // Note: [lng, lat] order!
  }
}

// In JSX
<Source id="path" type="geojson" data={pathGeoJson}>
  <Layer
    id="path-line"
    type="line"
    paint={{
      'line-color': '#3B82F6',
      'line-width': 4,
      'line-opacity': 0.8
    }}
  />
</Source>
```

### Custom Markers

Mapbox GL markers can use custom HTML:

```typescript
import { Marker } from 'react-map-gl'

<Marker
  longitude={stop.coordinates.lng}
  latitude={stop.coordinates.lat}
  anchor="center"
>
  <div
    className="w-8 h-8 rounded-full flex items-center justify-center cursor-pointer"
    style={{ backgroundColor: categoryColors[stop.category] }}
    onClick={() => onStopClick(stop)}
  >
    {categoryIcons[stop.category]}
  </div>
</Marker>
```

---

## Convex Patterns

### Optimistic Updates

For better UX, use optimistic updates on mutations:

```typescript
const addPathPoint = useMutation(api.pathPoints.add);

// With optimistic update (optional but nice for responsiveness)
const handleAddPoint = async (coords: { lat: number; lng: number }) => {
  // UI updates immediately, then syncs with server
  await addPathPoint({
    tourId,
    lat: coords.lat,
    lng: coords.lng,
    timestamp: currentTime,
  });
};
```

### Real-time Updates

Convex queries are real-time by default. When another user adds a stop, it appears automatically:

```typescript
// This automatically updates when data changes
const tourData = useQuery(api.tours.getFullTour, { id: tourId });
```

### Error Handling

Wrap mutations in try-catch for user feedback:

```typescript
const [error, setError] = useState<string | null>(null);

const handleCreate = async (data: TourFormData) => {
  try {
    setError(null);
    await createTour(data);
    navigate("/");
  } catch (err) {
    setError(err instanceof Error ? err.message : "Failed to create tour");
  }
};
```

---

## TanStack Router Patterns

### Route Definition

```typescript
// src/routes/tour/$id.tsx
import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/tour/$id")({
  component: TourViewerPage,
});

function TourViewerPage() {
  const { id } = Route.useParams();
  // ...
}
```

### Navigation

```typescript
import { useNavigate, Link } from '@tanstack/react-router'

// Programmatic navigation
const navigate = useNavigate()
navigate({ to: '/tour/$id', params: { id: tourId } })

// Link component
<Link to="/tour/$id" params={{ id: tourId }}>
  View Tour
</Link>
```

### Route Structure

Create these files for the routing to work:

```
src/routes/
├── __root.tsx          # Root layout with header
├── index.tsx           # Home page (/)
├── tour/
│   ├── $id.tsx         # Tour viewer (/tour/:id)
│   └── $id.companion.tsx  # Companion view (/tour/:id/companion)
└── edit/
    ├── index.tsx       # Create tour (/edit)
    └── $id.tsx         # Edit tour (/edit/:id)
```

---

## shadcn/ui Patterns

### Sheet (Slide-out Panel)

```typescript
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from '@/components/ui/sheet'

<Sheet open={isOpen} onOpenChange={setIsOpen}>
  <SheetContent side="right" className="w-[400px] sm:w-[540px]">
    <SheetHeader>
      <SheetTitle>{stop.title}</SheetTitle>
    </SheetHeader>
    {/* Content */}
  </SheetContent>
</Sheet>
```

### Dialog

```typescript
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog'

<Dialog open={isOpen} onOpenChange={setIsOpen}>
  <DialogContent>
    <DialogHeader>
      <DialogTitle>Add Point</DialogTitle>
    </DialogHeader>
    {/* Form content */}
    <DialogFooter>
      <Button variant="outline" onClick={() => setIsOpen(false)}>
        Cancel
      </Button>
      <Button onClick={handleSubmit}>Add</Button>
    </DialogFooter>
  </DialogContent>
</Dialog>
```

### Form with React Hook Form + Zod

```typescript
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form'

const schema = z.object({
  title: z.string().min(1, 'Title is required'),
  category: z.enum(['pub', 'landmark', 'residence', /* ... */]),
  description: z.string().optional(),
})

type FormData = z.infer<typeof schema>

function StopForm({ onSubmit }: { onSubmit: (data: FormData) => void }) {
  const form = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: {
      title: '',
      category: 'landmark',
    },
  })

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
        <FormField
          control={form.control}
          name="title"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Title</FormLabel>
              <FormControl>
                <Input {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        {/* More fields */}
        <Button type="submit">Save</Button>
      </form>
    </Form>
  )
}
```

---

## Edge Cases to Handle

### Video/Map Sync Edge Cases

1. **Video not started yet** - Path should be empty or just show first point
2. **Video paused** - Position should freeze
3. **User seeks backward** - Path should "shrink" back
4. **Video ends** - Show full path, stop animation
5. **No path points yet** - Show empty map with default London center

### Editor Edge Cases

1. **Clicking map before video loads** - Disable map clicks until video ready
2. **Duplicate timestamps** - Allow but warn user
3. **Reordering changes timestamps** - Keep original timestamps, just change display order
4. **Deleting stop that's currently selected** - Clear selection
5. **Empty tour (no points)** - Show helpful empty state

### Mobile Edge Cases

1. **Orientation change** - Map should resize properly
2. **Video in fullscreen** - May exit companion mode context
3. **Very long tour** - Stop list should be virtualized if >50 stops
4. **Slow connection** - Show loading skeletons

---

## Performance Considerations

### Map Performance

```typescript
// Memoize GeoJSON to prevent unnecessary re-renders
const pathGeoJson = useMemo(() => ({
  type: 'Feature' as const,
  properties: {},
  geometry: {
    type: 'LineString' as const,
    coordinates: visiblePath.map(p => [p.lng, p.lat])
  }
}), [visiblePath])

// Use key to force marker updates only when needed
{stops.map(stop => (
  <StopMarker
    key={stop._id}
    stop={stop}
    isActive={activeStopId === stop._id}
  />
))}
```

### Video Time Updates

```typescript
// Throttle time updates to prevent excessive re-renders
const throttledTimeUpdate = useMemo(
  () =>
    throttle((time: number) => {
      setCurrentTime(time);
    }, 100),
  []
);
```

### Large Lists

For tours with many stops, consider virtualization:

```typescript
// If implementing later with many stops
import { useVirtualizer } from "@tanstack/react-virtual";
```

---

## Testing Suggestions

### Manual Testing Checklist

**Home Page:**

- [ ] Tours display in grid
- [ ] Empty state shows when no tours
- [ ] Click navigates to tour viewer

**Tour Viewer:**

- [ ] Video plays and pauses
- [ ] Map shows path and markers
- [ ] Path animates with video
- [ ] Clicking marker opens panel
- [ ] Clicking marker seeks video (optional)
- [ ] Mode toggle works
- [ ] Mobile prompt appears on small screens

**Companion Mode:**

- [ ] No video player shown
- [ ] Static map with full path
- [ ] All stops listed
- [ ] Clicking stop expands details
- [ ] Switch to video mode works

**Editor:**

- [ ] Can create new tour
- [ ] Video plays in editor
- [ ] Clicking map opens dialog
- [ ] Can add path points
- [ ] Can add stops with details
- [ ] Can reorder points
- [ ] Can delete points
- [ ] Changes persist (refresh page)

### Test Data

Use the seed function from `02-CONVEX-SCHEMA.md` to populate test data:

```bash
npx convex run seed:seedSampleData
```

---

## Common Mistakes to Avoid

1. **Forgetting lat/lng order** - Mapbox uses `[lng, lat]`, most APIs use `{lat, lng}`

2. **Not handling loading states** - Always check if Convex query is `undefined`

3. **Map container without height** - Always give map container explicit height

4. **YouTube player not ready** - Check player exists before calling methods

5. **Forgetting to await mutations** - Convex mutations are async

6. **Not cleaning up intervals** - Always return cleanup from useEffect

7. **Hardcoding IDs** - Use Convex's `Id<"tableName">` type

8. **Missing error boundaries** - Wrap map and video in error boundaries

---

## Environment Variable Reference

```bash
# Required
VITE_CONVEX_URL=https://xxx.convex.cloud   # From `npx convex dev`
VITE_MAPBOX_TOKEN=pk.xxx                    # From mapbox.com

# Optional (for future features)
# VITE_GOOGLE_MAPS_API_KEY=xxx              # If adding Street View
# VITE_ANALYTICS_ID=xxx                     # If adding analytics
```

---

## Useful Commands

```bash
# Development
npm run dev                    # Start Vite dev server
npx convex dev                 # Start Convex dev (run in separate terminal)

# Building
npm run build                  # Build for production
npx convex deploy              # Deploy Convex to production

# Convex utilities
npx convex dashboard           # Open Convex dashboard
npx convex logs                # View function logs
npx convex run seed:seedSampleData  # Run seed function

# Debugging
npx tsc --noEmit               # Type check without building
npm run lint                   # Run ESLint
```

---

## File Quick Reference

| Need to...                | Look in...                  |
| ------------------------- | --------------------------- |
| Add a new Convex function | `convex/*.ts`               |
| Add a new route           | `src/routes/`               |
| Add a new component       | `src/components/`           |
| Add a new hook            | `src/hooks/`                |
| Modify shadcn component   | `src/components/ui/`        |
| Change global styles      | `src/styles/globals.css`    |
| Update Tailwind config    | `tailwind.config.js`        |
| Add environment variable  | `.env.local` + update types |

---

## Questions to Ask Yourself

Before implementing each feature:

1. **What data does this need?** → Check Convex queries exist
2. **What state does this manage?** → Local state vs context vs URL
3. **What happens on error?** → Add error handling
4. **What happens while loading?** → Add skeleton/loading state
5. **What happens when empty?** → Add empty state
6. **Does this work on mobile?** → Check responsive behavior

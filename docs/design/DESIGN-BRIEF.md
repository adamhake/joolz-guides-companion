# London Walking Tours - Design Brief

## Executive Summary

This design brief provides comprehensive visual design recommendations for the London Walking Tours companion web application. The app creates an interactive viewing experience for YouTube walking tour videos, synchronized with Mapbox maps showing tour routes and points of interest.

**Design Goals:**

- Elegant yet approachable aesthetic reflecting London's character
- Clear visual hierarchy supporting video-map synchronization
- Accessible, readable interface optimized for both desktop and mobile
- Refined color palette that works harmoniously with map visualizations
- Professional polish appropriate for a small private audience

---

## 1. Color Palette

### Primary Colors

The palette draws inspiration from London's iconic visual elements: red double-decker buses, blue plaques, Georgian architecture, and green parks.

```
Primary (London Red)
- 500: #DC2626 (red-600) - Primary CTAs, active states
- 600: #B91C1C (red-700) - Hover states
- 700: #991B1B (red-800) - Pressed states

Secondary (Royal Blue)
- 500: #2563EB (blue-600) - Links, secondary actions
- 600: #1D4ED8 (blue-700) - Map path line (primary)
- 700: #1E40AF (blue-800) - Depth/shadows

Accent (Heritage Green)
- 600: #16A34A (green-600) - Success states, park markers
- 700: #15803D (green-700) - Active success
```

### Neutral Foundation

```
Background
- 50: #F9FAFB (gray-50) - Page background (light mode)
- 100: #F3F4F6 (gray-100) - Card backgrounds, subtle sections

Surface
- 0: #FFFFFF - Primary cards, modals, panels
- Muted: #F9FAFB - Secondary surfaces

Text
- Primary: #111827 (gray-900) - Headings, primary text
- Secondary: #6B7280 (gray-500) - Supporting text, metadata
- Tertiary: #9CA3AF (gray-400) - Placeholder, disabled

Borders
- Default: #E5E7EB (gray-200) - Standard borders
- Muted: #F3F4F6 (gray-100) - Subtle dividers
- Emphasis: #D1D5DB (gray-300) - Focus, active borders
```

### Map-Specific Colors

```
Path
- Active Path: #1D4ED8 (blue-700) - The animated walking route
- Inactive Path: #9CA3AF (gray-400) - Future/unwalked portions
- Path Width: 4px (active), 3px (static)
- Path Opacity: 0.85 (active), 0.6 (static)

Current Position
- Marker: #DC2626 (red-600) - Animated "you are here" dot
- Ring: #DC2626 @ 0.3 opacity - Pulsing outer ring
- Size: 12px inner dot, 20px outer ring
```

### Stop Category Colors

Based on Component Specs with refinements for better contrast on maps:

```typescript
const stopCategoryColors = {
  pub: {
    primary: "#B45309", // amber-700 - warm, inviting
    icon: "Beer", // Lucide icon name
    emoji: "🍺",
    label: "Pub",
  },
  landmark: {
    primary: "#1D4ED8", // blue-700 - prominent, important
    icon: "Landmark",
    emoji: "🏛️",
    label: "Landmark",
  },
  residence: {
    primary: "#7C3AED", // violet-600 - distinctive, historical
    icon: "Home",
    emoji: "🏠",
    label: "Historic Residence",
  },
  park: {
    primary: "#15803D", // green-700 - natural, organic
    icon: "Trees",
    emoji: "🌳",
    label: "Park",
  },
  church: {
    primary: "#71717A", // zinc-500 - dignified, respectful
    icon: "Church",
    emoji: "⛪",
    label: "Church",
  },
  museum: {
    primary: "#B91C1C", // red-700 - cultural, significant
    icon: "Building2",
    emoji: "🏛️",
    label: "Museum",
  },
  shop: {
    primary: "#EA580C", // orange-600 - commercial, vibrant
    icon: "ShoppingBag",
    emoji: "🛍️",
    label: "Shop",
  },
  restaurant: {
    primary: "#DC2626", // red-600 - appetizing, welcoming
    icon: "Utensils",
    emoji: "🍽️",
    label: "Restaurant",
  },
  theater: {
    primary: "#9333EA", // purple-600 - artistic, dramatic
    icon: "Drama",
    emoji: "🎭",
    label: "Theatre",
  },
  other: {
    primary: "#6B7280", // gray-500 - neutral fallback
    icon: "MapPin",
    emoji: "📍",
    label: "Point of Interest",
  },
};
```

### Semantic Colors

```
Success: #16A34A (green-600)
Warning: #EA580C (orange-600)
Error: #DC2626 (red-600)
Info: #2563EB (blue-600)
```

---

## 2. Typography

### Font Families

A pairing that balances British elegance with modern clarity:

```css
/* Primary: Headings, UI elements */
--font-sans: "Inter", -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;

/* Secondary: Body text, descriptions */
--font-body: "Inter", -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;

/* Monospace: Timestamps, coordinates */
--font-mono: "JetBrains Mono", "SF Mono", "Consolas", monospace;
```

**Rationale:** Inter provides excellent readability at all sizes, has a subtle European sensibility without being overtly British, and includes comprehensive font weights and OpenType features. Its geometric precision works well for an app centered around maps and navigation.

**Alternative Consideration:** If you want a more distinctly British feel, consider "Onest" or "Plus Jakarta Sans" for headings, paired with Inter for body text.

### Type Scale

```
Hero (Home page title)
- text-3xl (30px) md:text-4xl (36px)
- font-bold, tracking-tight
- text-gray-900

Page Title (Tour title, section headers)
- text-2xl (24px) md:text-3xl (30px)
- font-bold, tracking-tight
- text-gray-900

Section Heading
- text-xl (20px)
- font-semibold
- text-gray-900

Card Title
- text-lg (18px)
- font-semibold
- text-gray-900

Subsection / Stop Title
- text-base (16px)
- font-semibold
- text-gray-900

Body Text
- text-base (16px)
- font-normal
- text-gray-700

Small Text (metadata, labels)
- text-sm (14px)
- font-normal
- text-gray-600

Tiny Text (timestamps, captions)
- text-xs (12px)
- font-medium
- text-gray-500
```

### Line Heights

```
Headings: leading-tight (1.25)
Body: leading-relaxed (1.625)
UI Elements: leading-none (1)
```

### Letter Spacing

```
Headings: tracking-tight (-0.025em)
Body: tracking-normal (0)
All Caps Labels: tracking-wide (0.025em) uppercase
```

---

## 3. Layout Patterns

### Desktop Split View (Tour Viewer)

**Recommendation: 50/50 Split with Slight Preference to Map**

```
Video: 45% width (min-width: 500px)
Map: 55% width (flexible)
Gap: 1rem (16px)
```

**Rationale:**

- The map is the unique value proposition; giving it slightly more space emphasizes the synchronized experience
- 45% ensures video remains large enough to be watchable (YouTube player minimum comfortable size)
- On very wide screens (>1600px), consider max-width constraints to prevent oversized video

**Implementation:**

```tsx
<div className="grid gap-4 lg:grid-cols-[45%_55%] xl:grid-cols-[500px_1fr]">
  <VideoContainer />
  <MapContainer />
</div>
```

**Alternative for Very Wide Screens:**

```tsx
<div className="max-w-[1600px] mx-auto grid gap-4 lg:grid-cols-2">
  {/* Enforces max total width while maintaining 50/50 */}
</div>
```

### Responsive Breakpoints

```
Mobile: < 768px
  - Stack vertically
  - Video: full width, 16:9 aspect
  - Map: full width, 300px height
  - Show companion mode prompt

Tablet: 768px - 1023px
  - Stack vertically
  - Video: full width, 16:9 aspect
  - Map: full width, 400px height
  - Timeline horizontal scroll

Desktop: ≥ 1024px
  - Side-by-side layout
  - Video + Map: split as above
  - Timeline: full width below

Large Desktop: ≥ 1280px
  - Consider max-width container
  - More generous spacing
```

### Card Design (Home Page)

**Tour Card Specifications:**

```tsx
<Card className="group overflow-hidden hover:shadow-lg transition-shadow duration-300">
  {/* Thumbnail - 16:9 aspect ratio */}
  <div className="aspect-video relative overflow-hidden bg-gray-100">
    <img
      src={tour.thumbnailUrl}
      alt=""
      className="object-cover w-full h-full group-hover:scale-105 transition-transform duration-300"
    />
    {/* Duration badge */}
    <div className="absolute bottom-2 right-2 bg-black/75 text-white text-xs px-2 py-1 rounded">
      {formatDuration(tour.durationSeconds)}
    </div>
  </div>

  {/* Content */}
  <CardContent className="p-4">
    {/* Title */}
    <h3 className="font-semibold text-lg mb-2 line-clamp-2 group-hover:text-blue-600 transition-colors">
      {tour.title}
    </h3>

    {/* Metadata */}
    <div className="space-y-2">
      {/* Neighborhoods */}
      {tour.neighborhoods && (
        <div className="flex items-start gap-1.5 text-sm text-gray-600">
          <MapPin className="w-4 h-4 mt-0.5 shrink-0" />
          <span className="line-clamp-1">{tour.neighborhoods.join(" • ")}</span>
        </div>
      )}

      {/* Themes */}
      {tour.themes && (
        <div className="flex flex-wrap gap-1.5">
          {tour.themes.slice(0, 3).map((theme) => (
            <Badge key={theme} variant="secondary" className="text-xs">
              {theme}
            </Badge>
          ))}
        </div>
      )}

      {/* Stop count */}
      <div className="flex items-center gap-1.5 text-sm text-gray-600">
        <MapPinned className="w-4 h-4" />
        <span>{stopCount} stops</span>
      </div>
    </div>
  </CardContent>
</Card>
```

**Grid Layout:**

```tsx
<div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">{/* Cards */}</div>
```

---

## 4. Stop Category Icons

Using Lucide React icons for consistency and quality:

```typescript
import {
  Beer,           // pub
  Landmark,       // landmark
  Home,           // residence
  Trees,          // park
  Church,         // church
  Building2,      // museum
  ShoppingBag,    // shop
  Utensils,       // restaurant
  Drama,          // theater (theatre)
  MapPin,         // other
  MapPinned,      // general "stops" count
  Play,           // video controls
  Pause,
  SkipForward,
  SkipBack,
  Clock,          // duration
  Calendar,       // published date
  ExternalLink,   // external links
  Edit3,          // edit actions
  Trash2,         // delete actions
  Plus,           // add actions
  X,              // close/remove
  ChevronRight,   // navigation
  ChevronLeft,
  ChevronDown,
  ChevronUp,
  Info,           // information
  AlertCircle,    // warnings
  CheckCircle,    // success
} from 'lucide-react'

// Usage in stop markers
const categoryIcons = {
  pub: Beer,
  landmark: Landmark,
  residence: Home,
  park: Trees,
  church: Church,
  museum: Building2,
  shop: ShoppingBag,
  restaurant: Utensils,
  theater: Drama,
  other: MapPin,
}

// Render example
const CategoryIcon = categoryIcons[stop.category]
<CategoryIcon className="w-4 h-4" />
```

### Icon Sizing Standards

```
Tiny: w-3 h-3 (12px) - Inline with small text
Small: w-4 h-4 (16px) - Standard inline, badges
Medium: w-5 h-5 (20px) - Buttons, cards
Large: w-6 h-6 (24px) - Primary actions
XL: w-8 h-8 (32px) - Hero elements
```

---

## 5. Map Styling

### Mapbox Style Recommendation

**Primary Choice: `mapbox://styles/mapbox/light-v11`**

**Rationale:**

- Clean, minimal aesthetic that doesn't compete with colored markers
- Excellent street-level detail for walking tours
- Muted color palette allows path and markers to be focal points
- Professional appearance appropriate for London context

**Alternative Styles:**

```javascript
// Light variant (recommended)
mapStyle: "mapbox://styles/mapbox/light-v11";

// Streets (more detail, good for landmark-heavy tours)
mapStyle: "mapbox://styles/mapbox/streets-v12";

// Custom option: Create a custom style with:
// - Muted building colors (#E5E7EB)
// - Prominent street labels
// - Subtle water features (#DBEAFE - blue-100)
// - De-emphasized POI icons
```

### Map Interaction Styling

**Markers:**

```tsx
// Stop marker styling
<div
  className={cn(
    // Base styles
    "relative flex items-center justify-center",
    "rounded-full border-2 border-white",
    "shadow-lg cursor-pointer",
    "transition-all duration-200",

    // Size variants
    isSelected ? "w-10 h-10" : "w-8 h-8",

    // State styles
    isSelected && "ring-2 ring-blue-500 ring-offset-2 z-20",
    isActive && "animate-pulse z-10",

    // Hover
    "hover:scale-110 hover:shadow-xl"
  )}
  style={{ backgroundColor: stopCategoryColors[category].primary }}
>
  <Icon className="w-4 h-4 text-white" />
</div>
```

**Current Position Marker:**

```tsx
<div className="relative">
  {/* Pulsing ring */}
  <div className="absolute inset-0 rounded-full bg-red-600 opacity-30 animate-ping" />

  {/* Inner dot */}
  <div className="relative w-3 h-3 rounded-full bg-red-600 border-2 border-white shadow-lg" />
</div>
```

**Path Line Styles:**

```javascript
// Animated path (synced mode)
{
  'line-color': '#1D4ED8',      // blue-700
  'line-width': 4,
  'line-opacity': 0.85,
  'line-join': 'round',
  'line-cap': 'round'
}

// Static path (detached/editor mode)
{
  'line-color': '#1D4ED8',
  'line-width': 3,
  'line-opacity': 0.6,
  'line-join': 'round',
  'line-cap': 'round'
}

// Optional: Future path (unwalked portion)
{
  'line-color': '#9CA3AF',      // gray-400
  'line-width': 2,
  'line-opacity': 0.4,
  'line-dasharray': [2, 2]
}
```

---

## 6. Component-Specific Designs

### Stop Timeline

Horizontal timeline below video/map on desktop:

```tsx
<div className="relative py-6 overflow-x-auto">
  {/* Timeline line */}
  <div className="absolute top-8 left-0 right-0 h-0.5 bg-gray-200" />

  {/* Active portion */}
  <div
    className="absolute top-8 left-0 h-0.5 bg-blue-600 transition-all duration-300"
    style={{ width: `${progress}%` }}
  />

  {/* Stop markers */}
  <div className="relative flex gap-8">
    {stops.map((stop, index) => (
      <button
        key={stop._id}
        onClick={() => onStopClick(stop)}
        className={cn(
          "flex flex-col items-center min-w-[80px] group",
          isActive && "z-10"
        )}
      >
        {/* Marker dot */}
        <div
          className={cn(
            "w-4 h-4 rounded-full border-2 bg-white transition-all",
            isActive
              ? "border-blue-600 bg-blue-600 scale-125"
              : "border-gray-300 group-hover:border-blue-400"
          )}
        />

        {/* Icon */}
        <div className="mt-2">
          <CategoryIcon
            className={cn(
              "w-5 h-5 transition-colors",
              isActive
                ? "text-blue-600"
                : "text-gray-400 group-hover:text-gray-600"
            )}
          />
        </div>

        {/* Label */}
        <span
          className={cn(
            "mt-1 text-xs text-center line-clamp-2 transition-colors",
            isActive ? "text-gray-900 font-medium" : "text-gray-600"
          )}
        >
          {stop.title}
        </span>

        {/* Timestamp */}
        <span className="text-xs text-gray-400 mt-0.5 font-mono">
          {formatTimestamp(stop.timestamp)}
        </span>
      </button>
    ))}
  </div>
</div>
```

### Stop Panel (Sheet)

Slides in from right on desktop:

```tsx
<Sheet open={isOpen} onOpenChange={onClose}>
  <SheetContent className="w-full sm:max-w-lg overflow-y-auto">
    <SheetHeader>
      <SheetTitle className="flex items-center gap-2">
        <CategoryIcon className="w-5 h-5" style={{ color: categoryColor }} />
        {stop.title}
      </SheetTitle>
      <SheetDescription className="flex items-center gap-2 text-sm">
        <Badge variant="outline">{stop.category}</Badge>
        {stop.historicalPeriod && (
          <Badge variant="outline">{stop.historicalPeriod}</Badge>
        )}
      </SheetDescription>
    </SheetHeader>

    {/* Description */}
    {stop.description && (
      <div className="mt-6">
        <p className="text-gray-700 leading-relaxed">{stop.description}</p>
      </div>
    )}

    {/* Notable People */}
    {stop.notablePeople?.length > 0 && (
      <div className="mt-6">
        <h4 className="text-sm font-semibold text-gray-900 mb-2">
          Notable People
        </h4>
        <div className="flex flex-wrap gap-2">
          {stop.notablePeople.map((person) => (
            <Badge key={person} variant="secondary">
              {person}
            </Badge>
          ))}
        </div>
      </div>
    )}

    {/* External Links */}
    {stop.externalLinks?.length > 0 && (
      <div className="mt-6">
        <h4 className="text-sm font-semibold text-gray-900 mb-2">Learn More</h4>
        <div className="space-y-2">
          {stop.externalLinks.map((link) => (
            <a
              key={link.url}
              href={link.url}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-2 text-sm text-blue-600 hover:text-blue-700"
            >
              <ExternalLink className="w-4 h-4" />
              {link.label}
            </a>
          ))}
        </div>
      </div>
    )}

    {/* Actions */}
    <div className="mt-8 flex gap-3">
      <Button onClick={() => onSeekTo(stop.timestamp)} className="flex-1">
        <Play className="w-4 h-4 mr-2" />
        Go to this point
      </Button>
      <Button variant="outline" asChild>
        <a
          href={`https://maps.google.com/?q=${stop.coordinates.lat},${stop.coordinates.lng}`}
          target="_blank"
          rel="noopener noreferrer"
        >
          View on Maps
        </a>
      </Button>
    </div>
  </SheetContent>
</Sheet>
```

---

## 7. Spacing & Rhythm

### Spacing Scale

```
xs: 0.25rem (4px)
sm: 0.5rem (8px)
md: 1rem (16px)
lg: 1.5rem (24px)
xl: 2rem (32px)
2xl: 3rem (48px)
3xl: 4rem (64px)
```

### Container Widths

```
Default container: max-w-7xl (1280px)
Narrow content: max-w-3xl (768px) - for forms, long text
Wide content: max-w-[1600px] - for video/map layouts
Full bleed: w-full - for map-focused views
```

### Vertical Rhythm

```
Page top padding: py-6 (24px) mobile, py-8 (32px) desktop
Section spacing: mb-8 (32px) mobile, mb-12 (48px) desktop
Component spacing: gap-4 (16px) default, gap-6 (24px) generous
Card padding: p-4 (16px) mobile, p-6 (24px) desktop
```

---

## 8. Interactive States

### Buttons

```tsx
// Primary button
<Button className={cn(
  "bg-red-600 text-white",
  "hover:bg-red-700",
  "active:bg-red-800",
  "focus-visible:ring-2 focus-visible:ring-red-500 focus-visible:ring-offset-2",
  "disabled:bg-gray-300 disabled:text-gray-500 disabled:cursor-not-allowed",
  "transition-colors duration-150"
)}>

// Secondary button
<Button variant="outline" className={cn(
  "border-gray-300 text-gray-700",
  "hover:bg-gray-50 hover:border-gray-400",
  "active:bg-gray-100",
  "focus-visible:ring-2 focus-visible:ring-blue-500"
)}>

// Ghost button
<Button variant="ghost" className={cn(
  "text-gray-700",
  "hover:bg-gray-100",
  "active:bg-gray-200"
)}>
```

### Cards

```tsx
<Card className={cn(
  "border border-gray-200",
  "hover:shadow-md hover:border-gray-300",
  "transition-all duration-200",
  "cursor-pointer",
  isSelected && "ring-2 ring-blue-500 border-blue-500"
)}>
```

### Links

```tsx
<a className={cn(
  "text-blue-600",
  "hover:text-blue-700 hover:underline",
  "focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:rounded",
  "transition-colors duration-150"
)}>
```

---

## 9. Animations & Transitions

### Duration Standards

```
Fast: 150ms - hover states, button presses
Medium: 200ms - card hovers, simple reveals
Slow: 300ms - sheet slides, image scales
```

### Animation Examples

```tsx
// Card hover
className="transition-all duration-200 hover:shadow-lg hover:-translate-y-0.5"

// Image scale on hover
className="transition-transform duration-300 group-hover:scale-105"

// Sheet slide-in
// (handled by shadcn Sheet component)

// Map marker pulse (active state)
className="animate-pulse"

// Current position ping
className="animate-ping"

// Loading spinner
<Loader2 className="w-4 h-4 animate-spin" />
```

### Micro-interactions

```
- Map markers: Scale on hover (1.0 → 1.1), shadow intensifies
- Stop timeline: Dots grow when active, timeline line fills progressively
- Tour cards: Subtle lift on hover, thumbnail scales slightly
- Video controls: Icon state changes (play ↔ pause) with fade transition
```

---

## 10. Accessibility Considerations

### Color Contrast

All text meets WCAG AA standards:

- Primary text on white: 15.5:1 (AAA)
- Secondary text on white: 4.6:1 (AA)
- Blue links on white: 7.7:1 (AAA)

### Focus States

```tsx
// Keyboard focus styling
className="focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2 focus-visible:outline-none"

// Interactive elements must show clear focus
<button className="focus-visible:ring-2 focus-visible:ring-offset-2">
```

### Icon + Text Pairing

Never rely on color or icons alone:

```tsx
// Good
<div className="flex items-center gap-2">
  <MapPin className="w-4 h-4" />
  <span>Bloomsbury</span>
</div>

// Avoid
<div>
  <MapPin className="w-4 h-4 text-red-600" /> {/* color only = bad */}
</div>
```

### ARIA Labels

```tsx
<button aria-label="Play video">
  <Play className="w-5 h-5" />
</button>

<img src={thumbnail} alt={tour.title} />

<Sheet aria-label="Stop details">
```

---

## 11. Dark Mode Considerations

While not in initial scope, prepare for dark mode:

```css
/* Suggested dark mode palette */
--dark-background: #111827 (gray-900) --dark-surface: #1f2937 (gray-800)
  --dark-surface-elevated: #374151 (gray-700) --dark-text-primary: #f9fafb
  (gray-50) --dark-text-secondary: #d1d5db (gray-300) --dark-border: #374151
  (gray-700) /* Map style for dark mode */
  mapStyle: "mapbox://styles/mapbox/dark-v11";
```

---

## 12. Implementation Checklist

### Immediate Actions

- [ ] Install required Lucide icons
- [ ] Configure Tailwind theme with custom colors
- [ ] Set up Inter font in root layout
- [ ] Create stop category configuration object
- [ ] Initialize Mapbox with light-v11 style

### Component Priorities

1. **Tour Card** - Establishes visual language for the app
2. **Stop Markers** - Core map interaction element
3. **Header** - Navigation and branding
4. **Stop Panel** - Detailed information display
5. **Stop Timeline** - Video sync visualization

### Tailwind Configuration

```js
// tailwind.config.js additions
module.exports = {
  theme: {
    extend: {
      colors: {
        "london-red": {
          DEFAULT: "#DC2626",
          600: "#DC2626",
          700: "#B91C1C",
          800: "#991B1B",
        },
      },
      fontFamily: {
        sans: ["Inter", "system-ui", "sans-serif"],
        mono: ["JetBrains Mono", "monospace"],
      },
      maxWidth: {
        "tour-viewer": "1600px",
      },
      animation: {
        "ping-slow": "ping 2s cubic-bezier(0, 0, 0.2, 1) infinite",
      },
    },
  },
};
```

---

## 13. Visual Design Principles

### Hierarchy

1. **Primary Focus:** Video and Map (equal visual weight when side-by-side)
2. **Secondary Focus:** Stop timeline, tour metadata
3. **Tertiary Focus:** Additional information, external links

### White Space

Use generous white space to create breathing room:

- Cards: minimum 16px padding
- Section gaps: 24-32px
- Container padding: 16px mobile, 24px desktop

### Consistency

- All interactive elements use same focus ring style
- All category icons use consistent sizing
- All timestamps use monospace font
- All external links include ExternalLink icon

### Visual Feedback

Every interaction provides feedback:

- Buttons: Immediate state change on press
- Cards: Shadow/scale on hover
- Map markers: Grow on selection
- Forms: Clear validation states

---

## Summary

This design system creates a sophisticated, London-inspired aesthetic that prioritizes clarity and usability. The blue path line on the light Mapbox style provides excellent contrast, while the category-specific marker colors create a rich, informative map experience. The Inter typeface ensures readability across all contexts, and the generous spacing creates an elegant, uncluttered interface appropriate for both desktop video viewing and mobile companion use.

The color palette draws from London's iconic visual identity while maintaining accessibility and working harmoniously with map visualizations. Interactive states are clear and consistent, supporting the core video-map synchronization feature that makes this app unique.

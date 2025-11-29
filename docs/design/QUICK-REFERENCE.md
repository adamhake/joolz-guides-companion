# Design Quick Reference

Quick-access design tokens and common patterns for development.

## Colors (Hex)

```javascript
// Primary Actions
const londonRed = "#DC2626"; // Primary CTAs, active markers
const royalBlue = "#2563EB"; // Links, secondary actions
const heritageGreen = "#16A34A"; // Success, park markers

// Map Path
const pathActive = "#1D4ED8"; // Blue-700 - animated walking route
const pathInactive = "#9CA3AF"; // Gray-400 - future portions

// Current Position
const currentPosition = "#DC2626"; // Red-600 - "you are here" marker

// Stop Categories
const stopColors = {
  pub: "#B45309", // amber-700
  landmark: "#1D4ED8", // blue-700
  residence: "#7C3AED", // violet-600
  park: "#15803D", // green-700
  church: "#71717A", // zinc-500
  museum: "#B91C1C", // red-700
  shop: "#EA580C", // orange-600
  restaurant: "#DC2626", // red-600
  theater: "#9333EA", // purple-600
  other: "#6B7280", // gray-500
};

// Neutrals
const textPrimary = "#111827"; // gray-900
const textSecondary = "#6B7280"; // gray-500
const border = "#E5E7EB"; // gray-200
const background = "#F9FAFB"; // gray-50
```

## Icons (Lucide)

```javascript
import {
  Beer, // pub
  Landmark, // landmark
  Home, // residence
  Trees, // park
  Church, // church
  Building2, // museum
  ShoppingBag, // shop
  Utensils, // restaurant
  Drama, // theater
  MapPin, // other/general
  MapPinned, // stop count
  Play, // play video
  Pause, // pause video
  Clock, // duration
  ExternalLink, // external links
} from "lucide-react";
```

## Typography

```css
/* Font Family */
font-family: 'Inter', sans-serif;

/* Sizes */
Hero: text-3xl md:text-4xl font-bold tracking-tight
Page Title: text-2xl md:text-3xl font-bold tracking-tight
Section: text-xl font-semibold
Card Title: text-lg font-semibold
Body: text-base font-normal
Small: text-sm font-normal
Tiny: text-xs font-medium

/* Timestamps/Code */
font-family: 'JetBrains Mono', monospace;
```

## Spacing

```javascript
const spacing = {
  xs: "4px", // 0.25rem
  sm: "8px", // 0.5rem
  md: "16px", // 1rem
  lg: "24px", // 1.5rem
  xl: "32px", // 2rem
  "2xl": "48px", // 3rem
};
```

## Layout

```javascript
// Desktop Split (Tour Viewer)
Video: 45% width (min 500px)
Map: 55% width (flexible)
Gap: 16px

// Breakpoints
Mobile: < 768px (stack vertical)
Tablet: 768-1023px (stack vertical)
Desktop: ≥ 1024px (side-by-side)

// Container
Max Width: 1280px (max-w-7xl)
Tour Viewer Max: 1600px
Padding: 16px mobile, 24px desktop
```

## Map Style

```javascript
mapboxStyle: 'mapbox://styles/mapbox/light-v11'

// Path Style
{
  color: '#1D4ED8',
  width: 4,
  opacity: 0.85,
  join: 'round',
  cap: 'round'
}
```

## Common Patterns

### Stop Marker

```tsx
<div
  className="w-8 h-8 rounded-full flex items-center justify-center border-2 border-white shadow-lg cursor-pointer hover:scale-110 transition-all"
  style={{ backgroundColor: stopColors[category] }}
>
  <Icon className="w-4 h-4 text-white" />
</div>
```

### Tour Card

```tsx
<Card className="overflow-hidden hover:shadow-lg transition-shadow duration-300">
  <div className="aspect-video relative">
    <img className="object-cover w-full h-full" />
  </div>
  <CardContent className="p-4">
    <h3 className="font-semibold text-lg mb-2">{title}</h3>
    {/* metadata */}
  </CardContent>
</Card>
```

### Button States

```tsx
// Primary
bg-red-600 hover:bg-red-700 active:bg-red-800 text-white

// Secondary
border-gray-300 hover:bg-gray-50 active:bg-gray-100 text-gray-700

// Ghost
hover:bg-gray-100 active:bg-gray-200 text-gray-700
```

### Focus Ring

```tsx
focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2 focus-visible:outline-none
```

## Animations

```javascript
// Durations
Fast: 150ms     // hover states, buttons
Medium: 200ms   // card hovers, reveals
Slow: 300ms     // sheets, image scales

// Common
transition-all duration-200
transition-colors duration-150
transition-transform duration-300
```

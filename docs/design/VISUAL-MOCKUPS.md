# Visual Mockups & Screen Examples

ASCII wireframes with detailed styling annotations for key screens.

---

## Home Page

```
┌────────────────────────────────────────────────────────────────────┐
│ Header: bg-white border-b sticky top-0 z-50                        │
│ ┌──────────────────────────────────────────────────────────────┐  │
│ │ 🚶 London Walks (text-lg font-semibold)    [+ New Tour (red)] │  │
│ └──────────────────────────────────────────────────────────────┘  │
├────────────────────────────────────────────────────────────────────┤
│ Main: container max-w-7xl py-8                                     │
│                                                                    │
│ Walking Tours (text-3xl font-bold tracking-tight mb-2)            │
│ Explore London's history through video tours                       │
│ (text-gray-500 mb-8)                                               │
│                                                                    │
│ grid gap-6 sm:grid-cols-2 lg:grid-cols-3                          │
│                                                                    │
│ ┌──────────────────┐  ┌──────────────────┐  ┌──────────────────┐ │
│ │ Card 1           │  │ Card 2           │  │ Card 3           │ │
│ │ ┌──────────────┐ │  │ ┌──────────────┐ │  │ ┌──────────────┐ │ │
│ │ │  Thumbnail   │ │  │ │  Thumbnail   │ │  │ │  Thumbnail   │ │ │
│ │ │  16:9 aspect │ │  │ │  16:9 aspect │ │  │ │  16:9 aspect │ │ │
│ │ │  [24:31]     │ │  │ │  [31:45]     │ │  │ │  [18:12]     │ │ │
│ │ └──────────────┘ │  │ └──────────────┘ │  │ └──────────────┘ │ │
│ │                  │  │                  │  │                  │ │
│ │ The Pubs of      │  │ Georgian         │  │ Literary         │ │
│ │ Bloomsbury       │  │ Architecture     │  │ Bloomsbury       │ │
│ │ (text-lg font-   │  │ (text-lg font-   │  │ (text-lg font-   │ │
│ │  semibold)       │  │  semibold)       │  │  semibold)       │ │
│ │                  │  │                  │  │                  │ │
│ │ 📍 Bloomsbury •  │  │ 📍 Mayfair •     │  │ 📍 Bloomsbury    │ │
│ │    Fitzrovia     │  │    Westminster   │  │    (text-sm      │ │
│ │    (text-sm      │  │    (text-sm      │  │     text-gray-   │ │
│ │     text-gray-   │  │     text-gray-   │  │     600)         │ │
│ │     600)         │  │     600)         │  │                  │ │
│ │                  │  │                  │  │ [Literary]       │ │
│ │ [Literary]       │  │ [Architecture]   │  │ [Georgian]       │ │
│ │ [Pubs]           │  │ [Royal]          │  │ (badges: text-xs │ │
│ │ (badges: text-xs │  │ (badges: text-xs │  │  bg-gray-100)    │ │
│ │  bg-gray-100)    │  │  bg-gray-100)    │  │                  │ │
│ │                  │  │                  │  │ 📍 7 stops       │ │
│ │ 📍 7 stops       │  │ 📍 5 stops       │  │    (text-sm      │ │
│ │    (text-sm      │  │    (text-sm      │  │     text-gray-   │ │
│ │     text-gray-   │  │     text-gray-   │  │     600)         │ │
│ │     600)         │  │     600)         │  │                  │ │
│ └──────────────────┘  │ └──────────────┘  │ └──────────────────┘ │
│                       │                  │                       │
│ Card Styling:                                                     │
│ - className="border rounded-lg overflow-hidden                    │
│              hover:shadow-lg transition-shadow duration-300       │
│              cursor-pointer group"                                │
│ - Image: className="group-hover:scale-105 transition-transform    │
│                     duration-300"                                 │
│ - Duration badge: absolute bottom-2 right-2                       │
│                   bg-black/75 text-white text-xs px-2 py-1        │
│                   rounded                                         │
└────────────────────────────────────────────────────────────────────┘
```

**Color Notes:**

- Header border: `border-gray-200`
- Card border: `border-gray-200`
- Card hover shadow: `shadow-lg` (gray with opacity)
- New Tour button: `bg-red-600 hover:bg-red-700 text-white`
- Badges: `bg-gray-100 text-gray-700 border border-gray-200`

---

## Tour Viewer (Desktop)

```
┌─────────────────────────────────────────────────────────────────────────────────┐
│ Header (same as home)                                                           │
├─────────────────────────────────────────────────────────────────────────────────┤
│ container max-w-tour-viewer py-6                                                │
│                                                                                 │
│ The Pubs of Bloomsbury (text-2xl font-bold)    [Video Mode] [Companion Mode]   │
│ 📍 Bloomsbury • Fitzrovia  🏷️ Literary • Georgian  ⏱️ 24 mins • 7 stops        │
│ (flex gap-4 text-sm text-gray-600)                                              │
│                                                                                 │
│ grid gap-4 lg:grid-cols-[45%_55%] mt-6                                         │
│ ┌─────────────────────────────────────┬───────────────────────────────────────┐ │
│ │ Video Container                     │ Map Container                         │ │
│ │ aspect-video bg-black rounded-lg    │ min-h-[400px] rounded-lg              │ │
│ │ ┌─────────────────────────────────┐ │ ┌─────────────────────────────────┐   │ │
│ │ │                                 │ │ │                                 │   │ │
│ │ │     YouTube Player              │ │ │      Mapbox GL Map              │   │ │
│ │ │     (react-youtube)             │ │ │      light-v11 style            │   │ │
│ │ │                                 │ │ │                                 │   │ │
│ │ │                                 │ │ │   • Blue path (#1D4ED8)         │   │ │
│ │ │                                 │ │ │   • Colored stop markers        │   │ │
│ │ │                                 │ │ │   • Red current position        │   │ │
│ │ │                                 │ │ │     (pulsing dot)               │   │ │
│ │ │                                 │ │ │                                 │   │ │
│ │ └─────────────────────────────────┘ │ │                                 │   │ │
│ │                                     │ │                                 │   │ │
│ └─────────────────────────────────────┴───────────────────────────────────────┘ │
│                                                                                 │
│ Stop Timeline (py-6 overflow-x-auto)                                            │
│ ┌───────────────────────────────────────────────────────────────────────────┐   │
│ │                                                                           │   │
│ │ ━━━━━━━━━━━━━━━━━━━━━━━●━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━     │   │
│ │ (blue line: active ────, gray line: inactive ━━━)                        │   │
│ │                                                                           │   │
│ │  ●          ●          ●          ●          ●          ●          ●      │   │
│ │  │          │          │          │          │          │          │      │   │
│ │ 🏛️        🍺         📍        🏛️        🍺         ⛪        🏠         │   │
│ │  │          │          │          │          │          │          │      │   │
│ │ Start     Museum   Waypoint   Gordon     Lamb &    Church    Writer's   │   │
│ │ 0:00      Tavern    3:45       Square     Flag              Home       │   │
│ │           5:32                 12:15      18:00    21:30    24:15      │   │
│ │ (text-xs text-gray-600 font-mono)                                        │   │
│ │                                                                           │   │
│ │ Active stop: text-blue-600 font-medium scale-125                         │   │
│ │ Inactive: text-gray-400 hover:text-gray-600                              │   │
│ └───────────────────────────────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────────────────────────────┘

Stop Marker Details (on map):
┌─────┐
│  ●  │  Size: w-8 h-8 (default), w-10 h-10 (selected)
│ 🍺  │  Background: Category color from stopColors
└─────┘  Border: 2px white border
         Shadow: shadow-lg
         Hover: scale-110
         Selected: ring-2 ring-blue-500 ring-offset-2
         Active: animate-pulse
         Icon: w-4 h-4 text-white
```

**Current Position Marker:**

```
    ⭕  Outer ring: w-5 h-5 bg-red-600 opacity-30 animate-ping
    ●   Inner dot: w-3 h-3 bg-red-600 border-2 border-white
```

**Path Styling:**

- Animated (active): `#1D4ED8` width 4px opacity 0.85
- Static (future): `#9CA3AF` width 2px opacity 0.4 dashed

---

## Stop Detail Panel (Sheet)

```
                                            ┌──────────────────────────────┐
                                            │ Sheet (slides from right)    │
                                            │ w-full sm:max-w-lg           │
                                            │ bg-white shadow-xl           │
                                            │                              │
                                            │ ┌──────────────────────────┐ │
                                            │ │ 🍺 The Museum Tavern  [✕]│ │
                                            │ │ (text-xl font-semibold)  │ │
                                            │ └──────────────────────────┘ │
                                            │                              │
                                            │ [Pub] [Victorian]            │
                                            │ (badges: outline variant)    │
                                            │                              │
                                            │ ───────────────────────────  │
                                            │                              │
                                            │ Historic pub frequented by   │
                                            │ Karl Marx while researching  │
                                            │ Das Kapital at the British   │
                                            │ Museum reading room.         │
                                            │ (text-gray-700 leading-      │
                                            │  relaxed)                    │
                                            │                              │
                                            │ Notable People               │
                                            │ (text-sm font-semibold)      │
                                            │                              │
                                            │ [Karl Marx]                  │
                                            │ [Arthur Conan Doyle]         │
                                            │ (badges: bg-gray-100)        │
                                            │                              │
                                            │ Learn More                   │
                                            │ (text-sm font-semibold)      │
                                            │                              │
                                            │ 🔗 Wikipedia                 │
                                            │ 🔗 Historic England          │
                                            │ (text-blue-600 hover:        │
                                            │  underline)                  │
                                            │                              │
                                            │ ───────────────────────────  │
                                            │                              │
                                            │ [▶ Go to this point]         │
                                            │ [View on Maps]               │
                                            │ (flex gap-3)                 │
                                            │                              │
                                            └──────────────────────────────┘
```

**Panel Styling:**

- Background: `bg-white`
- Category icon color: Match stop category color
- Section spacing: `mt-6` between sections
- Button primary: `bg-red-600 hover:bg-red-700 text-white`
- Button secondary: `border-gray-300 hover:bg-gray-50`

---

## Companion View (Mobile)

```
┌────────────────────────────────┐
│ Header (simplified)            │
│ 🚶 London Walks                │
├────────────────────────────────┤
│ container px-4 py-6            │
│                                │
│ The Pubs of Bloomsbury         │
│ (text-2xl font-bold mb-2)      │
│                                │
│ A walking tour exploring the   │
│ literary history of...         │
│ (text-gray-600 mb-4)           │
│                                │
│ 📍 Bloomsbury • Fitzrovia      │
│ 🏷️ Literary • Georgian         │
│ ⏱️ 24 minutes • 7 stops        │
│ (text-sm text-gray-600)        │
│                                │
│ [Switch to Video Mode]         │
│ (full width button mb-6)       │
│                                │
│ ─────────────────────────────  │
│                                │
│ Route Overview                 │
│ (text-lg font-semibold mb-3)   │
│                                │
│ ┌────────────────────────────┐ │
│ │                            │ │
│ │    Static Map              │ │
│ │    aspect-square           │ │
│ │                            │ │
│ │    • Full path visible     │ │
│ │    • All stop markers      │ │
│ │    • No animation          │ │
│ │                            │ │
│ │                            │ │
│ └────────────────────────────┘ │
│                                │
│ ─────────────────────────────  │
│                                │
│ Stops (7)                      │
│ (text-lg font-semibold mb-3)   │
│                                │
│ ┌────────────────────────────┐ │
│ │ 1. 🏛️ British Museum       │ │
│ │    Landmark • 0:00         │ │
│ │    (text-sm text-gray-600) │ │
│ │                            │ │
│ │    [Tap to expand ▼]       │ │
│ └────────────────────────────┘ │
│                                │
│ ┌────────────────────────────┐ │
│ │ 2. 🍺 The Museum Tavern    │ │
│ │    Pub • 5:32              │ │
│ │                            │ │
│ │    [Expanded ▲]            │ │
│ │                            │ │
│ │    Historic pub frequented │ │
│ │    by Karl Marx while      │ │
│ │    researching Das Kapital │ │
│ │                            │ │
│ │    👤 Karl Marx            │ │
│ │                            │ │
│ │    🔗 Wikipedia            │ │
│ │    🔗 Historic England     │ │
│ └────────────────────────────┘ │
│                                │
│ ┌────────────────────────────┐ │
│ │ 3. 🏛️ Gordon Square        │ │
│ │    Landmark • 12:15        │ │
│ │                            │ │
│ │    [Tap to expand ▼]       │ │
│ └────────────────────────────┘ │
│                                │
│ ... more stops ...             │
│                                │
└────────────────────────────────┘
```

**Card Styling (Collapsed):**

```
className="border border-gray-200 rounded-lg p-4
           cursor-pointer hover:shadow-md
           transition-shadow"
```

**Card Styling (Expanded):**

```
className="border-2 border-blue-500 rounded-lg p-4
           shadow-md space-y-3"
```

---

## Editor Page

```
┌─────────────────────────────────────────────────────────────────────────────────┐
│ Header + Editor Toolbar                                                         │
│ Editing: The Pubs of Bloomsbury    [Preview] [Save] [Back to Tours]            │
│ Auto-saved • Last saved 2 seconds ago (text-xs text-gray-500)                   │
├─────────────────────────────────────────────────────────────────────────────────┤
│ container max-w-7xl py-4                                                        │
│                                                                                 │
│ grid gap-4 lg:grid-cols-2                                                       │
│ ┌─────────────────────────────────────┬───────────────────────────────────────┐ │
│ │ Video Container                     │ Map Container (Clickable)             │ │
│ │ ┌─────────────────────────────────┐ │ ┌─────────────────────────────────┐   │ │
│ │ │                                 │ │ │ border-2 border-dashed          │   │ │
│ │ │     YouTube Player              │ │ │ border-gray-300                 │   │ │
│ │ │                                 │ │ │                                 │   │ │
│ │ │                                 │ │ │ Click anywhere to add           │   │ │
│ │ └─────────────────────────────────┘ │ │ a path point or stop            │   │ │
│ │                                     │ │ (text-sm text-gray-500          │   │ │
│ │ Current time: 5:32                  │ │  text-center)                   │   │ │
│ │ (font-mono text-sm)                 │ │                                 │   │ │
│ │                                     │ │ • Shows existing path           │   │ │
│ │ [◀◀] [▶/⏸] [▶▶]                   │ │ • Shows existing stops          │   │ │
│ │ (video controls)                    │ │                                 │   │ │
│ └─────────────────────────────────────┴───────────────────────────────────────┘ │
│                                                                                 │
│ Tabs: [Tour Info] [Path & Stops (active: bg-white)]                            │
│                                                                                 │
│ ┌───────────────────────────────────────────────────────────────────────────┐   │
│ │ Path Points & Stops                                   [+ Add at End]      │   │
│ │ (bg-white border rounded-lg p-6)                                          │   │
│ │                                                                           │   │
│ │ ⋮⋮  1   📍  51.5194, -0.1270    0:00    [Path Point]            [🗑️]    │   │
│ │ ⋮⋮  2   🏛️  British Museum      2:00    [Edit Stop]             [🗑️]    │   │
│ │ ⋮⋮  3   📍  51.5175, -0.1250    4:30    [Path Point]            [🗑️]    │   │
│ │ ⋮⋮  4   🍺  Museum Tavern       5:32    [Edit Stop]             [🗑️]    │   │
│ │ ⋮⋮  5   📍  51.5160, -0.1235    8:00    [Path Point]            [🗑️]    │   │
│ │                                                                           │   │
│ │ (each row: flex items-center gap-4 py-2 border-b hover:bg-gray-50)       │   │
│ │ (drag handles: cursor-move text-gray-400 hover:text-gray-600)            │   │
│ │                                                                           │   │
│ └───────────────────────────────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────────────────────────────┘
```

**Add Point Dialog (Modal):**

```
                        ┌──────────────────────────────────┐
                        │ Add to Map                  [✕]  │
                        │                                  │
                        │ 📍 51.5180, -0.1260              │
                        │    (font-mono text-sm            │
                        │     text-gray-600)               │
                        │                                  │
                        │ ⏱️  Current timestamp: 5:32      │
                        │                                  │
                        │ What would you like to add?      │
                        │                                  │
                        │ ┌──────────────────────────────┐ │
                        │ │  📍 Path Point               │ │
                        │ │                              │ │
                        │ │  A waypoint to trace the     │ │
                        │ │  walking route               │ │
                        │ │                              │ │
                        │ │  (hover:bg-gray-50 border    │ │
                        │ │   rounded-lg p-4 cursor-     │ │
                        │ │   pointer transition)        │ │
                        │ └──────────────────────────────┘ │
                        │                                  │
                        │ ┌──────────────────────────────┐ │
                        │ │  🏛️ Tour Stop                │ │
                        │ │                              │ │
                        │ │  A point of interest with    │ │
                        │ │  details (also adds to path) │ │
                        │ │                              │ │
                        │ │  (hover:bg-blue-50 border-   │ │
                        │ │   blue-200 border rounded-lg │ │
                        │ │   p-4 cursor-pointer)        │ │
                        │ └──────────────────────────────┘ │
                        │                                  │
                        │               [Cancel]           │
                        │                                  │
                        └──────────────────────────────────┘
```

---

## Color Applications Summary

### Primary UI Elements

- Primary buttons: `bg-red-600` → `hover:bg-red-700`
- Links: `text-blue-600` → `hover:text-blue-700 underline`
- Selected states: `ring-2 ring-blue-500`
- Success: `text-green-600 bg-green-50`

### Map Elements

- Active path: `#1D4ED8` (blue-700)
- Current position: `#DC2626` (red-600) with pulsing animation
- Stop markers: Category-specific colors with white icons
- Hover states: Scale 1.1, intensified shadow

### Text Hierarchy

- Page titles: `text-gray-900 font-bold`
- Body text: `text-gray-700`
- Secondary text: `text-gray-600`
- Metadata: `text-gray-500`
- Disabled: `text-gray-400`

### Borders & Backgrounds

- Card borders: `border-gray-200`
- Focus borders: `border-blue-500`
- Page background: `bg-gray-50`
- Card background: `bg-white`
- Hover backgrounds: `hover:bg-gray-50`

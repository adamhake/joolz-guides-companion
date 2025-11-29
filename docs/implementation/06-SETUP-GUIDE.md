# Setup Guide

## Overview

This guide provides step-by-step instructions for initializing the London Walking Tours Companion project from scratch.

---

## Prerequisites

Before starting, ensure you have:

- **Node.js** 18+ installed
- **npm** or **pnpm** (pnpm recommended)
- **Git** installed
- A **Mapbox** account (free tier is sufficient)
- A code editor (VS Code recommended)

---

## Step 1: Create TanStack Start Project

```bash
# Create new project
npx create-tanstack-app@latest london-walks

# When prompted, select:
# - Framework: React
# - Bundler: Vite
# - TypeScript: Yes
# - Styling: Tailwind CSS

cd london-walks
```

Alternatively, if the CLI doesn't support all options:

```bash
# Manual setup
mkdir london-walks
cd london-walks
npm init -y

# Install TanStack Start
npm install @tanstack/react-start @tanstack/react-router
npm install -D vite @vitejs/plugin-react typescript
```

---

## Step 2: Configure TypeScript

Create or update `tsconfig.json`:

```json
{
  "compilerOptions": {
    "target": "ES2020",
    "useDefineForClassFields": true,
    "lib": ["ES2020", "DOM", "DOM.Iterable"],
    "module": "ESNext",
    "skipLibCheck": true,
    "moduleResolution": "bundler",
    "allowImportingTsExtensions": true,
    "resolveJsonModule": true,
    "isolatedModules": true,
    "noEmit": true,
    "jsx": "react-jsx",
    "strict": true,
    "noUnusedLocals": true,
    "noUnusedParameters": true,
    "noFallthroughCasesInSwitch": true,
    "baseUrl": ".",
    "paths": {
      "@/*": ["./src/*"]
    }
  },
  "include": ["src", "convex"],
  "references": [{ "path": "./tsconfig.node.json" }]
}
```

Create `tsconfig.node.json`:

```json
{
  "compilerOptions": {
    "composite": true,
    "skipLibCheck": true,
    "module": "ESNext",
    "moduleResolution": "bundler",
    "allowSyntheticDefaultImports": true
  },
  "include": ["vite.config.ts"]
}
```

---

## Step 3: Install Core Dependencies

```bash
# Core framework
npm install react react-dom
npm install @tanstack/react-router @tanstack/react-start

# Styling
npm install tailwindcss postcss autoprefixer
npm install tailwind-merge clsx

# UI Components (shadcn dependencies)
npm install class-variance-authority lucide-react
npm install @radix-ui/react-dialog @radix-ui/react-slot
npm install @radix-ui/react-tabs @radix-ui/react-select
npm install @radix-ui/react-label @radix-ui/react-alert-dialog

# Data
npm install convex

# Mapping
npm install react-map-gl mapbox-gl
npm install -D @types/mapbox-gl

# Video
npm install react-youtube
npm install -D @types/youtube

# Forms
npm install react-hook-form @hookform/resolvers zod

# Drag and drop (for editor)
npm install @dnd-kit/core @dnd-kit/sortable @dnd-kit/utilities

# Dev dependencies
npm install -D typescript @types/react @types/react-dom
npm install -D vite @vitejs/plugin-react
npm install -D eslint prettier
```

---

## Step 4: Configure Tailwind CSS

Initialize Tailwind:

```bash
npx tailwindcss init -p
```

Update `tailwind.config.js`:

```javascript
/** @type {import('tailwindcss').Config} */
export default {
  darkMode: ["class"],
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    container: {
      center: true,
      padding: "2rem",
      screens: {
        "2xl": "1400px",
      },
    },
    extend: {
      colors: {
        border: "hsl(var(--border))",
        input: "hsl(var(--input))",
        ring: "hsl(var(--ring))",
        background: "hsl(var(--background))",
        foreground: "hsl(var(--foreground))",
        primary: {
          DEFAULT: "hsl(var(--primary))",
          foreground: "hsl(var(--primary-foreground))",
        },
        secondary: {
          DEFAULT: "hsl(var(--secondary))",
          foreground: "hsl(var(--secondary-foreground))",
        },
        destructive: {
          DEFAULT: "hsl(var(--destructive))",
          foreground: "hsl(var(--destructive-foreground))",
        },
        muted: {
          DEFAULT: "hsl(var(--muted))",
          foreground: "hsl(var(--muted-foreground))",
        },
        accent: {
          DEFAULT: "hsl(var(--accent))",
          foreground: "hsl(var(--accent-foreground))",
        },
        popover: {
          DEFAULT: "hsl(var(--popover))",
          foreground: "hsl(var(--popover-foreground))",
        },
        card: {
          DEFAULT: "hsl(var(--card))",
          foreground: "hsl(var(--card-foreground))",
        },
      },
      borderRadius: {
        lg: "var(--radius)",
        md: "calc(var(--radius) - 2px)",
        sm: "calc(var(--radius) - 4px)",
      },
      keyframes: {
        "accordion-down": {
          from: { height: 0 },
          to: { height: "var(--radix-accordion-content-height)" },
        },
        "accordion-up": {
          from: { height: "var(--radix-accordion-content-height)" },
          to: { height: 0 },
        },
      },
      animation: {
        "accordion-down": "accordion-down 0.2s ease-out",
        "accordion-up": "accordion-up 0.2s ease-out",
      },
    },
  },
  plugins: [require("tailwindcss-animate")],
};
```

Install the animate plugin:

```bash
npm install -D tailwindcss-animate
```

Create `src/styles/globals.css`:

```css
@tailwind base;
@tailwind components;
@tailwind utilities;

@layer base {
  :root {
    --background: 0 0% 100%;
    --foreground: 222.2 84% 4.9%;
    --card: 0 0% 100%;
    --card-foreground: 222.2 84% 4.9%;
    --popover: 0 0% 100%;
    --popover-foreground: 222.2 84% 4.9%;
    --primary: 222.2 47.4% 11.2%;
    --primary-foreground: 210 40% 98%;
    --secondary: 210 40% 96.1%;
    --secondary-foreground: 222.2 47.4% 11.2%;
    --muted: 210 40% 96.1%;
    --muted-foreground: 215.4 16.3% 46.9%;
    --accent: 210 40% 96.1%;
    --accent-foreground: 222.2 47.4% 11.2%;
    --destructive: 0 84.2% 60.2%;
    --destructive-foreground: 210 40% 98%;
    --border: 214.3 31.8% 91.4%;
    --input: 214.3 31.8% 91.4%;
    --ring: 222.2 84% 4.9%;
    --radius: 0.5rem;
  }

  .dark {
    --background: 222.2 84% 4.9%;
    --foreground: 210 40% 98%;
    --card: 222.2 84% 4.9%;
    --card-foreground: 210 40% 98%;
    --popover: 222.2 84% 4.9%;
    --popover-foreground: 210 40% 98%;
    --primary: 210 40% 98%;
    --primary-foreground: 222.2 47.4% 11.2%;
    --secondary: 217.2 32.6% 17.5%;
    --secondary-foreground: 210 40% 98%;
    --muted: 217.2 32.6% 17.5%;
    --muted-foreground: 215 20.2% 65.1%;
    --accent: 217.2 32.6% 17.5%;
    --accent-foreground: 210 40% 98%;
    --destructive: 0 62.8% 30.6%;
    --destructive-foreground: 210 40% 98%;
    --border: 217.2 32.6% 17.5%;
    --input: 217.2 32.6% 17.5%;
    --ring: 212.7 26.8% 83.9%;
  }
}

@layer base {
  * {
    @apply border-border;
  }
  body {
    @apply bg-background text-foreground;
  }
}

/* Mapbox overrides */
.mapboxgl-map {
  font-family: inherit;
}

.mapboxgl-ctrl-logo {
  display: none !important;
}
```

---

## Step 5: Initialize Convex

```bash
# Initialize Convex in your project
npx convex dev
```

This will:

1. Create a `convex/` directory
2. Prompt you to log in or create a Convex account
3. Create a new Convex project
4. Add `CONVEX_URL` to your `.env.local`

After initialization, create the schema file:

```bash
# The convex/ directory should now exist
# Copy the schema from 02-CONVEX-SCHEMA.md into these files:
# - convex/schema.ts
# - convex/tours.ts
# - convex/pathPoints.ts
# - convex/stops.ts
```

Run Convex in development mode (keep this running):

```bash
npx convex dev
```

---

## Step 6: Set Up Mapbox

1. Go to [mapbox.com](https://www.mapbox.com/) and create a free account
2. Navigate to your Account → Tokens
3. Copy your default public token (starts with `pk.`)
4. Add to `.env.local`:

```bash
VITE_MAPBOX_TOKEN=pk.your_token_here
```

---

## Step 7: Initialize shadcn/ui

```bash
# Initialize shadcn
npx shadcn-ui@latest init

# When prompted:
# - Style: Default
# - Base color: Slate
# - CSS variables: Yes
# - React Server Components: No (we're using client-side rendering)
# - Tailwind config: tailwind.config.js
# - Components location: src/components/ui
# - Utils location: src/lib/utils
```

Install required components:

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

---

## Step 8: Create Project Structure

Create the directory structure:

```bash
mkdir -p src/components/{map,video,stops,tour,editor,layout}
mkdir -p src/hooks
mkdir -p src/contexts
mkdir -p src/lib
mkdir -p src/types
mkdir -p src/routes/tour
mkdir -p src/routes/edit
mkdir -p public/markers
```

---

## Step 9: Configure Vite

Update `vite.config.ts`:

```typescript
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import path from "path";

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
  optimizeDeps: {
    include: ["react-map-gl", "mapbox-gl"],
  },
});
```

---

## Step 10: Create Entry Point

Create `src/main.tsx`:

```tsx
import React from "react";
import ReactDOM from "react-dom/client";
import { ConvexProvider, ConvexReactClient } from "convex/react";
import { RouterProvider, createRouter } from "@tanstack/react-router";
import { routeTree } from "./routeTree.gen";
import "./styles/globals.css";

const convex = new ConvexReactClient(import.meta.env.VITE_CONVEX_URL as string);

const router = createRouter({ routeTree });

declare module "@tanstack/react-router" {
  interface Register {
    router: typeof router;
  }
}

ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <ConvexProvider client={convex}>
      <RouterProvider router={router} />
    </ConvexProvider>
  </React.StrictMode>
);
```

Create `index.html`:

```html
<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <link rel="icon" type="image/svg+xml" href="/favicon.svg" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>London Walking Tours</title>
    <link
      href="https://api.mapbox.com/mapbox-gl-js/v3.0.1/mapbox-gl.css"
      rel="stylesheet"
    />
  </head>
  <body>
    <div id="root"></div>
    <script type="module" src="/src/main.tsx"></script>
  </body>
</html>
```

---

## Step 11: Environment Variables

Create `.env.local`:

```bash
# Convex (auto-generated by `npx convex dev`)
VITE_CONVEX_URL=https://your-deployment.convex.cloud

# Mapbox
VITE_MAPBOX_TOKEN=pk.your_mapbox_token_here
```

Create `.env.example` (for documentation):

```bash
# Convex deployment URL (run `npx convex dev` to get this)
VITE_CONVEX_URL=

# Mapbox public token (get from mapbox.com)
VITE_MAPBOX_TOKEN=
```

Add to `.gitignore`:

```
# Environment
.env.local
.env*.local

# Convex
.convex/

# Dependencies
node_modules/

# Build
dist/

# IDE
.vscode/
.idea/

# OS
.DS_Store
```

---

## Step 12: Verify Setup

Run the development server:

```bash
# Terminal 1: Run Convex
npx convex dev

# Terminal 2: Run Vite
npm run dev
```

Open http://localhost:5173 in your browser.

---

## Step 13: Deploy to Netlify

### Initial Setup

1. Push your code to GitHub
2. Log in to [Netlify](https://netlify.com)
3. Click "Add new site" → "Import an existing project"
4. Connect to your GitHub repository
5. Configure build settings:
   - Build command: `npm run build`
   - Publish directory: `dist`

### Environment Variables

In Netlify dashboard → Site settings → Environment variables, add:

- `VITE_CONVEX_URL` - Your Convex deployment URL
- `VITE_MAPBOX_TOKEN` - Your Mapbox public token

### Deploy Convex for Production

```bash
# Deploy Convex to production
npx convex deploy
```

This will give you a production Convex URL to use in Netlify.

---

## Project Scripts

Update `package.json` scripts:

```json
{
  "scripts": {
    "dev": "vite",
    "build": "tsc && vite build",
    "preview": "vite preview",
    "lint": "eslint . --ext ts,tsx --report-unused-disable-directives --max-warnings 0",
    "convex:dev": "convex dev",
    "convex:deploy": "convex deploy"
  }
}
```

---

## Verification Checklist

Before proceeding to implementation, verify:

- [ ] `npm run dev` starts without errors
- [ ] Convex dashboard shows your project
- [ ] `.env.local` has both `VITE_CONVEX_URL` and `VITE_MAPBOX_TOKEN`
- [ ] shadcn components are installed in `src/components/ui/`
- [ ] TypeScript compilation succeeds
- [ ] Project structure matches the documented layout

---

## Troubleshooting

### Convex Issues

**"CONVEX_URL not defined"**

- Ensure `npx convex dev` has run at least once
- Check `.env.local` exists and has the correct variable name

**Schema errors**

- Run `npx convex dev` to see detailed error messages
- Ensure all validators match the schema definition

### Mapbox Issues

**"Map does not appear"**

- Verify the token in `.env.local` starts with `pk.`
- Check browser console for CORS or auth errors
- Ensure mapbox-gl CSS is loaded in `index.html`

### Build Issues

**TypeScript errors**

- Run `npx tsc --noEmit` to see all errors
- Ensure all imports have correct paths with `@/` alias

---

## Next Steps

With the project set up, proceed to implement components in this order:

1. **Phase 2**: Implement Convex schema and functions (02-CONVEX-SCHEMA.md)
2. **Phase 3**: Build map components (03-COMPONENT-SPECS.md)
3. **Phase 4**: Build video components
4. **Phase 5**: Create tour viewer page
5. **Phase 6**: Create companion mode
6. **Phase 7-8**: Build editor functionality
7. **Phase 9**: Create home page
8. **Phase 10**: Polish and deploy

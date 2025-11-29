# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
pnpm dev          # Start dev server on port 3000
pnpm build        # Build for production
pnpm serve        # Preview production build
pnpm test         # Run tests with Vitest
```

## Architecture

This is a TanStack Start application - a full-stack React framework built on TanStack Router with SSR capabilities, server functions, and API routes.

### Key Technologies

- **TanStack Start/Router**: Full-stack framework with file-based routing
- **Nitro**: Server runtime (via vite plugin)
- **React 19**: UI framework
- **Tailwind CSS v4**: Styling
- **Vitest**: Testing

### Project Structure

- `src/routes/` - File-based routing. Files become routes automatically:
  - `__root.tsx` - Root layout with HTML shell, global styles, and devtools
  - `index.tsx` - Home page (`/`)
  - `demo/` - Demo routes showcasing TanStack Start features
  - Route files use `.` notation for nested paths (e.g., `start.ssr.spa-mode.tsx` → `/demo/start/ssr/spa-mode`)
- `src/components/` - Shared React components
- `src/router.tsx` - Router configuration (uses auto-generated `routeTree.gen`)
- `src/data/` - Static data files

### TanStack Start Patterns

**Route Definition:**

```tsx
export const Route = createFileRoute("/path")({
  component: MyComponent,
  loader: async () => fetchData(), // Server-side data loading
});
```

**Server Functions:**

```tsx
import { createServerFn } from "@tanstack/react-start";

const myServerFn = createServerFn({ method: "POST" })
  .inputValidator((d: string) => d)
  .handler(async ({ data }) => {
    /* runs on server */
  });
```

**API Routes:**

```tsx
export const Route = createFileRoute("/api/endpoint")({
  server: {
    handlers: {
      GET: () => json({ data: "value" }),
    },
  },
});
```

### Path Aliases

`@/*` maps to `./src/*` (configured in tsconfig.json)

## Notes

- Files prefixed with `demo` are example files that can be removed
- Uses `lucide-react` for icons

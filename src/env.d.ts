/// <reference types="vite/client" />

interface ImportMetaEnv {
  // Client-side environment variables
  readonly VITE_APP_NAME: string;
  readonly VITE_CONVEX_URL: string;
  readonly VITE_MAPBOX_TOKEN: string;
}

// eslint-disable-next-line @typescript-eslint/no-unused-vars
interface ImportMeta {
  readonly env: ImportMetaEnv;
}

// Server-side environment variables
declare global {
  namespace NodeJS {
    interface ProcessEnv {
      readonly VITE_CONVEX_URL: string;
      readonly CONVEX_DEPLOYMENT?: string;
      readonly VITE_MAPBOX_TOKEN: string;
      readonly NODE_ENV: "development" | "production" | "test";
    }
  }
}

export {};

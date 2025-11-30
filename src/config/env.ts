import { z } from "zod";

const envSchema = z.object({
  VITE_CONVEX_URL: z.url(),
  CONVEX_DEPLOYMENT: z.string().optional(),
  VITE_MAPBOX_TOKEN: z.string(),
  NODE_ENV: z.enum(["development", "production", "test"]),
});

const clientEnvSchema = z.object({
  VITE_APP_NAME: z.string(),
  VITE_CONVEX_URL: z.url(),
  VITE_MAPBOX_TOKEN: z.string(),
});

// Validate server environment (only on server)
export const serverEnv =
  typeof window === "undefined" ? envSchema.parse(process.env) : null;

// Validate client environment
export const clientEnv = clientEnvSchema.parse(import.meta.env);

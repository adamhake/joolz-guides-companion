/* eslint-disable */
/**
 * Generated `api` utility.
 *
 * THIS CODE IS AUTOMATICALLY GENERATED.
 *
 * To regenerate, run `npx convex dev`.
 * @module
 */

import type * as analysis from "../analysis.js";
import type * as analysisJobs from "../analysisJobs.js";
import type * as lib_claude from "../lib/claude.js";
import type * as lib_geocode from "../lib/geocode.js";
import type * as lib_youtubeTranscript from "../lib/youtubeTranscript.js";
import type * as pathPoints from "../pathPoints.js";
import type * as seed from "../seed.js";
import type * as stops from "../stops.js";
import type * as tours from "../tours.js";
import type * as types from "../types.js";

import type {
  ApiFromModules,
  FilterApi,
  FunctionReference,
} from "convex/server";

declare const fullApi: ApiFromModules<{
  analysis: typeof analysis;
  analysisJobs: typeof analysisJobs;
  "lib/claude": typeof lib_claude;
  "lib/geocode": typeof lib_geocode;
  "lib/youtubeTranscript": typeof lib_youtubeTranscript;
  pathPoints: typeof pathPoints;
  seed: typeof seed;
  stops: typeof stops;
  tours: typeof tours;
  types: typeof types;
}>;

/**
 * A utility for referencing Convex functions in your app's public API.
 *
 * Usage:
 * ```js
 * const myFunctionReference = api.myModule.myFunction;
 * ```
 */
export declare const api: FilterApi<
  typeof fullApi,
  FunctionReference<any, "public">
>;

/**
 * A utility for referencing Convex functions in your app's internal API.
 *
 * Usage:
 * ```js
 * const myFunctionReference = internal.myModule.myFunction;
 * ```
 */
export declare const internal: FilterApi<
  typeof fullApi,
  FunctionReference<any, "internal">
>;

export declare const components: {};

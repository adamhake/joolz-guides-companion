# AI-Powered Transcript Analysis Feature

## Overview

Add a feature to automatically extract tour stops and path points from YouTube video transcripts using AI analysis and geocoding.

## Key Decisions

- **AI Provider**: Claude (Anthropic) via `@anthropic-ai/sdk`
- **Review Flow**: Bulk with exceptions - all suggestions approved by default, user marks exceptions to reject
- **Transcript Fallback**: Show both automatic fetch AND manual paste options upfront

## Data Flow

```
User triggers analysis → Fetch YouTube transcript → AI extracts locations → Geocode to coordinates → User reviews/edits → Commit to database
```

---

## Architecture

### New Convex Table: `analysisJobs`

Stores analysis job state for async processing and review:

```typescript
analysisJobs: defineTable({
  tourId: v.id("tours"),
  status: v.union(
    v.literal("pending"),
    v.literal("fetching_transcript"),
    v.literal("analyzing"),
    v.literal("geocoding"),
    v.literal("ready_for_review"),
    v.literal("committed"),
    v.literal("failed")
  ),
  youtubeVideoId: v.string(),
  transcript: v.optional(v.string()),
  suggestions: v.optional(
    v.array(
      v.object({
        id: v.string(),
        type: v.union(v.literal("stop"), v.literal("pathPoint")),
        placeName: v.string(),
        lat: v.optional(v.number()),
        lng: v.optional(v.number()),
        geocodeConfidence: v.optional(v.number()),
        geocodeStatus: v.union(
          v.literal("pending"),
          v.literal("success"),
          v.literal("ambiguous"),
          v.literal("failed")
        ),
        alternativeLocations: v.optional(
          v.array(
            v.object({ lat: v.number(), lng: v.number(), name: v.string() })
          )
        ),
        timestampSeconds: v.number(),
        transcriptExcerpt: v.optional(v.string()),
        title: v.optional(v.string()),
        description: v.optional(v.string()),
        category: v.optional(stopCategoryValidator),
        historicalPeriod: v.optional(v.string()),
        notablePeople: v.optional(v.array(v.string())),
        reviewStatus: v.union(
          v.literal("pending"),
          v.literal("approved"),
          v.literal("rejected"),
          v.literal("modified")
        ),
      })
    )
  ),
  error: v.optional(v.string()),
  createdAt: v.number(),
  updatedAt: v.number(),
})
  .index("by_tour", ["tourId"])
  .index("by_status", ["status"]);
```

### Convex Functions

**Actions** (external API calls):

- `analysis.startAnalysis` - Orchestrates the full pipeline
- `analysis.fetchTranscript` - Gets YouTube transcript via `youtube-transcript` package
- `analysis.analyzeWithAI` - Calls Claude API to extract locations
- `analysis.geocodeLocation` - Calls Mapbox Geocoding API

**Mutations**:

- `analysisJobs.create` - Create new job
- `analysisJobs.updateStatus` - Update job status
- `analysisJobs.updateSuggestions` - Store AI results
- `analysisJobs.updateSuggestionReview` - User approve/reject/modify
- `analysisJobs.commitApproved` - Create actual path points and stops

**Queries**:

- `analysisJobs.getByTour` - Get latest job for a tour
- `analysisJobs.get` - Get job by ID

### External Services

1. **YouTube Transcript**: `youtube-transcript` npm package (scrapes transcript pages)
2. **AI Analysis**: Claude API via `@anthropic-ai/sdk`
3. **Geocoding**: Mapbox Geocoding API with London bounding box

---

## AI Prompt Strategy

Claude will analyze the transcript to:

- Identify locations mentioned with timestamps
- Distinguish "stops" (detailed POIs) from "path points" (passing mentions)
- Extract metadata: title, description, category, historical period, notable people
- Output structured JSON

---

## Geocoding Strategy

- Use Mapbox with London bounding box constraint
- Process locations in timestamp order
- Use successfully geocoded locations as proximity context for subsequent ones
- Return confidence scores and alternatives for ambiguous results

---

## UI Components

```
src/components/analysis/
├── TranscriptAnalyzer.tsx       # Main container, orchestrates flow
├── TranscriptInput.tsx          # Dual input: auto-fetch button + manual paste textarea
├── AnalysisStatusCard.tsx       # Processing status display
├── SuggestionReviewList.tsx     # Bulk review list (all approved by default)
├── SuggestionCard.tsx           # Individual card with reject/edit actions
├── SuggestionEditDialog.tsx     # Edit dialog for modifications
├── LocationPicker.tsx           # Map-based location adjustment for ambiguous geocodes
├── BulkActionsBar.tsx           # Commit approved, clear rejected buttons
└── index.ts
```

### Review UI Flow

1. **TranscriptInput**: Shows two options side-by-side:
   - "Fetch Automatically" button (tries youtube-transcript)
   - Textarea for manual paste with "Use This Transcript" button

2. **SuggestionReviewList**: All suggestions shown with `reviewStatus: "approved"` by default
   - Each card has a "Reject" button (toggles to approved/rejected)
   - Each card has an "Edit" button for modifications
   - Geocode issues highlighted with yellow/red indicators
   - Bottom bar shows: "X approved, Y rejected" + "Commit to Tour" button

### Integration Point

Add "AI Analysis" tab to edit page (`/src/routes/edit/$tourId.tsx`):

```tsx
<TabsTrigger value="ai">
  <Sparkles className="h-4 w-4 mr-1" />
  AI Analysis
</TabsTrigger>
```

---

## Environment Variables

Add to Convex environment (via `npx convex env set`):

```bash
ANTHROPIC_API_KEY=sk-ant-...
MAPBOX_SECRET_TOKEN=sk.eyJ...
```

---

## Implementation Phases

### Phase 1: Backend Foundation

1. Add `analysisJobs` table to schema
2. Create mutations/queries for job management
3. Implement transcript fetching action
4. Implement Claude analysis action
5. Implement geocoding action
6. Create orchestration action

### Phase 2: Review UI

1. Create `TranscriptAnalyzer` container
2. Create `TranscriptInput` component
3. Create `SuggestionReviewList` and `SuggestionCard`
4. Create `LocationPicker` for ambiguous geocodes
5. Integrate into edit page

### Phase 3: Polish

1. Implement retry logic for API failures
2. Add bulk actions (approve all, reject all)
3. Handle re-analysis workflow
4. Add validation warnings

---

## Files to Create

| Path                                               | Purpose                                   |
| -------------------------------------------------- | ----------------------------------------- |
| `convex/analysisJobs.ts`                           | Mutations and queries for job management  |
| `convex/analysis.ts`                               | Actions for external API orchestration    |
| `convex/lib/claude.ts`                             | Claude API helper for transcript analysis |
| `convex/lib/geocode.ts`                            | Mapbox geocoding with London context      |
| `convex/lib/youtubeTranscript.ts`                  | YouTube transcript fetching               |
| `src/components/analysis/TranscriptAnalyzer.tsx`   | Main container component                  |
| `src/components/analysis/TranscriptInput.tsx`      | Dual input (auto-fetch + manual paste)    |
| `src/components/analysis/AnalysisStatusCard.tsx`   | Processing status display                 |
| `src/components/analysis/SuggestionReviewList.tsx` | Bulk review list                          |
| `src/components/analysis/SuggestionCard.tsx`       | Individual suggestion card                |
| `src/components/analysis/SuggestionEditDialog.tsx` | Edit dialog                               |
| `src/components/analysis/LocationPicker.tsx`       | Map-based location picker                 |
| `src/components/analysis/BulkActionsBar.tsx`       | Commit/clear actions                      |
| `src/components/analysis/index.ts`                 | Barrel exports                            |

## Files to Modify

| Path                          | Changes                                                       |
| ----------------------------- | ------------------------------------------------------------- |
| `convex/schema.ts`            | Add `analysisJobs` table                                      |
| `convex/types.ts`             | Add new types                                                 |
| `src/routes/edit/$tourId.tsx` | Add AI Analysis tab                                           |
| `package.json`                | Add `youtube-transcript` and `@anthropic-ai/sdk` dependencies |

---

## Risks & Mitigations

| Risk                               | Mitigation                                         |
| ---------------------------------- | -------------------------------------------------- |
| YouTube blocks transcript scraping | Manual paste fallback available upfront            |
| AI hallucinates locations          | Geocoding validation + user review before commit   |
| Wrong geocode results              | Confidence scores + alternatives UI for selection  |
| API costs                          | Use claude-sonnet; batch transcript in single call |

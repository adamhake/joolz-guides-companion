import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
} from "@dnd-kit/core";
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { useMutation } from "convex/react";
import { api } from "../../../convex/_generated/api";
import type { Doc, Id } from "../../../convex/_generated/dataModel";
import { PathPointItem } from "./PathPointItem";

interface PathPointListProps {
  tourId: Id<"tours">;
  pathPoints: Doc<"pathPoints">[];
  stops: Doc<"stops">[];
  onEditStop?: (stopId: string) => void;
}

export function PathPointList({
  tourId,
  pathPoints,
  stops,
  onEditStop,
}: PathPointListProps) {
  const reorderPoints = useMutation(api.pathPoints.reorder);
  const deletePoint = useMutation(api.pathPoints.remove);

  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  // Create a map of stopId to stop for quick lookup
  const stopMap = new Map(stops.map((s) => [s._id, s]));

  // Get stop for a path point
  const getStopForPoint = (pathPoint: Doc<"pathPoints">) => {
    if (!pathPoint.stopId) return null;
    return stopMap.get(pathPoint.stopId) || null;
  };

  const handleDragEnd = async (event: DragEndEvent) => {
    const { active, over } = event;

    if (over && active.id !== over.id) {
      const oldIndex = pathPoints.findIndex((p) => p._id === active.id);
      const newIndex = pathPoints.findIndex((p) => p._id === over.id);

      if (oldIndex !== -1 && newIndex !== -1) {
        const reordered = arrayMove(pathPoints, oldIndex, newIndex);
        const orderedIds = reordered.map((p) => p._id);

        try {
          await reorderPoints({ tourId, orderedIds });
        } catch (err) {
          console.error("Failed to reorder:", err);
        }
      }
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await deletePoint({ id: id as Id<"pathPoints"> });
    } catch (err) {
      console.error("Failed to delete:", err);
    }
  };

  if (pathPoints.length === 0) {
    return (
      <div className="text-center py-8 text-muted-foreground">
        <p className="text-sm">No path points yet</p>
        <p className="text-xs mt-1">Click on the map to add points</p>
      </div>
    );
  }

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCenter}
      onDragEnd={(e) => void handleDragEnd(e)}
    >
      <SortableContext
        items={pathPoints.map((p) => p._id)}
        strategy={verticalListSortingStrategy}
      >
        <div className="space-y-2">
          {pathPoints.map((point) => (
            <PathPointItem
              key={point._id}
              pathPoint={point}
              stop={getStopForPoint(point)}
              onDelete={(id) => void handleDelete(id)}
              onEditStop={onEditStop}
            />
          ))}
        </div>
      </SortableContext>
    </DndContext>
  );
}

import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { Button } from "@/components/ui/button";
import { GripVertical, Trash2, MapPin, Landmark } from "lucide-react";
import { cn } from "@/lib/utils";
import type { Doc } from "../../../convex/_generated/dataModel";

interface PathPointItemProps {
  pathPoint: Doc<"pathPoints">;
  stop?: Doc<"stops"> | null;
  onDelete: (id: string) => void;
  onEditStop?: (stopId: string) => void;
}

function formatTimestamp(seconds: number): string {
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${mins}:${secs.toString().padStart(2, "0")}`;
}

export function PathPointItem({
  pathPoint,
  stop,
  onDelete,
  onEditStop,
}: PathPointItemProps) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: pathPoint._id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  const hasStop = !!stop;

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={cn(
        "flex items-center gap-2 p-2 rounded-lg border bg-background",
        isDragging && "opacity-50 shadow-lg",
        hasStop && "border-amber-300 bg-amber-50"
      )}
    >
      {/* Drag handle */}
      <button
        {...attributes}
        {...listeners}
        className="cursor-grab touch-none p-1 hover:bg-muted rounded"
      >
        <GripVertical className="h-4 w-4 text-muted-foreground" />
      </button>

      {/* Icon */}
      <div
        className={cn(
          "w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0",
          hasStop ? "bg-amber-100" : "bg-blue-100"
        )}
      >
        {hasStop ? (
          <Landmark className="h-4 w-4 text-amber-600" />
        ) : (
          <MapPin className="h-4 w-4 text-blue-600" />
        )}
      </div>

      {/* Content */}
      <div className="flex-1 min-w-0">
        {hasStop ? (
          <button
            onClick={() => onEditStop?.(stop._id)}
            className="text-left w-full hover:underline"
          >
            <p className="font-medium text-sm truncate">{stop.title}</p>
            <p className="text-xs text-muted-foreground">
              {formatTimestamp(pathPoint.timestamp)} • {stop.category}
            </p>
          </button>
        ) : (
          <div>
            <p className="text-sm text-muted-foreground">Path point</p>
            <p className="text-xs text-muted-foreground">
              {formatTimestamp(pathPoint.timestamp)} •{" "}
              {pathPoint.lat.toFixed(4)}, {pathPoint.lng.toFixed(4)}
            </p>
          </div>
        )}
      </div>

      {/* Delete button */}
      <Button
        variant="ghost"
        size="icon"
        className="h-8 w-8 text-muted-foreground hover:text-destructive"
        onClick={() => onDelete(pathPoint._id)}
      >
        <Trash2 className="h-4 w-4" />
      </Button>
    </div>
  );
}

import { Marker, type MarkerDragEvent } from "react-map-gl/mapbox";
import { cn } from "@/lib/utils";
import { getStopCategoryConfig } from "@/lib/stop-categories";
import { MARKER_SIZES } from "@/lib/map-config";
import type { StopCategory } from "../../../convex/types";

interface DraggableStopMarkerProps {
  lat: number;
  lng: number;
  category: StopCategory;
  title: string;
  index?: number;
  isSelected?: boolean;
  onClick?: () => void;
  onDragEnd?: (lat: number, lng: number) => void;
}

export function DraggableStopMarker({
  lat,
  lng,
  category,
  title,
  index,
  isSelected = false,
  onClick,
  onDragEnd,
}: DraggableStopMarkerProps) {
  const config = getStopCategoryConfig(category);
  const Icon = config.icon;
  const size = isSelected ? MARKER_SIZES.selected : MARKER_SIZES.default;

  const handleDragEnd = (e: MarkerDragEvent) => {
    onDragEnd?.(e.lngLat.lat, e.lngLat.lng);
  };

  return (
    <Marker
      latitude={lat}
      longitude={lng}
      anchor="center"
      draggable
      onDragEnd={handleDragEnd}
      onClick={(e) => {
        e.originalEvent.stopPropagation();
        onClick?.();
      }}
    >
      <div
        className={cn(
          "relative flex items-center justify-center",
          "rounded-full border-2 border-white",
          "shadow-lg cursor-move",
          "transition-all duration-200",
          "hover:scale-110 hover:shadow-xl",
          isSelected && "ring-2 ring-blue-500 ring-offset-2 z-20"
        )}
        style={{
          width: size,
          height: size,
          backgroundColor: config.color,
        }}
        title={`${title} - Drag to move`}
      >
        <Icon
          className="text-white"
          style={{
            width: MARKER_SIZES.icon,
            height: MARKER_SIZES.icon,
          }}
        />

        {/* Stop index number badge */}
        {index !== undefined && (
          <span
            className="absolute -top-1 -right-1 flex h-4 w-4 items-center justify-center rounded-full bg-white text-[10px] font-bold shadow border border-gray-200"
            style={{ color: config.color }}
          >
            {index}
          </span>
        )}
      </div>
    </Marker>
  );
}

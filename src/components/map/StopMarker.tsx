import { Marker } from "react-map-gl/mapbox";
import { cn } from "@/lib/utils";
import { getStopCategoryConfig } from "@/lib/stop-categories";
import { MARKER_SIZES } from "@/lib/map-config";
import type { StopCategory } from "../../../convex/types";

interface StopMarkerProps {
  lat: number;
  lng: number;
  category: StopCategory;
  title: string;
  index?: number;
  isSelected?: boolean;
  isActive?: boolean;
  onClick?: () => void;
}

export function StopMarker({
  lat,
  lng,
  category,
  title,
  index,
  isSelected = false,
  isActive = false,
  onClick,
}: StopMarkerProps) {
  const config = getStopCategoryConfig(category);
  const Icon = config.icon;
  const size = isSelected ? MARKER_SIZES.selected : MARKER_SIZES.default;

  return (
    <Marker
      latitude={lat}
      longitude={lng}
      anchor="center"
      onClick={(e) => {
        e.originalEvent.stopPropagation();
        onClick?.();
      }}
    >
      <div
        className={cn(
          "relative flex items-center justify-center",
          "rounded-full border-2 border-white",
          "shadow-lg cursor-pointer",
          "transition-all duration-200",
          "hover:scale-110 hover:shadow-xl",
          isSelected && "ring-2 ring-blue-500 ring-offset-2 z-20",
          isActive && "z-10"
        )}
        style={{
          width: size,
          height: size,
          backgroundColor: config.color,
        }}
        title={title}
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

        {/* Active pulse animation */}
        {isActive && (
          <span
            className="absolute inset-0 rounded-full animate-ping"
            style={{
              backgroundColor: config.color,
              opacity: 0.4,
            }}
          />
        )}
      </div>
    </Marker>
  );
}

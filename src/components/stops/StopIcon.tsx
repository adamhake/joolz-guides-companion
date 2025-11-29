import { cn } from "@/lib/utils";
import { getStopCategoryConfig } from "@/lib/stop-categories";
import type { StopCategory } from "../../../convex/types";

interface StopIconProps {
  category: StopCategory;
  size?: "sm" | "md" | "lg";
  showBackground?: boolean;
  className?: string;
}

const sizeClasses = {
  sm: "w-4 h-4",
  md: "w-5 h-5",
  lg: "w-6 h-6",
};

const backgroundSizeClasses = {
  sm: "w-6 h-6",
  md: "w-8 h-8",
  lg: "w-10 h-10",
};

export function StopIcon({
  category,
  size = "md",
  showBackground = false,
  className,
}: StopIconProps) {
  const config = getStopCategoryConfig(category);
  const Icon = config.icon;

  if (showBackground) {
    return (
      <div
        className={cn(
          "flex items-center justify-center rounded-full",
          backgroundSizeClasses[size],
          className
        )}
        style={{ backgroundColor: config.color }}
      >
        <Icon className={cn(sizeClasses[size], "text-white")} />
      </div>
    );
  }

  return (
    <Icon
      className={cn(sizeClasses[size], className)}
      style={{ color: config.color }}
    />
  );
}

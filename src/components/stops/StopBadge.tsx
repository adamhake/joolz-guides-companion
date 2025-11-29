import { cn } from "@/lib/utils";
import { getStopCategoryConfig } from "@/lib/stop-categories";
import type { StopCategory } from "../../../convex/types";

interface StopBadgeProps {
  category: StopCategory;
  showIcon?: boolean;
  className?: string;
}

export function StopBadge({
  category,
  showIcon = true,
  className,
}: StopBadgeProps) {
  const config = getStopCategoryConfig(category);
  const Icon = config.icon;

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium",
        "border",
        className
      )}
      style={{
        borderColor: config.color,
        color: config.color,
        backgroundColor: `${config.color}10`,
      }}
    >
      {showIcon && <Icon className="w-3 h-3" />}
      {config.label}
    </span>
  );
}

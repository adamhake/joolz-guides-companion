import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
} from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { getStopCategoryConfig } from "@/lib/stop-categories";
import { Play, Clock, Users, Calendar } from "lucide-react";
import type { StopCategory } from "../../../convex/types";

interface Stop {
  _id: string;
  title: string;
  description?: string;
  category: StopCategory;
  historicalPeriod?: string;
  notablePeople?: string[];
  imageUrl?: string;
  timestamp: number;
  lat: number;
  lng: number;
}

interface StopDrawerProps {
  stop: Stop | null;
  isOpen: boolean;
  onClose: () => void;
  onSeekToStop: (timestamp: number) => void;
}

function formatTimestamp(seconds: number): string {
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${mins}:${secs.toString().padStart(2, "0")}`;
}

export function StopDrawer({
  stop,
  isOpen,
  onClose,
  onSeekToStop,
}: StopDrawerProps) {
  if (!stop) return null;

  const config = getStopCategoryConfig(stop.category);
  const Icon = config.icon;

  return (
    <Sheet open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <SheetContent side="bottom" className="max-h-[70vh] overflow-y-auto">
        <SheetHeader className="text-left">
          <div className="flex items-start gap-3">
            <div
              className="w-10 h-10 rounded-full flex items-center justify-center shrink-0"
              style={{ backgroundColor: config.color }}
            >
              <Icon className="w-5 h-5 text-white" />
            </div>
            <div className="flex-1 min-w-0">
              <SheetTitle className="text-xl">{stop.title}</SheetTitle>
              <SheetDescription className="flex items-center gap-2 mt-1">
                <Badge
                  variant="secondary"
                  className="text-xs"
                  style={{
                    backgroundColor: `${config.color}20`,
                    color: config.color,
                  }}
                >
                  {config.label}
                </Badge>
                <span className="text-xs text-muted-foreground flex items-center gap-1">
                  <Clock className="w-3 h-3" />
                  {formatTimestamp(stop.timestamp)}
                </span>
              </SheetDescription>
            </div>
          </div>
        </SheetHeader>

        <div className="mt-4 space-y-4">
          {/* Image */}
          {stop.imageUrl && (
            <div className="aspect-video rounded-lg overflow-hidden bg-muted">
              <img
                src={stop.imageUrl}
                alt={stop.title}
                className="w-full h-full object-cover"
              />
            </div>
          )}

          {/* Description */}
          {stop.description && (
            <p className="text-sm text-muted-foreground leading-relaxed">
              {stop.description}
            </p>
          )}

          {/* Historical Period */}
          {stop.historicalPeriod && (
            <div className="flex items-center gap-2 text-sm">
              <Calendar className="w-4 h-4 text-muted-foreground" />
              <span className="font-medium">Period:</span>
              <span className="text-muted-foreground">
                {stop.historicalPeriod}
              </span>
            </div>
          )}

          {/* Notable People */}
          {stop.notablePeople && stop.notablePeople.length > 0 && (
            <div className="space-y-2">
              <div className="flex items-center gap-2 text-sm">
                <Users className="w-4 h-4 text-muted-foreground" />
                <span className="font-medium">Notable People</span>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {stop.notablePeople.map((person) => (
                  <Badge key={person} variant="outline" className="text-xs">
                    {person}
                  </Badge>
                ))}
              </div>
            </div>
          )}

          {/* Seek Button */}
          <Button
            onClick={() => onSeekToStop(stop.timestamp)}
            className="w-full mt-4"
            size="lg"
          >
            <Play className="w-4 h-4 mr-2" />
            Seek to this stop in video
          </Button>
        </div>
      </SheetContent>
    </Sheet>
  );
}

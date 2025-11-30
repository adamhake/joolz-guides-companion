import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { MapPin, Landmark } from "lucide-react";

interface AddPointDialogProps {
  isOpen: boolean;
  onClose: () => void;
  coordinates: { lat: number; lng: number } | null;
  currentTimestamp: number;
  onAddPathPoint: () => void;
  onAddStop: () => void;
}

function formatTimestamp(seconds: number): string {
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${mins}:${secs.toString().padStart(2, "0")}`;
}

export function AddPointDialog({
  isOpen,
  onClose,
  coordinates,
  currentTimestamp,
  onAddPathPoint,
  onAddStop,
}: AddPointDialogProps) {
  if (!coordinates) return null;

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Add to map</DialogTitle>
          <DialogDescription className="space-y-1 pt-2">
            <span className="block">
              <strong>Location:</strong> {coordinates.lat.toFixed(5)},{" "}
              {coordinates.lng.toFixed(5)}
            </span>
            <span className="block">
              <strong>Timestamp:</strong> {formatTimestamp(currentTimestamp)}
            </span>
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-3 pt-2">
          <button
            onClick={() => {
              onAddPathPoint();
              onClose();
            }}
            className="w-full p-4 rounded-lg border-2 border-muted hover:border-primary hover:bg-accent transition-colors text-left group"
          >
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center flex-shrink-0 group-hover:bg-blue-200">
                <MapPin className="w-5 h-5 text-blue-600" />
              </div>
              <div>
                <h3 className="font-semibold">Path Point</h3>
                <p className="text-sm text-muted-foreground">
                  Just a waypoint to trace the walking route
                </p>
              </div>
            </div>
          </button>

          <button
            onClick={() => {
              onAddStop();
            }}
            className="w-full p-4 rounded-lg border-2 border-muted hover:border-primary hover:bg-accent transition-colors text-left group"
          >
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-full bg-amber-100 flex items-center justify-center flex-shrink-0 group-hover:bg-amber-200">
                <Landmark className="w-5 h-5 text-amber-600" />
              </div>
              <div>
                <h3 className="font-semibold">Tour Stop</h3>
                <p className="text-sm text-muted-foreground">
                  A point of interest with details (pub, landmark, etc.)
                </p>
              </div>
            </div>
          </button>
        </div>

        <div className="pt-2">
          <Button variant="outline" className="w-full" onClick={onClose}>
            Cancel
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}

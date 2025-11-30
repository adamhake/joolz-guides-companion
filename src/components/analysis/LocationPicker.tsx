import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import { MapPin, Check } from "lucide-react";
import type { AlternativeLocation } from "../../../convex/types";

interface LocationPickerProps {
  placeName: string;
  alternatives?: AlternativeLocation[];
  currentLat?: number;
  currentLng?: number;
  onSelect: (lat: number, lng: number, name?: string) => void;
  onClose: () => void;
}

export function LocationPicker({
  placeName,
  alternatives,
  currentLat,
  currentLng,
  onSelect,
  onClose,
}: LocationPickerProps) {
  const [selectedIndex, setSelectedIndex] = useState<number>(-1);

  const allOptions = [
    // Current location if available
    ...(currentLat && currentLng
      ? [{ lat: currentLat, lng: currentLng, name: `${placeName} (current)` }]
      : []),
    // Alternatives
    ...(alternatives ?? []),
  ];

  const handleConfirm = () => {
    if (selectedIndex >= 0 && selectedIndex < allOptions.length) {
      const selected = allOptions[selectedIndex];
      onSelect(selected.lat, selected.lng, selected.name);
    }
  };

  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <MapPin className="h-5 w-5" />
            Choose Location
          </DialogTitle>
          <DialogDescription>
            Multiple locations found for "{placeName}". Please select the
            correct one.
          </DialogDescription>
        </DialogHeader>

        <div className="py-4">
          {allOptions.length > 0 ? (
            <RadioGroup
              value={selectedIndex.toString()}
              onValueChange={(v: string) => setSelectedIndex(parseInt(v, 10))}
              className="space-y-3"
            >
              {allOptions.map((option, index) => (
                <div
                  key={index}
                  className="flex items-start space-x-3 p-3 rounded-lg border hover:bg-accent/50 transition-colors"
                >
                  <RadioGroupItem
                    value={index.toString()}
                    id={`location-${index}`}
                    className="mt-0.5"
                  />
                  <Label
                    htmlFor={`location-${index}`}
                    className="flex-1 cursor-pointer"
                  >
                    <div className="font-medium">{option.name}</div>
                    <div className="text-xs text-muted-foreground mt-1">
                      {option.lat.toFixed(5)}, {option.lng.toFixed(5)}
                    </div>
                  </Label>
                </div>
              ))}
            </RadioGroup>
          ) : (
            <p className="text-sm text-muted-foreground text-center py-4">
              No alternative locations available. You may need to manually edit
              this location after committing.
            </p>
          )}
        </div>

        <div className="flex justify-end gap-2">
          <Button variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button
            onClick={handleConfirm}
            disabled={selectedIndex < 0 || allOptions.length === 0}
          >
            <Check className="h-4 w-4 mr-2" />
            Confirm
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}

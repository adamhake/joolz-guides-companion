import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import { MapPin, Check } from "lucide-react";
import { useState } from "react";
import type { GeocodeResult } from "@/hooks/useGeocode";

interface GeocodeResultPickerProps {
  isOpen: boolean;
  onClose: () => void;
  searchTerm: string;
  primary: GeocodeResult;
  alternatives: GeocodeResult[];
  onSelect: (lat: number, lng: number) => void;
}

export function GeocodeResultPicker({
  isOpen,
  onClose,
  searchTerm,
  primary,
  alternatives,
  onSelect,
}: GeocodeResultPickerProps) {
  const allResults = [primary, ...alternatives];
  const [selectedIndex, setSelectedIndex] = useState<string>("0");

  const handleConfirm = () => {
    const index = parseInt(selectedIndex, 10);
    const result = allResults[index];
    if (result) {
      onSelect(result.lat, result.lng);
    }
    onClose();
  };

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Select Location</DialogTitle>
          <DialogDescription>
            Found {allResults.length} location
            {allResults.length !== 1 ? "s" : ""} for "{searchTerm}"
          </DialogDescription>
        </DialogHeader>

        <RadioGroup
          value={selectedIndex}
          onValueChange={setSelectedIndex}
          className="space-y-3 mt-4"
        >
          {allResults.map((result, index) => (
            <div
              key={index}
              className="flex items-start space-x-3 border rounded-lg p-3 cursor-pointer hover:bg-accent/50"
              onClick={() => setSelectedIndex(index.toString())}
            >
              <RadioGroupItem value={index.toString()} id={`result-${index}`} />
              <Label
                htmlFor={`result-${index}`}
                className="flex-1 cursor-pointer"
              >
                <div className="flex items-start gap-2">
                  <MapPin className="h-4 w-4 mt-0.5 shrink-0 text-muted-foreground" />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium leading-tight">
                      {result.placeName}
                    </p>
                    <p className="text-xs text-muted-foreground mt-1">
                      {result.lat.toFixed(6)}, {result.lng.toFixed(6)}
                    </p>
                    {index === 0 && (
                      <span className="inline-flex items-center text-xs text-green-600 mt-1">
                        <Check className="h-3 w-3 mr-0.5" />
                        Best match
                      </span>
                    )}
                  </div>
                </div>
              </Label>
            </div>
          ))}
        </RadioGroup>

        <div className="flex gap-2 mt-4">
          <Button variant="outline" onClick={onClose} className="flex-1">
            Cancel
          </Button>
          <Button onClick={handleConfirm} className="flex-1">
            Use Selected Location
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}

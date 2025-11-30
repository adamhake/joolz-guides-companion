import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { allStopCategories, stopCategoryConfig } from "@/lib/stop-categories";
import type { StopCategory } from "../../../convex/types";
import { useState } from "react";
import { MapPin, Search } from "lucide-react";

export interface StopFormData {
  title: string;
  category: StopCategory;
  description?: string;
  historicalPeriod?: string;
  notablePeople?: string[];
  imageUrl?: string;
  lat?: number;
  lng?: number;
}

interface StopFormProps {
  initialData?: Partial<StopFormData>;
  onSubmit: (data: StopFormData) => void;
  onCancel: () => void;
  isLoading?: boolean;
  submitLabel?: string;
  showCoordinates?: boolean;
  onGeocode?: (placeName: string) => void;
  isGeocoding?: boolean;
  // Controlled coordinates - when set, these override internal state
  controlledLat?: number;
  controlledLng?: number;
  onCoordinatesChange?: (
    lat: number | undefined,
    lng: number | undefined
  ) => void;
}

export function StopForm({
  initialData,
  onSubmit,
  onCancel,
  isLoading = false,
  submitLabel = "Add Stop",
  showCoordinates = false,
  onGeocode,
  isGeocoding = false,
  controlledLat,
  controlledLng,
  onCoordinatesChange,
}: StopFormProps) {
  const [title, setTitle] = useState(initialData?.title ?? "");
  const [category, setCategory] = useState<StopCategory>(
    initialData?.category ?? "landmark"
  );
  const [description, setDescription] = useState(
    initialData?.description ?? ""
  );
  const [historicalPeriod, setHistoricalPeriod] = useState(
    initialData?.historicalPeriod ?? ""
  );
  const [notablePeople, setNotablePeople] = useState(
    initialData?.notablePeople?.join(", ") ?? ""
  );
  const [imageUrl, setImageUrl] = useState(initialData?.imageUrl ?? "");

  // Internal state for coordinates - used when not controlled
  const [internalLat, setInternalLat] = useState<number | undefined>(
    initialData?.lat
  );
  const [internalLng, setInternalLng] = useState<number | undefined>(
    initialData?.lng
  );

  // Use controlled values if provided, otherwise use internal state
  const lat = controlledLat !== undefined ? controlledLat : internalLat;
  const lng = controlledLng !== undefined ? controlledLng : internalLng;

  // Handle coordinate changes
  const handleLatChange = (newLat: number | undefined) => {
    if (onCoordinatesChange) {
      onCoordinatesChange(newLat, lng);
    } else {
      setInternalLat(newLat);
    }
  };

  const handleLngChange = (newLng: number | undefined) => {
    if (onCoordinatesChange) {
      onCoordinatesChange(lat, newLng);
    } else {
      setInternalLng(newLng);
    }
  };

  const [errors, setErrors] = useState<{ title?: string }>({});

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    // Validate
    const newErrors: { title?: string } = {};
    if (!title.trim()) {
      newErrors.title = "Title is required";
    }

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    // Parse notable people from comma-separated string
    const parsedNotablePeople = notablePeople
      .split(",")
      .map((p) => p.trim())
      .filter((p) => p.length > 0);

    onSubmit({
      title: title.trim(),
      category,
      description: description.trim() || undefined,
      historicalPeriod: historicalPeriod.trim() || undefined,
      notablePeople:
        parsedNotablePeople.length > 0 ? parsedNotablePeople : undefined,
      imageUrl: imageUrl.trim() || undefined,
      lat,
      lng,
    });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="space-y-2">
        <Label htmlFor="title">Title *</Label>
        <Input
          id="title"
          placeholder="e.g., The Museum Tavern"
          value={title}
          onChange={(e) => {
            setTitle(e.target.value);
            if (errors.title) setErrors({});
          }}
        />
        {errors.title && (
          <p className="text-sm text-destructive">{errors.title}</p>
        )}
      </div>

      <div className="space-y-2">
        <Label htmlFor="category">Category *</Label>
        <Select
          value={category}
          onValueChange={(value) => setCategory(value as StopCategory)}
        >
          <SelectTrigger id="category">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {allStopCategories.map((cat) => (
              <SelectItem key={cat} value={cat}>
                <span className="flex items-center gap-2">
                  <span>{stopCategoryConfig[cat].emoji}</span>
                  <span>{stopCategoryConfig[cat].label}</span>
                </span>
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="space-y-2">
        <Label htmlFor="description">Description</Label>
        <Textarea
          id="description"
          placeholder="Brief description of this location..."
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          rows={3}
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="historicalPeriod">Historical Period</Label>
        <Input
          id="historicalPeriod"
          placeholder="e.g., Victorian, Georgian, Medieval"
          value={historicalPeriod}
          onChange={(e) => setHistoricalPeriod(e.target.value)}
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="notablePeople">Notable People</Label>
        <Input
          id="notablePeople"
          placeholder="Comma-separated, e.g., Charles Dickens, Samuel Johnson"
          value={notablePeople}
          onChange={(e) => setNotablePeople(e.target.value)}
        />
        <p className="text-xs text-muted-foreground">
          Separate multiple names with commas
        </p>
      </div>

      <div className="space-y-2">
        <Label htmlFor="imageUrl">Image URL</Label>
        <Input
          id="imageUrl"
          placeholder="https://..."
          value={imageUrl}
          onChange={(e) => setImageUrl(e.target.value)}
        />
      </div>

      {/* Coordinate editing section */}
      {showCoordinates && (
        <div className="space-y-3 border-t pt-4 mt-4">
          <div className="flex items-center justify-between">
            <Label className="text-sm font-medium flex items-center gap-2">
              <MapPin className="h-4 w-4" />
              Location Coordinates
            </Label>
            {onGeocode && title.trim() && (
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => onGeocode(title.trim())}
                disabled={isGeocoding}
              >
                <Search className="h-3 w-3 mr-1" />
                {isGeocoding ? "Searching..." : "Find from title"}
              </Button>
            )}
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1">
              <Label htmlFor="lat" className="text-xs text-muted-foreground">
                Latitude
              </Label>
              <Input
                id="lat"
                type="number"
                step="0.000001"
                value={lat ?? ""}
                onChange={(e) =>
                  handleLatChange(
                    e.target.value ? parseFloat(e.target.value) : undefined
                  )
                }
                placeholder="51.5074"
              />
            </div>
            <div className="space-y-1">
              <Label htmlFor="lng" className="text-xs text-muted-foreground">
                Longitude
              </Label>
              <Input
                id="lng"
                type="number"
                step="0.000001"
                value={lng ?? ""}
                onChange={(e) =>
                  handleLngChange(
                    e.target.value ? parseFloat(e.target.value) : undefined
                  )
                }
                placeholder="-0.1278"
              />
            </div>
          </div>
          <p className="text-xs text-muted-foreground">
            Drag the marker on the map or enter coordinates manually
          </p>
        </div>
      )}

      <div className="flex gap-2 pt-2">
        <Button
          type="button"
          variant="outline"
          onClick={onCancel}
          className="flex-1"
        >
          Cancel
        </Button>
        <Button type="submit" disabled={isLoading} className="flex-1">
          {isLoading ? "Saving..." : submitLabel}
        </Button>
      </div>
    </form>
  );
}

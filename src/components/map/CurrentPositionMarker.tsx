import { Marker } from "react-map-gl/mapbox";
import { CURRENT_POSITION_STYLE } from "@/lib/map-config";

interface CurrentPositionMarkerProps {
  lat: number;
  lng: number;
}

export function CurrentPositionMarker({
  lat,
  lng,
}: CurrentPositionMarkerProps) {
  return (
    <Marker latitude={lat} longitude={lng} anchor="center">
      <div className="relative">
        {/* Pulsing outer ring */}
        <div
          className="absolute rounded-full animate-marker-pulse"
          style={{
            width: CURRENT_POSITION_STYLE.outerSize,
            height: CURRENT_POSITION_STYLE.outerSize,
            backgroundColor: CURRENT_POSITION_STYLE.color,
            top: "50%",
            left: "50%",
            transform: "translate(-50%, -50%)",
          }}
        />

        {/* Inner dot */}
        <div
          className="relative rounded-full border-2 border-white shadow-lg"
          style={{
            width: CURRENT_POSITION_STYLE.innerSize,
            height: CURRENT_POSITION_STYLE.innerSize,
            backgroundColor: CURRENT_POSITION_STYLE.color,
          }}
        />
      </div>
    </Marker>
  );
}

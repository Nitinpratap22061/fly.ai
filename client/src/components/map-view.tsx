import { MapContainer, TileLayer, Marker, Popup, Polyline } from "react-leaflet";
import { Icon } from "leaflet";
import { type Drone, type Site, type Mission } from "@shared/schema";
import { useLocation } from "wouter";

// Fix Leaflet default icon issue
import iconUrl from "leaflet/dist/images/marker-icon.png";
import iconRetinaUrl from "leaflet/dist/images/marker-icon-2x.png";
import shadowUrl from "leaflet/dist/images/marker-shadow.png";

const defaultIcon = new Icon({
  iconUrl: iconUrl,
  iconRetinaUrl: iconRetinaUrl,
  shadowUrl: shadowUrl,
  iconSize: [25, 41],
  iconAnchor: [12, 41],
});

interface MapViewProps {
  center?: [number, number];
  zoom?: number;
  drones?: Drone[];
  sites?: Site[];
  activeMission?: Mission;
  interactive?: boolean;
}

export function MapView({ 
  center = [51.505, -0.09], 
  zoom = 13, 
  drones = [], 
  sites = [],
  activeMission,
  interactive = true
}: MapViewProps) {
  const [_, setLocation] = useLocation();

  // Convert mission waypoints for Polyline
  const missionPath = activeMission?.waypoints 
    ? (activeMission.waypoints as any[]).map(wp => [wp.lat, wp.lng] as [number, number])
    : [];

  return (
    <div className="h-full w-full rounded-2xl overflow-hidden border border-border/50 shadow-inner relative isolate z-0">
      <MapContainer 
        center={center} 
        zoom={zoom} 
        className="h-full w-full bg-slate-900"
        dragging={interactive}
        zoomControl={interactive}
        scrollWheelZoom={interactive}
      >
        {/* Dark Mode Map Tiles */}
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>'
          url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
        />

        {/* Sites Markers */}
        {sites.map(site => (
          <Marker 
            key={site.id} 
            position={[site.centerLat, site.centerLng]}
            icon={defaultIcon}
            eventHandlers={{
              click: () => interactive && setLocation(`/sites/${site.id}`)
            }}
          >
            <Popup className="text-black font-sans">
              <strong>{site.name}</strong><br/>
              {site.location}
            </Popup>
          </Marker>
        ))}

        {/* Drones Markers */}
        {drones.map(drone => (
          drone.currentLat && drone.currentLng && (
            <Marker 
              key={drone.id} 
              position={[drone.currentLat, drone.currentLng]}
              icon={defaultIcon} // In a real app, use a custom drone icon
            >
               <Popup className="text-black font-sans">
                <strong>{drone.model}</strong><br/>
                SN: {drone.serialNumber}<br/>
                Battery: {drone.batteryLevel}%
              </Popup>
            </Marker>
          )
        ))}

        {/* Mission Path */}
        {missionPath.length > 0 && (
          <>
            <Polyline 
              positions={missionPath} 
              pathOptions={{ color: 'var(--primary)', weight: 3, opacity: 0.7, dashArray: '10, 10' }} 
            />
            {/* Show start and end points */}
            <Marker position={missionPath[0]} icon={defaultIcon} />
            <Marker position={missionPath[missionPath.length - 1]} icon={defaultIcon} />
          </>
        )}
      </MapContainer>
    </div>
  );
}

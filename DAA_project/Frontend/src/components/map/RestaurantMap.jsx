import React, { useEffect, useMemo } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import env from '../../config/env';
import MapRestaurantPanel from './MapRestaurantPanel';

import markerIcon2x from 'leaflet/dist/images/marker-icon-2x.png';
import markerIcon from 'leaflet/dist/images/marker-icon.png';
import markerShadow from 'leaflet/dist/images/marker-shadow.png';

delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconUrl: markerIcon,
  iconRetinaUrl: markerIcon2x,
  shadowUrl: markerShadow,
});

const safeIcon = new L.Icon({
  iconUrl: markerIcon,
  iconRetinaUrl: markerIcon2x,
  shadowUrl: markerShadow,
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  className: 'daa-marker-safe',
});

const cautionIcon = new L.DivIcon({
  className: 'daa-marker-caution',
  html: '<div style="background:#FF8C00;width:14px;height:14px;border-radius:50%;border:2px solid white;box-shadow:0 2px 6px rgba(0,0,0,.3)"></div>',
  iconSize: [14, 14],
  iconAnchor: [7, 7],
});

function FlyToSelected({ restaurant }) {
  const map = useMap();
  useEffect(() => {
    if (restaurant?.lat != null && restaurant?.lng != null) {
      map.flyTo([restaurant.lat, restaurant.lng], 15, { duration: 0.6 });
    }
  }, [restaurant?.id, restaurant?.lat, restaurant?.lng, map]);
  return null;
}

const RestaurantMap = ({
  restaurants,
  selectedRestaurant,
  onSelectRestaurant,
  onViewRestaurant,
  className = '',
  height = '100%',
}) => {
  const center = useMemo(() => {
    if (selectedRestaurant?.lat != null) {
      return [selectedRestaurant.lat, selectedRestaurant.lng];
    }
    return [env.mapDefaultCenter.lat, env.mapDefaultCenter.lng];
  }, [selectedRestaurant]);

  const mappable = restaurants.filter((r) => r.lat != null && r.lng != null);

  return (
    <div className={`relative rounded-2xl overflow-hidden border border-accent-gray/50 ${className}`} style={{ height }}>
      <MapContainer
        center={center}
        zoom={env.mapDefaultZoom}
        className="h-full w-full z-0"
        scrollWheelZoom
        aria-label={`Restaurant map of ${env.cityName}`}
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        <FlyToSelected restaurant={selectedRestaurant} />
        {mappable.map((r) => {
          const isSelected = selectedRestaurant?.id === r.id;
          const icon = r.allergyFriendly || (r.allergyScore ?? 0) >= 88 ? safeIcon : cautionIcon;
          return (
            <Marker
              key={r.id}
              position={[r.lat, r.lng]}
              icon={icon}
              eventHandlers={{
                click: () => onSelectRestaurant?.(r.id),
              }}
              opacity={isSelected ? 1 : 0.85}
              zIndexOffset={isSelected ? 1000 : 0}
            >
              <Popup>
                <div className="min-w-[180px]">
                  <p className="font-bold text-sm">{r.name}</p>
                  <p className="text-xs text-gray-600">{r.cuisine}</p>
                  <button
                    type="button"
                    className="mt-2 text-xs font-semibold text-primary-green hover:underline"
                    onClick={() => onSelectRestaurant?.(r.id)}
                  >
                    View details
                  </button>
                </div>
              </Popup>
            </Marker>
          );
        })}
      </MapContainer>

      {selectedRestaurant && (
        <div className="absolute bottom-3 left-3 right-3 z-[1000] max-w-md mx-auto sm:mx-0 sm:left-3 sm:right-auto">
          <MapRestaurantPanel
            restaurant={selectedRestaurant}
            onView={onViewRestaurant}
          />
        </div>
      )}
    </div>
  );
};

export default RestaurantMap;

import React, { useEffect, useMemo, useCallback } from 'react';
import { MapContainer, TileLayer, CircleMarker, useMap } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import env from '../../config/env';
import MarkerClusterLayer from './MarkerClusterLayer';

const TILES = {
  light: {
    url: 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',
    attribution:
      '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
  },
  dark: {
    url: 'https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png',
    attribution:
      '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> &copy; <a href="https://carto.com/">CARTO</a>',
  },
};

function createPinIcon(selected, allergyFriendly) {
  const bg = selected ? '#FF8C00' : allergyFriendly ? '#556B2F' : '#C62828';
  const scale = selected ? 1.15 : 1;
  return L.divIcon({
    className: 'daa-pin-icon',
    html: `<div style="
      width:28px;height:28px;
      background:${bg};
      border:3px solid white;
      border-radius:50% 50% 50% 0;
      transform: rotate(-45deg) scale(${scale});
      box-shadow:0 4px 12px rgba(0,0,0,.25);
    "></div>`,
    iconSize: [28, 28],
    iconAnchor: [14, 28],
  });
}

function MapController({
  selectedRestaurant,
  userLocation,
  onMapReady,
  flyToUserTrigger,
}) {
  const map = useMap();

  useEffect(() => {
    onMapReady?.(map);
  }, [map, onMapReady]);

  useEffect(() => {
    if (flyToUserTrigger > 0 && userLocation) {
      map.flyTo([userLocation.lat, userLocation.lng], 14, { duration: 0.8 });
    }
  }, [flyToUserTrigger, userLocation, map]);

  useEffect(() => {
    if (selectedRestaurant?.lat != null && selectedRestaurant?.lng != null) {
      map.flyTo([selectedRestaurant.lat, selectedRestaurant.lng], 16, {
        duration: 0.65,
        easeLinearity: 0.25,
      });
    }
  }, [selectedRestaurant?.id, selectedRestaurant?.lat, selectedRestaurant?.lng, map]);

  return null;
}

const ImmersiveMap = ({
  restaurants,
  selectedRestaurant,
  selectedId,
  onSelectRestaurant,
  userLocation,
  mapTheme = 'light',
  flyToUserTrigger = 0,
  onMapReady,
  className = '',
}) => {
  const center = useMemo(
    () => [env.mapDefaultCenter.lat, env.mapDefaultCenter.lng],
    []
  );

  const tile = TILES[mapTheme] || TILES.light;

  const markerData = useMemo(
    () =>
      restaurants
        .filter((r) => r.lat != null && r.lng != null)
        .map((r) => ({
          restaurant: r,
          icon: createPinIcon(
            r.id === selectedId,
            r.allergyFriendly || (r.personalizedScore ?? r.allergyScore) >= 85
          ),
        })),
    [restaurants, selectedId]
  );

  const handleMarkerClick = useCallback(
    (id) => onSelectRestaurant?.(id),
    [onSelectRestaurant]
  );

  return (
    <div className={`absolute inset-0 ${className}`}>
      <MapContainer
        center={center}
        zoom={env.mapDefaultZoom}
        className="h-full w-full"
        scrollWheelZoom
        zoomControl={false}
        attributionControl={false}
      >
        <TileLayer url={tile.url} attribution={tile.attribution} />
        <MapController
          selectedRestaurant={selectedRestaurant}
          userLocation={userLocation}
          onMapReady={onMapReady}
          flyToUserTrigger={flyToUserTrigger}
        />
        {userLocation && (
          <CircleMarker
            center={[userLocation.lat, userLocation.lng]}
            radius={8}
            pathOptions={{
              color: '#007AFF',
              fillColor: '#007AFF',
              fillOpacity: 0.35,
              weight: 2,
            }}
          />
        )}
        <MarkerClusterLayer
          markers={markerData}
          onMarkerClick={handleMarkerClick}
          selectedId={selectedId}
        />
      </MapContainer>
    </div>
  );
};

export default ImmersiveMap;

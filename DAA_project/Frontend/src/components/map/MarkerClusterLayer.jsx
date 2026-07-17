import { useEffect, useRef } from 'react';
import { useMap } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet.markercluster';
import 'leaflet.markercluster/dist/MarkerCluster.css';
import 'leaflet.markercluster/dist/MarkerCluster.Default.css';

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

const MarkerClusterLayer = ({ markers, onMarkerClick, selectedId }) => {
  const map = useMap();

  // Refs to access latest values inside effects without adding them to deps
  const registryRef = useRef({}); // id -> { marker, allergyFriendly }
  const onMarkerClickRef = useRef(onMarkerClick);
  onMarkerClickRef.current = onMarkerClick;
  const selectedIdRef = useRef(selectedId);
  selectedIdRef.current = selectedId;
  // Track the previous selectedId so Effect 2 only updates the 2 affected markers
  const prevSelectedIdRef = useRef(null);

  // Key based only on restaurant IDs — selection changes do NOT trigger a rebuild
  const restaurantKey = markers.map((m) => m.restaurant.id).join('|');

  // Effect 1: rebuild cluster only when the restaurant list changes
  useEffect(() => {
    const cluster = L.markerClusterGroup({
      showCoverageOnHover: false,
      maxClusterRadius: 50,
      spiderfyOnMaxZoom: true,
      animate: false,
      animateAddingMarkers: false,
    });

    const registry = {};

    markers.forEach(({ restaurant }) => {
      if (restaurant.lat == null || restaurant.lng == null) return;
      const allergyFriendly =
        restaurant.allergyFriendly ||
        (restaurant.personalizedScore ?? restaurant.allergyScore) >= 85;
      const isSelected = restaurant.id === selectedIdRef.current;
      const marker = L.marker([restaurant.lat, restaurant.lng], {
        icon: createPinIcon(isSelected, allergyFriendly),
      });
      marker.on('click', () => onMarkerClickRef.current?.(restaurant.id));
      marker.bindTooltip(restaurant.name, {
        direction: 'top',
        offset: [0, -8],
        className: 'daa-map-tooltip',
      });
      registry[restaurant.id] = { marker, allergyFriendly };
      cluster.addLayer(marker);
    });

    map.addLayer(cluster);
    registryRef.current = registry;

    // Open tooltip for selected marker only after it's on the map
    const current = selectedIdRef.current;
    if (current && registry[current]) {
      registry[current].marker.openTooltip();
    }
    // Sync prevSelectedIdRef so Effect 2 starts from the correct baseline
    prevSelectedIdRef.current = current ?? null;

    return () => {
      map.removeLayer(cluster);
      registryRef.current = {};
      prevSelectedIdRef.current = null;
    };
  }, [map, restaurantKey]); // eslint-disable-line react-hooks/exhaustive-deps

  // Effect 2: update only the 2 affected markers when selection changes —
  // calling setIcon on every marker causes all of them to flicker.
  useEffect(() => {
    const registry = registryRef.current;
    const prevId = prevSelectedIdRef.current;
    const nextId = selectedId ?? null;
    prevSelectedIdRef.current = nextId;

    // Deselect the previously selected marker
    if (prevId && prevId !== nextId && registry[prevId]) {
      const { marker, allergyFriendly } = registry[prevId];
      marker.setIcon(createPinIcon(false, allergyFriendly));
      marker.closeTooltip();
    }

    // Select the newly selected marker
    if (nextId && registry[nextId]) {
      const { marker, allergyFriendly } = registry[nextId];
      marker.setIcon(createPinIcon(true, allergyFriendly));
      marker.openTooltip();
    }
  }, [selectedId]);

  return null;
};

export default MarkerClusterLayer;

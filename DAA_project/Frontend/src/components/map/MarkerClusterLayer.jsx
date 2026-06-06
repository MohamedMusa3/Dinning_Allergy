import { useEffect } from 'react';
import { useMap } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet.markercluster';
import 'leaflet.markercluster/dist/MarkerCluster.css';
import 'leaflet.markercluster/dist/MarkerCluster.Default.css';

const MarkerClusterLayer = ({ markers, onMarkerClick, selectedId }) => {
  const map = useMap();
  const markerKey = markers
    .map((m) => `${m.restaurant.id}:${m.restaurant.id === selectedId}`)
    .join('|');

  useEffect(() => {
    const cluster = L.markerClusterGroup({
      showCoverageOnHover: false,
      maxClusterRadius: 50,
      spiderfyOnMaxZoom: true,
      animate: true,
      animateAddingMarkers: true,
    });

    markers.forEach(({ restaurant, icon }) => {
      if (restaurant.lat == null || restaurant.lng == null) return;
      const marker = L.marker([restaurant.lat, restaurant.lng], { icon });
      marker.on('click', () => onMarkerClick?.(restaurant.id));
      marker.bindTooltip(restaurant.name, {
        direction: 'top',
        offset: [0, -8],
        className: 'daa-map-tooltip',
      });
      if (restaurant.id === selectedId) {
        marker.openTooltip();
      }
      cluster.addLayer(marker);
    });

    map.addLayer(cluster);
    return () => {
      map.removeLayer(cluster);
    };
  }, [map, markerKey, markers, onMarkerClick, selectedId]);

  return null;
};

export default MarkerClusterLayer;

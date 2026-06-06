import { useState, useEffect } from 'react';
import { ROCHESTER_CENTER } from '../utils/geo';

export function useGeolocation() {
  const [location, setLocation] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!navigator.geolocation) {
      setLocation(ROCHESTER_CENTER);
      setError('Geolocation not supported');
      setLoading(false);
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setLocation({ lat: pos.coords.latitude, lng: pos.coords.longitude });
        setLoading(false);
      },
      () => {
        setLocation(ROCHESTER_CENTER);
        setError('Using Rochester center — enable location for accurate distance');
        setLoading(false);
      },
      { timeout: 8000, maximumAge: 60000 }
    );
  }, []);

  return { location: location || ROCHESTER_CENTER, loading, error };
}

export default useGeolocation;

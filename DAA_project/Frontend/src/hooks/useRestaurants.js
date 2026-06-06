import { useState, useEffect, useMemo, useCallback } from 'react';
import { fetchRestaurants, filterRestaurants, sortRestaurants } from '../services/restaurantService';
import { useAuth } from '../context/AuthContext';
import { useGeolocation } from './useGeolocation';

export function useRestaurants(initialFilters = {}) {
  const { user, allergies } = useAuth();
  const { location, loading: geoLoading, error: geoError } = useGeolocation();
  const [restaurants, setRestaurants] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [dataSource, setDataSource] = useState('mock');

  const [query, setQuery] = useState(initialFilters.query || '');
  const [sortBy, setSortBy] = useState(initialFilters.sortBy || 'score');
  const [filterTag, setFilterTag] = useState(initialFilters.filterTag || '');
  const [cuisine, setCuisine] = useState(initialFilters.cuisine || '');
  const [allergyFriendlyOnly, setAllergyFriendlyOnly] = useState(
    initialFilters.allergyFriendlyOnly || false
  );
  const [maxDistanceMiles, setMaxDistanceMiles] = useState(
    initialFilters.maxDistanceMiles ?? null
  );
  const [minAllergyScore, setMinAllergyScore] = useState(
    initialFilters.minAllergyScore ?? 0
  );
  const [selectedId, setSelectedId] = useState(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const result = await fetchRestaurants({
        token: user?.token,
        userLocation: location,
        userAllergies: allergies,
      });
      setRestaurants(result.restaurants);
      setDataSource(result.dataSource);
      if (result.error && result.restaurants.length) {
        setError(`Using fallback data (${result.error})`);
      }
    } catch (e) {
      setError(e.message || 'Failed to load restaurants');
    } finally {
      setLoading(false);
    }
  }, [user?.token, location, allergies]);

  useEffect(() => {
    if (!geoLoading) load();
  }, [load, geoLoading]);

  const allTags = useMemo(() => {
    const tags = new Set();
    restaurants.forEach((r) => r.tags?.forEach((t) => tags.add(t)));
    return Array.from(tags);
  }, [restaurants]);

  const cuisineOptions = useMemo(() => {
    const set = new Set(restaurants.map((r) => r.cuisine));
    return ['All', ...Array.from(set).sort()];
  }, [restaurants]);

  const filtered = useMemo(() => {
    const list = filterRestaurants(restaurants, {
      query,
      cuisine: cuisine && cuisine !== 'All' ? cuisine : '',
      allergyFriendlyOnly,
      maxDistanceMiles,
      minAllergyScore,
      tag: filterTag,
    });
    return sortRestaurants(list, sortBy);
  }, [
    restaurants,
    query,
    sortBy,
    filterTag,
    cuisine,
    allergyFriendlyOnly,
    maxDistanceMiles,
    minAllergyScore,
  ]);

  const selectedRestaurant = useMemo(
    () => filtered.find((r) => r.id === selectedId) || filtered[0] || null,
    [filtered, selectedId]
  );

  return {
    restaurants: filtered,
    allRestaurants: restaurants,
    loading: loading || geoLoading,
    error,
    geoError,
    dataSource,
    query,
    setQuery,
    sortBy,
    setSortBy,
    filterTag,
    setFilterTag,
    cuisine,
    setCuisine,
    allergyFriendlyOnly,
    setAllergyFriendlyOnly,
    maxDistanceMiles,
    setMaxDistanceMiles,
    minAllergyScore,
    setMinAllergyScore,
    allTags,
    cuisineOptions,
    selectedId,
    setSelectedId,
    selectedRestaurant,
    reload: load,
    userLocation: location,
  };
}

export default useRestaurants;

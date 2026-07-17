import React, { useState, useCallback, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import ImmersiveMap from '../components/map/ImmersiveMap';
import FloatingMapSearch from '../components/discovery/FloatingMapSearch';
import MapMapControls from '../components/discovery/MapMapControls';
import RestaurantCarousel from '../components/discovery/RestaurantCarousel';
import RestaurantBottomSheet from '../components/discovery/RestaurantBottomSheet';
import { useRestaurants } from '../hooks/useRestaurants';
import { useAuth } from '../context/AuthContext';
import { getDirectionsUrl } from '../utils/geo';
import env from '../config/env';

const CAROUSEL_OFFSET = { closed: 20, peek: 300, expanded: 20, full: 20 };

const RestaurantsPage = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const { addRecentRestaurant, allergies, user } = useAuth();
  const [mapTheme, setMapTheme] = useState('light');
  const [sheetSnap, setSheetSnap] = useState('closed');
  const [locateTrigger, setLocateTrigger] = useState(0);
  const [, setMapInstance] = useState(null);

  const {
    restaurants,
    loading,
    query,
    setQuery,
    cuisine,
    setCuisine,
    allergyFriendlyOnly,
    setAllergyFriendlyOnly,
    minAllergyScore,
    setMinAllergyScore,
    cuisineOptions,
    selectedId,
    setSelectedId,
    selectedRestaurant,
    userLocation,
  } = useRestaurants({
    query: searchParams.get('q') || '',
    filterTag: searchParams.get('category') || '',
  });

  useEffect(() => {
    const q = searchParams.get('q');
    if (q != null) setQuery(q);
  }, [searchParams, setQuery]);

  const handleSelect = useCallback(
    (id) => {
      setSelectedId(id);
      setSheetSnap('peek');
    },
    [setSelectedId]
  );

  const handleSearchChange = (value) => {
    setQuery(value);
    const next = new URLSearchParams(searchParams);
    if (value) next.set('q', value);
    else next.delete('q');
    setSearchParams(next, { replace: true });
  };

  const handleDirections = () => {
    if (selectedRestaurant?.lat != null) {
      window.open(
        getDirectionsUrl(selectedRestaurant.lat, selectedRestaurant.lng),
        '_blank',
        'noopener,noreferrer'
      );
    }
  };

  const showCarousel = sheetSnap === 'closed' || sheetSnap === 'peek';
  const carouselBottom = CAROUSEL_OFFSET[sheetSnap] ?? 20;

  return (
    <div className="relative w-full h-[100dvh] overflow-hidden bg-gray-900">
      {loading && (
        <div className="absolute inset-0 z-[20] bg-primary-bisque/80 backdrop-blur-sm flex items-center justify-center">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="text-center"
          >
            <div className="w-12 h-12 border-4 border-primary-green/30 border-t-primary-green rounded-full animate-spin mx-auto mb-4" />
            <p className="font-semibold text-gray-800">Loading {env.cityName} restaurants…</p>
          </motion.div>
        </div>
      )}

      <ImmersiveMap
        restaurants={restaurants}
        selectedRestaurant={selectedId ? selectedRestaurant : null}
        selectedId={selectedId}
        onSelectRestaurant={handleSelect}
        userLocation={userLocation}
        mapTheme={mapTheme}
        flyToUserTrigger={locateTrigger}
        onMapReady={setMapInstance}
      />

      <FloatingMapSearch
        query={query}
        onQueryChange={handleSearchChange}
        cuisine={cuisine}
        onCuisineChange={setCuisine}
        cuisineOptions={cuisineOptions}
        allergyFriendlyOnly={allergyFriendlyOnly}
        onAllergyFriendlyChange={setAllergyFriendlyOnly}
        minAllergyScore={minAllergyScore}
        onMinAllergyScoreChange={setMinAllergyScore}
        resultCount={restaurants.length}
        cityName={env.cityName}
      />

      <MapMapControls
        onLocate={() => setLocateTrigger((n) => n + 1)}
        mapTheme={mapTheme}
        onToggleTheme={() => setMapTheme((t) => (t === 'dark' ? 'light' : 'dark'))}
        onDirections={handleDirections}
        hasSelection={!!selectedRestaurant}
      />

      {showCarousel && (
        <RestaurantCarousel
          restaurants={restaurants}
          selectedId={selectedId}
          onSelect={handleSelect}
          loading={loading}
          bottomOffset={carouselBottom}
        />
      )}

      <RestaurantBottomSheet
        restaurant={selectedRestaurant}
        snap={sheetSnap}
        onSnapChange={(s) => {
          setSheetSnap(s);
          if (s === 'closed') setSelectedId(null);
        }}
        userAllergies={allergies}
        token={user?.token}
        onViewRestaurant={addRecentRestaurant}
        mapTheme={mapTheme}
      />
    </div>
  );
};

export default RestaurantsPage;

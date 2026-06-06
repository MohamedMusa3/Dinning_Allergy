import env from '../config/env';
import { apiRequest } from './apiClient';
import { MOCK_RESTAURANTS } from '../data/mockRestaurants';
import { fetchOverpassRestaurants } from './placesService';
import { distanceMiles, formatDistance, ROCHESTER_CENTER } from '../utils/geo';
import { analyzeRestaurantSafety } from '../utils/allergyAnalysis';
import { RESTAURANT_CONTACTS } from '../data/restaurantContacts';

function enrichWithDistance(restaurants, userLocation) {
  const origin = userLocation || ROCHESTER_CENTER;
  return restaurants.map((r) => {
    if (r.lat == null || r.lng == null) return r;
    const miles = distanceMiles(origin.lat, origin.lng, r.lat, r.lng);
    return {
      ...r,
      distanceMiles: miles,
      distance: formatDistance(miles),
    };
  });
}

function normalizeRestaurant(raw) {
  const contact = RESTAURANT_CONTACTS[raw.id] || {};
  return {
    ...raw,
    allergyFriendly: raw.allergyFriendly ?? raw.allergyScore >= 88,
    lat: raw.lat ?? null,
    lng: raw.lng ?? null,
    phone: raw.phone || contact.phone || null,
    website: raw.website || contact.website || null,
    source: raw.source || 'local',
  };
}

async function fetchFromBackend({ token, signal } = {}) {
  const data = await apiRequest('/api/restaurants', { token, signal });
  return (data.restaurants || data).map(normalizeRestaurant);
}

async function fetchFromOverpass({ signal } = {}) {
  const results = await fetchOverpassRestaurants({ signal, limit: 35 });
  return results.map(normalizeRestaurant);
}

function fetchMock() {
  return MOCK_RESTAURANTS.map(normalizeRestaurant);
}

/**
 * Resolve restaurant list based on env and availability.
 */
export async function fetchRestaurants(options = {}) {
  const { token, signal, userLocation, userAllergies, menuCache = {} } = options;
  const sourcePref = env.dataSource;
  let restaurants = [];
  let dataSource = 'mock';
  let error = null;

  const tryBackend = async () => {
    if (!env.useBackendRestaurants) return null;
    try {
      const data = await fetchFromBackend({ token, signal });
      return data.length ? data : null;
    } catch (e) {
      error = e.message;
      return null;
    }
  };

  const tryOverpass = async () => {
    try {
      const data = await fetchFromOverpass({ signal });
      return data.length ? data : null;
    } catch (e) {
      error = e.message;
      return null;
    }
  };

  if (sourcePref === 'mock') {
    restaurants = fetchMock();
    dataSource = 'mock';
  } else if (sourcePref === 'backend') {
    const fromBackend = await tryBackend();
    if (fromBackend?.length) {
      restaurants = fromBackend;
      dataSource = 'backend';
    } else {
      restaurants = fetchMock();
      dataSource = 'mock';
    }
  } else if (sourcePref === 'overpass') {
    const fromOverpass = await tryOverpass();
    if (fromOverpass?.length) {
      restaurants = fromOverpass;
      dataSource = 'overpass';
    } else {
      restaurants = fetchMock();
      dataSource = 'mock';
    }
  } else {
    const fromBackend = await tryBackend();
    if (fromBackend?.length) {
      restaurants = fromBackend;
      dataSource = 'backend';
    } else {
      const fromOverpass = await tryOverpass();
      if (fromOverpass?.length) {
        restaurants = fromOverpass;
        dataSource = 'overpass';
      } else {
        restaurants = fetchMock();
        dataSource = 'mock';
      }
    }
  }

  restaurants = enrichWithDistance(restaurants, userLocation);

  if (userAllergies?.length) {
    restaurants = restaurants.map((r) => {
      const menuItems = menuCache[r.id] || [];
      const safety = analyzeRestaurantSafety(r, userAllergies, menuItems);
      return {
        ...r,
        personalizedScore: safety.score,
        safetyLabel: safety.label,
      };
    });
  }

  return { restaurants, dataSource, error };
}

export async function fetchRestaurantById(id, options = {}) {
  const { restaurants } = await fetchRestaurants(options);
  return restaurants.find((r) => r.id === id) || null;
}

export function filterRestaurants(restaurants, filters = {}) {
  const {
    query = '',
    cuisine = '',
    allergyFriendlyOnly = false,
    maxDistanceMiles = null,
    minAllergyScore = 0,
    tag = '',
  } = filters;

  let results = [...restaurants];
  const q = query.trim().toLowerCase();

  if (q) {
    results = results.filter(
      (r) =>
        r.name.toLowerCase().includes(q) ||
        r.cuisine.toLowerCase().includes(q) ||
        r.address?.toLowerCase().includes(q) ||
        r.tags?.some((t) => t.toLowerCase().includes(q))
    );
  }

  if (cuisine) {
    const c = cuisine.toLowerCase();
    results = results.filter((r) => r.cuisine.toLowerCase().includes(c));
  }

  if (tag) {
    const t = tag.toLowerCase();
    results = results.filter(
      (r) =>
        r.tags?.some((x) => x.toLowerCase().includes(t)) ||
        r.cuisine.toLowerCase().includes(t)
    );
  }

  if (allergyFriendlyOnly) {
    results = results.filter((r) => r.allergyFriendly || r.allergyScore >= 85);
  }

  if (minAllergyScore > 0) {
    results = results.filter(
      (r) => (r.personalizedScore ?? r.allergyScore ?? 0) >= minAllergyScore
    );
  }

  if (maxDistanceMiles != null && maxDistanceMiles > 0) {
    results = results.filter(
      (r) => r.distanceMiles == null || r.distanceMiles <= maxDistanceMiles
    );
  }

  return results;
}

export function sortRestaurants(restaurants, sortBy = 'score') {
  const list = [...restaurants];
  list.sort((a, b) => {
    switch (sortBy) {
      case 'rating':
        return (b.rating || 0) - (a.rating || 0);
      case 'distance':
        return (a.distanceMiles ?? 999) - (b.distanceMiles ?? 999);
      case 'name':
        return a.name.localeCompare(b.name);
      default:
        return (
          (b.personalizedScore ?? b.allergyScore ?? 0) -
          (a.personalizedScore ?? a.allergyScore ?? 0)
        );
    }
  });
  return list;
}

export default fetchRestaurants;

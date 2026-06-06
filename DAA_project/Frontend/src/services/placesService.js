import { ROCHESTER_CENTER } from '../utils/geo';

const OVERPASS_URL = 'https://overpass-api.de/api/interpreter';

const CUISINE_MAP = {
  italian: 'Italian',
  pizza: 'Italian',
  american: 'American',
  burger: 'American',
  chinese: 'Chinese',
  japanese: 'Japanese',
  sushi: 'Asian Fusion',
  mexican: 'Mexican',
  indian: 'Indian',
  thai: 'Thai',
  mediterranean: 'Mediterranean',
  seafood: 'Seafood',
  cafe: 'Café',
  coffee_shop: 'Café',
};

function mapCuisine(tags = {}) {
  if (tags.cuisine) {
    const raw = tags.cuisine.split(';')[0];
    return CUISINE_MAP[raw.toLowerCase()] || raw.charAt(0).toUpperCase() + raw.slice(1);
  }
  if (tags.amenity === 'cafe') return 'Café';
  return 'Restaurant';
}

function buildTags(tags) {
  const result = [];
  if (tags.diet_vegetarian === 'yes') result.push('Vegetarian Friendly');
  if (tags.diet_vegan === 'yes') result.push('Vegan Friendly');
  if (tags['gluten_free'] === 'yes' || tags.diet_gluten_free === 'yes') result.push('Gluten-Free Options');
  if (tags.wheelchair === 'yes') result.push('Accessible');
  if (result.length === 0) result.push('OpenStreetMap listing');
  return result;
}

function formatHours(tags) {
  if (!tags.opening_hours) return 'Hours vary — confirm with restaurant';
  return tags.opening_hours;
}

/**
 * Fetch restaurants in Rochester via OpenStreetMap Overpass (no API key).
 */
export async function fetchOverpassRestaurants({ signal, limit = 40 } = {}) {
  const { lat, lng } = ROCHESTER_CENTER;
  const delta = 0.06;
  const south = lat - delta;
  const north = lat + delta;
  const west = lng - delta;
  const east = lng + delta;

  const query = `
    [out:json][timeout:25];
    (
      node["amenity"~"restaurant|cafe|fast_food"](${south},${west},${north},${east});
      way["amenity"~"restaurant|cafe|fast_food"](${south},${west},${north},${east});
    );
    out center ${limit};
  `;

  const res = await fetch(OVERPASS_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: `data=${encodeURIComponent(query)}`,
    signal,
  });

  if (!res.ok) {
    throw new Error('Overpass API unavailable');
  }

  const json = await res.json();
  const elements = (json.elements || []).slice(0, limit);

  return elements
    .map((el, index) => {
      const tags = el.tags || {};
      const name = tags.name || tags['name:en'];
      if (!name) return null;

      const latCoord = el.lat ?? el.center?.lat;
      const lngCoord = el.lon ?? el.center?.lon;
      if (latCoord == null || lngCoord == null) return null;

      const street = [tags['addr:housenumber'], tags['addr:street']].filter(Boolean).join(' ');
      const city = tags['addr:city'] || 'Rochester';
      const state = tags['addr:state'] || 'NY';
      const address = street
        ? `${street}, ${city}, ${state}`
        : `${city}, ${state}`;

      return {
        id: `osm-${el.id}`,
        name,
        cuisine: mapCuisine(tags),
        rating: tags.stars ? parseFloat(tags.stars) : 4.0 + (index % 5) * 0.1,
        reviews: 0,
        distance: null,
        distanceMiles: null,
        priceRange: tags['price_range'] || '$$',
        image: 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=800&q=80',
        tags: buildTags(tags),
        allergyScore: tags.diet_gluten_free === 'yes' ? 90 : 75,
        allergyFriendly: tags.diet_gluten_free === 'yes' || tags.organic === 'yes',
        address,
        lat: latCoord,
        lng: lngCoord,
        businessHours: formatHours(tags),
        source: 'overpass',
        phone: tags.phone || tags['contact:phone'] || null,
        website: tags.website || null,
      };
    })
    .filter(Boolean);
}

export default fetchOverpassRestaurants;

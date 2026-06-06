import { apiRequest } from './apiClient';
import { MOCK_MENU_ITEMS, RESTAURANT_MENUS } from '../data/mockRestaurants';

/**
 * Menu data service — backend-first with local fallback.
 * Future: Spoonacular / Nutritionix via backend proxy.
 */
export async function fetchMenuByRestaurantId(restaurantId, { token, signal } = {}) {
  try {
    const data = await apiRequest(`/api/restaurants/${restaurantId}/menu`, { token, signal });
    return {
      items: data.items || data,
      source: data.source || 'backend',
    };
  } catch {
    const perRestaurant = RESTAURANT_MENUS[restaurantId];
    const items = perRestaurant || MOCK_MENU_ITEMS;
    return {
      items: items.map((item) => ({
        ...item,
        restaurantId,
        dataSource: item.dataSource || 'verified',
      })),
      source: perRestaurant ? 'local' : 'demo',
    };
  }
}

/**
 * Optional Spoonacular recipe search (requires REACT_APP_SPOONACULAR_API_KEY).
 * Used as enrichment when key is configured.
 */
export async function searchSpoonacularRecipes(query, apiKey) {
  if (!apiKey?.trim()) return [];

  const params = new URLSearchParams({
    apiKey: apiKey.trim(),
    query,
    number: '5',
    addRecipeInformation: 'true',
  });

  const res = await fetch(
    `https://api.spoonacular.com/recipes/complexSearch?${params}`
  );

  if (!res.ok) return [];
  const data = await res.json();
  return (data.results || []).map((r) => ({
    id: `spoon-${r.id}`,
    name: r.title,
    description: r.summary?.replace(/<[^>]+>/g, '').slice(0, 200) || '',
    image: r.image,
    allergens: [],
    ingredients: [],
    dataSource: 'ai',
    aiGenerated: true,
    riskLevel: 'medium',
    category: 'Suggested',
    price: 0,
    calories: null,
  }));
}

export default fetchMenuByRestaurantId;

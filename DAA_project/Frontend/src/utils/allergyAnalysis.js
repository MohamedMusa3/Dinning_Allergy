/**
 * Allergy-aware menu analysis — compares user profile to ingredients & declared allergens.
 */

const ALLERGEN_ALIASES = {
  peanuts: ['peanut', 'peanuts', 'groundnut'],
  'tree nuts': ['almond', 'walnut', 'pecan', 'cashew', 'hazelnut', 'pistachio', 'macadamia', 'tree nut'],
  milk: ['milk', 'dairy', 'cheese', 'butter', 'cream', 'mozzarella', 'yogurt', 'lactose', 'whey'],
  eggs: ['egg', 'eggs', 'mayonnaise'],
  wheat: ['wheat', 'flour', 'gluten', 'bread', 'pasta', 'arborio'],
  soy: ['soy', 'soya', 'tofu', 'edamame'],
  fish: ['fish', 'salmon', 'tuna', 'cod', 'anchovy'],
  shellfish: ['shellfish', 'shrimp', 'crab', 'lobster', 'scallop', 'oyster'],
  sesame: ['sesame', 'tahini'],
};

function normalizeAllergen(value) {
  return String(value || '')
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, '')
    .trim();
}

function getAliasTerms(allergy) {
  const key = normalizeAllergen(allergy);
  for (const [canonical, aliases] of Object.entries(ALLERGEN_ALIASES)) {
    if (key === canonical || aliases.some((a) => key.includes(a) || a.includes(key))) {
      return [canonical, ...aliases];
    }
  }
  return [key];
}

function ingredientMatchesTerm(ingredient, term) {
  const ing = normalizeAllergen(ingredient);
  const t = normalizeAllergen(term);
  return ing === t || ing.includes(t) || t.includes(ing);
}

/**
 * Analyze a menu item against a user's allergy list.
 * @returns {{ status: 'safe'|'potential'|'unsafe', riskLevel: string, matchedAllergies: string[], matchedIngredients: string[], confidence: 'high'|'medium'|'low', warnings: string[] }}
 */
export function analyzeMenuItem(item, userAllergies = []) {
  const allergies = (userAllergies || []).filter(Boolean);
  const ingredients = item.ingredients || [];
  const declaredAllergens = item.allergens || [];
  const dataSource = item.dataSource || item.ingredientSource || 'verified';
  const isAiGenerated = item.aiGenerated || dataSource === 'ai' || dataSource === 'generated';

  const matchedAllergies = [];
  const matchedIngredients = [];
  const warnings = [];

  if (isAiGenerated || dataSource === 'incomplete') {
    warnings.push('Ingredient data may be incomplete or AI-generated — verify with staff before ordering.');
  }

  if (allergies.length === 0) {
    return {
      status: item.riskLevel === 'high' ? 'unsafe' : item.riskLevel === 'medium' ? 'potential' : 'safe',
      riskLevel: item.riskLevel || 'low',
      matchedAllergies: [],
      matchedIngredients: [],
      confidence: isAiGenerated ? 'low' : dataSource === 'verified' ? 'high' : 'medium',
      warnings,
      personalized: false,
    };
  }

  for (const allergy of allergies) {
    const terms = getAliasTerms(allergy);
    const declaredHit = declaredAllergens.some((a) =>
      terms.some((t) => normalizeAllergen(a).includes(normalizeAllergen(t)) || normalizeAllergen(t).includes(normalizeAllergen(a)))
    );
    const ingredientHits = ingredients.filter((ing) =>
      terms.some((t) => ingredientMatchesTerm(ing, t))
    );

    if (declaredHit || ingredientHits.length > 0) {
      matchedAllergies.push(allergy);
      matchedIngredients.push(...ingredientHits);
    }
  }

  const uniqueIngredients = [...new Set(matchedIngredients)];

  let status = 'safe';
  let riskLevel = 'low';

  if (matchedAllergies.length > 0) {
    const directDeclared = declaredAllergens.length > 0 && matchedAllergies.length > 0;
    if (directDeclared || uniqueIngredients.length >= 2) {
      status = 'unsafe';
      riskLevel = 'high';
      warnings.push(`Contains allergens that match your profile: ${matchedAllergies.join(', ')}.`);
    } else {
      status = 'potential';
      riskLevel = 'medium';
      warnings.push(`Possible cross-contact or trace match for: ${matchedAllergies.join(', ')}.`);
    }
  } else if (item.riskLevel === 'high') {
    status = 'potential';
    riskLevel = 'medium';
    warnings.push('Marked high risk in restaurant data — review ingredients carefully.');
  }

  let confidence = 'high';
  if (isAiGenerated) confidence = 'low';
  else if (!ingredients.length || dataSource === 'partial') confidence = 'medium';
  else if (matchedAllergies.length > 0 && uniqueIngredients.length === 0 && declaredAllergens.length === 0) {
    confidence = 'medium';
  }

  return {
    status,
    riskLevel,
    matchedAllergies,
    matchedIngredients: uniqueIngredients,
    confidence,
    warnings,
    personalized: true,
  };
}

export function analyzeRestaurantSafety(restaurant, userAllergies = [], menuItems = []) {
  if (!userAllergies?.length) {
    return {
      score: restaurant.allergyScore ?? 0,
      label: restaurant.allergyFriendly ? 'Allergy-friendly' : 'Review menu',
      personalized: false,
    };
  }

  if (!menuItems.length) {
    const tagMatch = (restaurant.tags || []).some((tag) =>
      userAllergies.some((a) => tag.toLowerCase().includes(normalizeAllergen(a)))
    );
    return {
      score: tagMatch ? Math.min(100, (restaurant.allergyScore ?? 70) + 10) : restaurant.allergyScore ?? 70,
      label: tagMatch ? 'Tags match your profile' : 'Check menu for your allergens',
      personalized: true,
    };
  }

  const analyses = menuItems.map((item) => analyzeMenuItem(item, userAllergies));
  const safeCount = analyses.filter((a) => a.status === 'safe').length;
  const score = Math.round((safeCount / analyses.length) * 100);

  return {
    score,
    label: score >= 80 ? 'Strong match' : score >= 50 ? 'Some safe options' : 'Limited safe options',
    personalized: true,
    safeCount,
    totalItems: analyses.length,
  };
}

export function sortRestaurantsByPersonalizedScore(restaurants, userAllergies) {
  if (!userAllergies?.length) return restaurants;
  return [...restaurants].sort((a, b) => (b.personalizedScore ?? b.allergyScore) - (a.personalizedScore ?? a.allergyScore));
}

export const STATUS_LABELS = {
  safe: 'Safe',
  potential: 'Potential Risk',
  unsafe: 'Unsafe',
};

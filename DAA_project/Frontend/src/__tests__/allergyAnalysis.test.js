import { analyzeMenuItem } from '../utils/allergyAnalysis';

describe('analyzeMenuItem', () => {
  const item = {
    id: 'm4',
    name: 'Nut-Free Chocolate Tart',
    allergens: ['Milk', 'Eggs', 'Wheat'],
    riskLevel: 'high',
    ingredients: ['Dark Chocolate', 'Coconut Cream', 'Eggs', 'Flour', 'Butter'],
    dataSource: 'verified',
  };

  it('flags unsafe when user allergy matches declared allergen', () => {
    const result = analyzeMenuItem(item, ['Milk']);
    expect(result.status).toBe('unsafe');
    expect(result.matchedAllergies).toContain('Milk');
    expect(result.personalized).toBe(true);
  });

  it('returns safe when no user allergies', () => {
    const result = analyzeMenuItem(item, []);
    expect(result.personalized).toBe(false);
  });

  it('lowers confidence for AI-generated items', () => {
    const result = analyzeMenuItem({ ...item, aiGenerated: true }, ['Milk']);
    expect(result.confidence).toBe('low');
    expect(result.warnings.length).toBeGreaterThan(0);
  });
});

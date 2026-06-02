import React, { useState, useMemo } from 'react';
import { useParams, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { IoArrowBack, IoStar, IoLocation, IoShieldCheckmark } from 'react-icons/io5';
import MenuItemCard from '../components/menu/MenuItemCard';
import AnimatedSection from '../components/ui/AnimatedSection';
import Badge from '../components/ui/Badge';
import { MOCK_RESTAURANTS, MOCK_MENU_ITEMS } from '../data/mockRestaurants';
import { useAuth } from '../context/AuthContext';

const RISK_FILTERS = [
  { value: 'all', label: 'All Items' },
  { value: 'low', label: 'Safe' },
  { value: 'medium', label: 'Caution' },
  { value: 'high', label: 'High Risk' },
];

const CATEGORIES = ['All', 'Mains', 'Salads', 'Starters', 'Desserts'];

const MenuPage = () => {
  const { id } = useParams();
  const { addRecentRestaurant } = useAuth();
  const [riskFilter, setRiskFilter] = useState('all');
  const [categoryFilter, setCategoryFilter] = useState('All');

  const restaurant = MOCK_RESTAURANTS.find((r) => r.id === id) || MOCK_RESTAURANTS[0];

  React.useEffect(() => {
    if (restaurant) addRecentRestaurant(restaurant);
  }, [restaurant, addRecentRestaurant]);

  const filteredItems = useMemo(() => {
    return MOCK_MENU_ITEMS.filter((item) => {
      const riskMatch = riskFilter === 'all' || item.riskLevel === riskFilter;
      const catMatch =
        categoryFilter === 'All' || item.category === categoryFilter;
      return riskMatch && catMatch;
    });
  }, [riskFilter, categoryFilter]);

  return (
    <div className="bg-primary-beige min-h-screen">
      {/* Restaurant header */}
      <section className="relative h-64 sm:h-80 overflow-hidden">
        <img
          src={restaurant.image}
          alt={restaurant.name}
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/30 to-transparent" />
        <div className="absolute bottom-0 left-0 right-0 section-container pb-8">
          <Link
            to="/restaurants"
            className="inline-flex items-center gap-1 text-white/90 hover:text-white text-sm font-medium mb-4 transition-colors"
          >
            <IoArrowBack aria-hidden />
            Back to restaurants
          </Link>
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
            <h1 className="text-3xl sm:text-4xl font-bold text-white mb-2">{restaurant.name}</h1>
            <div className="flex flex-wrap items-center gap-4 text-white/90 text-sm">
              <span className="flex items-center gap-1">
                <IoStar className="text-amber-400" aria-hidden />
                {restaurant.rating} ({restaurant.reviews} reviews)
              </span>
              <span className="flex items-center gap-1">
                <IoLocation aria-hidden />
                {restaurant.address}
              </span>
              <span className="flex items-center gap-1 px-2 py-0.5 rounded-full bg-white/20 backdrop-blur-sm">
                <IoShieldCheckmark aria-hidden />
                {restaurant.allergyScore}% allergy safe
              </span>
            </div>
            <div className="flex flex-wrap gap-2 mt-3">
              {restaurant.tags.map((tag) => (
                <span
                  key={tag}
                  className="px-2.5 py-0.5 rounded-full bg-white/20 text-white text-xs font-medium backdrop-blur-sm"
                >
                  {tag}
                </span>
              ))}
            </div>
          </motion.div>
        </div>
      </section>

      <div className="section-container py-8">
        <AnimatedSection>
          <h2 className="text-2xl font-bold text-gray-900 mb-6">Menu</h2>

          {/* Filter controls */}
          <div className="flex flex-col sm:flex-row gap-4 mb-8">
            <div className="flex flex-wrap gap-2" role="group" aria-label="Filter by risk level">
              {RISK_FILTERS.map((f) => (
                <button
                  key={f.value}
                  type="button"
                  onClick={() => setRiskFilter(f.value)}
                  className={`px-4 py-2 rounded-xl text-sm font-semibold border-2 transition-colors ${
                    riskFilter === f.value
                      ? 'bg-primary-green text-white border-primary-green'
                      : 'bg-white border-accent-gray hover:border-primary-green'
                  }`}
                  aria-pressed={riskFilter === f.value}
                >
                  {f.label}
                </button>
              ))}
            </div>

            <div className="flex flex-wrap gap-2" role="group" aria-label="Filter by category">
              {CATEGORIES.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCategoryFilter(cat)}
                  className={`px-3 py-2 rounded-xl text-sm font-medium transition-colors ${
                    categoryFilter === cat
                      ? 'bg-accent-sage-light text-primary-green-dark'
                      : 'bg-white text-gray-600 hover:bg-accent-cream'
                  }`}
                  aria-pressed={categoryFilter === cat}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          <p className="text-sm text-gray-600 mb-6">
            Showing {filteredItems.length} item{filteredItems.length !== 1 ? 's' : ''}
            {riskFilter !== 'all' && (
              <> · <Badge risk={riskFilter} /></>
            )}
          </p>
        </AnimatedSection>

        <div className="space-y-6">
          {filteredItems.length === 0 ? (
            <div className="text-center py-16 glass-panel rounded-3xl">
              <p className="text-gray-600">No menu items match your filters.</p>
            </div>
          ) : (
            filteredItems.map((item, i) => (
              <AnimatedSection key={item.id} delay={i * 0.05}>
                <MenuItemCard item={item} />
              </AnimatedSection>
            ))
          )}
        </div>
      </div>
    </div>
  );
};

export default MenuPage;

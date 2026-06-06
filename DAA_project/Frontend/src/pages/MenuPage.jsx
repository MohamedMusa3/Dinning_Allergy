import React, { useState, useMemo, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  IoArrowBack,
  IoStar,
  IoLocation,
  IoShieldCheckmark,
  IoNavigate,
  IoTime,
} from 'react-icons/io5';
import MenuItemCard from '../components/menu/MenuItemCard';
import AnimatedSection from '../components/ui/AnimatedSection';
import Badge from '../components/ui/Badge';
import { useAuth } from '../context/AuthContext';
import { fetchMenuByRestaurantId } from '../services/menuService';
import { fetchRestaurantById } from '../services/restaurantService';
import { analyzeMenuItem } from '../utils/allergyAnalysis';
import { getDirectionsUrl } from '../utils/geo';
import { MenuItemCardSkeleton } from '../components/ui/Skeleton';

const RISK_FILTERS = [
  { value: 'all', label: 'All Items' },
  { value: 'safe', label: 'Safe' },
  { value: 'potential', label: 'Potential Risk' },
  { value: 'unsafe', label: 'Unsafe' },
];

const CATEGORIES = ['All', 'Mains', 'Salads', 'Starters', 'Desserts', 'Suggested'];

const MenuPage = () => {
  const { id } = useParams();
  const { addRecentRestaurant, allergies, user } = useAuth();
  const [riskFilter, setRiskFilter] = useState('all');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [restaurant, setRestaurant] = useState(null);
  const [menuItems, setMenuItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [menuSource, setMenuSource] = useState('');

  useEffect(() => {
    let cancelled = false;
    (async () => {
      setLoading(true);
      try {
        const [r, menu] = await Promise.all([
          fetchRestaurantById(id, { token: user?.token, userAllergies: allergies }),
          fetchMenuByRestaurantId(id, { token: user?.token }),
        ]);
        if (!cancelled) {
          setRestaurant(r);
          setMenuItems(menu.items || []);
          setMenuSource(menu.source);
          if (r) addRecentRestaurant(r);
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [id, user?.token, allergies, addRecentRestaurant]);

  const analyzedItems = useMemo(
    () =>
      menuItems.map((item) => ({
        ...item,
        analysis: analyzeMenuItem(item, allergies),
      })),
    [menuItems, allergies]
  );

  const filteredItems = useMemo(() => {
    return analyzedItems.filter((item) => {
      const status = item.analysis.status;
      const riskMatch =
        riskFilter === 'all' ||
        status === riskFilter ||
        (riskFilter === 'safe' && item.analysis.riskLevel === 'low' && !item.analysis.personalized);
      const catMatch =
        categoryFilter === 'All' || item.category === categoryFilter;
      return riskMatch && catMatch;
    });
  }, [analyzedItems, riskFilter, categoryFilter]);

  const safeCount = analyzedItems.filter((i) => i.analysis.status === 'safe').length;

  if (loading) {
    return (
      <div className="bg-primary-beige min-h-screen section-container py-12 space-y-6">
        <div className="h-64 rounded-3xl bg-accent-gray/30 animate-pulse" />
        {Array.from({ length: 3 }).map((_, i) => (
          <MenuItemCardSkeleton key={i} />
        ))}
      </div>
    );
  }

  if (!restaurant) {
    return (
      <div className="section-container py-24 text-center">
        <p className="text-xl font-semibold">Restaurant not found</p>
        <Link to="/restaurants" className="text-primary-green font-semibold mt-4 inline-block">
          Back to restaurants
        </Link>
      </div>
    );
  }

  const score = restaurant.personalizedScore ?? restaurant.allergyScore;

  return (
    <div className="bg-primary-beige min-h-screen">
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
                {score}% {allergies.length ? 'personalized match' : 'allergy safe'}
              </span>
            </div>
            {restaurant.businessHours && (
              <p className="text-white/80 text-sm mt-2 flex items-center gap-1">
                <IoTime aria-hidden />
                {restaurant.businessHours}
              </p>
            )}
            <div className="flex flex-wrap gap-2 mt-3">
              {restaurant.tags?.map((tag) => (
                <span
                  key={tag}
                  className="px-2.5 py-0.5 rounded-full bg-white/20 text-white text-xs font-medium backdrop-blur-sm"
                >
                  {tag}
                </span>
              ))}
            </div>
            {restaurant.lat != null && (
              <a
                href={getDirectionsUrl(restaurant.lat, restaurant.lng, restaurant.name)}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 mt-4 px-4 py-2 rounded-xl bg-white/20 text-white text-sm font-semibold hover:bg-white/30"
              >
                <IoNavigate aria-hidden />
                Get directions
              </a>
            )}
          </motion.div>
        </div>
      </section>

      <div className="section-container py-8">
        <AnimatedSection>
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 mb-6">
            <h2 className="text-2xl font-bold text-gray-900">Menu</h2>
            {allergies.length > 0 && (
              <p className="text-sm text-primary-green font-semibold">
                {safeCount} of {analyzedItems.length} items marked safe for your profile
              </p>
            )}
          </div>
          <p className="text-xs text-gray-500 mb-4 capitalize">Menu source: {menuSource}</p>

          <div className="flex flex-col sm:flex-row gap-4 mb-8">
            <div className="flex flex-wrap gap-2" role="group" aria-label="Filter by safety status">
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
              <>
                {' '}
                · <Badge risk={riskFilter === 'safe' ? 'low' : riskFilter === 'unsafe' ? 'high' : 'medium'} />
              </>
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
                <MenuItemCard item={item} userAllergies={allergies} />
              </AnimatedSection>
            ))
          )}
        </div>
      </div>
    </div>
  );
};

export default MenuPage;

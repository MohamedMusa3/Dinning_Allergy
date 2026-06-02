import React, { useState, useEffect, useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { IoFilter, IoSwapVertical } from 'react-icons/io5';
import SearchBar from '../components/ui/SearchBar';
import RestaurantCard from '../components/restaurants/RestaurantCard';
import { RestaurantCardSkeleton } from '../components/ui/Skeleton';
import AnimatedSection from '../components/ui/AnimatedSection';
import { MOCK_RESTAURANTS } from '../data/mockRestaurants';
import { useAuth } from '../context/AuthContext';

const SORT_OPTIONS = [
  { value: 'score', label: 'Safety Score' },
  { value: 'rating', label: 'Rating' },
  { value: 'distance', label: 'Distance' },
  { value: 'name', label: 'Name' },
];

const RestaurantsPage = () => {
  const [searchParams] = useSearchParams();
  const { addRecentRestaurant } = useAuth();
  const [query, setQuery] = useState(searchParams.get('q') || '');
  const [sortBy, setSortBy] = useState('score');
  const [filterTag, setFilterTag] = useState(searchParams.get('category') || '');
  const [loading, setLoading] = useState(true);
  const [showFilters, setShowFilters] = useState(false);

  useEffect(() => {
    setQuery(searchParams.get('q') || '');
    const cat = searchParams.get('category');
    if (cat) setFilterTag(cat);
  }, [searchParams]);

  useEffect(() => {
    setLoading(true);
    const timer = setTimeout(() => setLoading(false), 800);
    return () => clearTimeout(timer);
  }, [query, sortBy, filterTag]);

  const allTags = useMemo(() => {
    const tags = new Set();
    MOCK_RESTAURANTS.forEach((r) => r.tags.forEach((t) => tags.add(t)));
    return Array.from(tags);
  }, []);

  const filtered = useMemo(() => {
    let results = [...MOCK_RESTAURANTS];

    if (query.trim()) {
      const q = query.toLowerCase();
      results = results.filter(
        (r) =>
          r.name.toLowerCase().includes(q) ||
          r.cuisine.toLowerCase().includes(q) ||
          r.tags.some((t) => t.toLowerCase().includes(q))
      );
    }

    if (filterTag) {
      const f = filterTag.toLowerCase();
      results = results.filter(
        (r) =>
          r.tags.some((t) => t.toLowerCase().includes(f)) ||
          r.cuisine.toLowerCase().includes(f)
      );
    }

    results.sort((a, b) => {
      switch (sortBy) {
        case 'rating':
          return b.rating - a.rating;
        case 'distance':
          return parseFloat(a.distance) - parseFloat(b.distance);
        case 'name':
          return a.name.localeCompare(b.name);
        default:
          return b.allergyScore - a.allergyScore;
      }
    });

    return results;
  }, [query, sortBy, filterTag]);

  return (
    <div className="bg-primary-beige min-h-screen">
      <section className="bg-white border-b border-accent-gray/50 py-10">
        <div className="section-container">
          <AnimatedSection>
            <h1 className="text-3xl sm:text-4xl font-bold text-gray-900 mb-2">
              Browse Restaurants
            </h1>
            <p className="text-gray-600 mb-6">
              {filtered.length} sample restaurant{filtered.length !== 1 ? 's' : ''} found
              {query && ` for "${query}"`}
            </p>
            <SearchBar
              value={query}
              onChange={setQuery}
              placeholder="Search by name, cuisine, or dietary tag..."
              size="lg"
            />
          </AnimatedSection>
        </div>
      </section>

      <div className="section-container py-8">
        {/* Filters bar */}
        <div className="flex flex-wrap items-center gap-3 mb-8">
          <button
            type="button"
            onClick={() => setShowFilters(!showFilters)}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white border-2 border-accent-gray hover:border-primary-green transition-colors font-medium text-sm"
            aria-expanded={showFilters}
          >
            <IoFilter aria-hidden />
            Filters
          </button>

          <div className="flex items-center gap-2">
            <IoSwapVertical className="w-5 h-5 text-primary-green" aria-hidden />
            <label htmlFor="sort-select" className="sr-only">Sort by</label>
            <select
              id="sort-select"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="px-4 py-2.5 rounded-xl bg-white border-2 border-accent-gray text-sm font-medium cursor-pointer focus:border-primary-green focus:outline-none"
            >
              {SORT_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  Sort: {opt.label}
                </option>
              ))}
            </select>
          </div>

          {filterTag && (
            <button
              type="button"
              onClick={() => setFilterTag('')}
              className="px-3 py-1.5 rounded-full bg-primary-green/10 text-primary-green text-sm font-medium hover:bg-primary-green/20"
            >
              Clear: {filterTag} ×
            </button>
          )}
        </div>

        {showFilters && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            className="mb-8 p-4 glass-panel rounded-2xl"
          >
            <p className="text-sm font-semibold text-gray-700 mb-3">Filter by tag</p>
            <div className="flex flex-wrap gap-2">
              {allTags.map((tag) => (
                <button
                  key={tag}
                  type="button"
                  onClick={() => setFilterTag(filterTag === tag ? '' : tag)}
                  className={`px-3 py-1.5 rounded-full text-sm font-medium border-2 transition-colors ${
                    filterTag === tag
                      ? 'bg-primary-green text-white border-primary-green'
                      : 'bg-white border-accent-gray hover:border-primary-green'
                  }`}
                >
                  {tag}
                </button>
              ))}
            </div>
          </motion.div>
        )}

        {/* Results grid */}
        {loading ? (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6" aria-busy="true" aria-label="Loading restaurants">
            {Array.from({ length: 6 }).map((_, i) => (
              <RestaurantCardSkeleton key={i} />
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <div className="text-center py-20 glass-panel rounded-3xl">
            <p className="text-xl font-semibold text-gray-900 mb-2">No restaurants found</p>
            <p className="text-gray-600">Try adjusting your search or filters</p>
          </div>
        ) : (
          <motion.div
            className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6"
            layout
          >
            {filtered.map((restaurant, i) => (
              <motion.div
                key={restaurant.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.05 }}
              >
                <RestaurantCard
                  restaurant={restaurant}
                  onView={addRecentRestaurant}
                />
              </motion.div>
            ))}
          </motion.div>
        )}
      </div>
    </div>
  );
};

export default RestaurantsPage;

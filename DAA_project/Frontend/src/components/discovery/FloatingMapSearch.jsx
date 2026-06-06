import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { IoSearch, IoOptions, IoClose, IoShieldCheckmark } from 'react-icons/io5';

const FloatingMapSearch = ({
  query,
  onQueryChange,
  cuisine,
  onCuisineChange,
  cuisineOptions = [],
  allergyFriendlyOnly,
  onAllergyFriendlyChange,
  minAllergyScore,
  onMinAllergyScoreChange,
  resultCount = 0,
  cityName,
}) => {
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [focused, setFocused] = useState(false);

  return (
    <div className="absolute top-14 sm:top-16 left-3 right-3 z-[30] pointer-events-none">
      <motion.div
        layout
        className="pointer-events-auto mx-auto max-w-xl"
        initial={{ opacity: 0, y: -16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ type: 'spring', stiffness: 400, damping: 32 }}
      >
        <div
          className={`flex items-center gap-2 px-4 py-3 rounded-2xl shadow-lift border backdrop-blur-xl transition-colors ${
            focused
              ? 'bg-white/95 border-primary-green/40 ring-2 ring-primary-green/20'
              : 'bg-white/85 border-white/60'
          }`}
        >
          <IoSearch className="w-5 h-5 text-gray-400 shrink-0" aria-hidden />
          <input
            type="search"
            value={query}
            onChange={(e) => onQueryChange(e.target.value)}
            onFocus={() => setFocused(true)}
            onBlur={() => setFocused(false)}
            placeholder={`Search ${cityName || 'restaurants'}…`}
            className="flex-1 bg-transparent text-gray-900 placeholder:text-gray-500 text-sm font-medium outline-none min-w-0"
            aria-label="Search restaurants"
          />
          {query && (
            <button
              type="button"
              onClick={() => onQueryChange('')}
              className="p-1 rounded-full hover:bg-gray-100 text-gray-500"
              aria-label="Clear search"
            >
              <IoClose className="w-4 h-4" />
            </button>
          )}
          <button
            type="button"
            onClick={() => setFiltersOpen(!filtersOpen)}
            className={`p-2 rounded-xl transition-colors ${
              filtersOpen || allergyFriendlyOnly || minAllergyScore
                ? 'bg-primary-green text-white'
                : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
            }`}
            aria-expanded={filtersOpen}
            aria-label="Search filters"
          >
            <IoOptions className="w-5 h-5" />
          </button>
        </div>

        <p className="text-center text-xs text-white/90 drop-shadow-md mt-2 font-medium">
          {resultCount} places · allergy-aware
        </p>

        <AnimatePresence>
          {filtersOpen && (
            <motion.div
              initial={{ opacity: 0, y: -8, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -8, scale: 0.98 }}
              transition={{ type: 'spring', stiffness: 500, damping: 35 }}
              className="mt-2 p-4 rounded-2xl bg-white/95 backdrop-blur-xl border border-accent-gray/50 shadow-lift space-y-4"
            >
              <div>
                <label className="text-xs font-semibold text-gray-600 uppercase tracking-wide">
                  Cuisine
                </label>
                <select
                  value={cuisine}
                  onChange={(e) => onCuisineChange(e.target.value)}
                  className="mt-1 w-full px-3 py-2.5 rounded-xl border border-accent-gray text-sm font-medium bg-white"
                >
                  {cuisineOptions.map((c) => (
                    <option key={c} value={c === 'All' ? '' : c}>
                      {c === 'All' || !c ? 'All cuisines' : c}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="text-xs font-semibold text-gray-600 uppercase tracking-wide flex items-center gap-1">
                  <IoShieldCheckmark className="w-3.5 h-3.5 text-primary-green" />
                  Min. allergy-friendly score
                </label>
                <input
                  type="range"
                  min="0"
                  max="100"
                  step="5"
                  value={minAllergyScore ?? 0}
                  onChange={(e) => onMinAllergyScoreChange(Number(e.target.value))}
                  className="mt-2 w-full accent-primary-green"
                />
                <p className="text-xs text-gray-500 mt-1">
                  {minAllergyScore > 0 ? `${minAllergyScore}% or higher` : 'Any score'}
                </p>
              </div>

              <label className="flex items-center gap-2 text-sm font-medium text-gray-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={allergyFriendlyOnly}
                  onChange={(e) => onAllergyFriendlyChange(e.target.checked)}
                  className="accent-primary-green rounded"
                />
                Allergy-friendly venues only
              </label>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    </div>
  );
};

export default FloatingMapSearch;

import React from 'react';
import { IoSearch } from 'react-icons/io5';
import { motion } from 'framer-motion';

const SearchBar = ({
  value,
  onChange,
  placeholder = 'Search restaurants, dishes, or cuisines...',
  onSubmit,
  className = '',
  size = 'md',
}) => {
  const sizes = {
    sm: 'py-2.5 pl-10 pr-4 text-sm',
    md: 'py-3.5 pl-12 pr-4 text-base',
    lg: 'py-4 pl-14 pr-5 text-lg',
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit?.(value);
  };

  return (
    <form onSubmit={handleSubmit} className={`relative ${className}`} role="search">
      <label htmlFor="search-input" className="sr-only">
        Search
      </label>
      <IoSearch
        className={`absolute left-4 top-1/2 -translate-y-1/2 text-primary-orange ${
          size === 'lg' ? 'w-6 h-6' : 'w-5 h-5'
        }`}
        aria-hidden
      />
      <motion.input
        id="search-input"
        type="search"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className={`w-full ${sizes[size]} rounded-2xl border-2 border-primary-gold/40 bg-white/95 shadow-soft focus:border-primary-orange focus:bg-white focus:outline-none transition-all`}
        whileFocus={{ scale: 1.01 }}
      />
    </form>
  );
};

export default SearchBar;

import React from 'react';
import { motion } from 'framer-motion';
import { IoStar, IoLocation, IoShieldCheckmark } from 'react-icons/io5';

const CarouselRestaurantCard = ({ restaurant, isSelected, onClick }) => {
  const score = restaurant.personalizedScore ?? restaurant.allergyScore;

  return (
    <motion.button
      type="button"
      onClick={onClick}
      layout
      whileTap={{ scale: 0.97 }}
      className={`flex-shrink-0 w-[280px] sm:w-[300px] text-left rounded-2xl overflow-hidden border-2 transition-shadow ${
        isSelected
          ? 'border-primary-orange shadow-lift ring-2 ring-primary-orange/30'
          : 'border-white/80 shadow-card hover:shadow-lift'
      }`}
      aria-pressed={isSelected}
    >
      <div className="relative h-32">
        <img
          src={restaurant.image}
          alt=""
          className="w-full h-full object-cover"
          loading="lazy"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent" />
        <span className="absolute top-2 right-2 flex items-center gap-0.5 px-2 py-0.5 rounded-full bg-white/90 text-xs font-bold text-primary-green">
          <IoShieldCheckmark aria-hidden />
          {score}%
        </span>
      </div>
      <div className="p-3 bg-white/95 backdrop-blur-sm">
        <h3 className="font-bold text-gray-900 truncate">{restaurant.name}</h3>
        <p className="text-xs text-gray-500">{restaurant.cuisine}</p>
        <div className="flex items-center gap-3 mt-1.5 text-xs text-gray-600">
          <span className="flex items-center gap-0.5 text-amber-600 font-semibold">
            <IoStar aria-hidden />
            {restaurant.rating?.toFixed(1)}
          </span>
          <span className="flex items-center gap-0.5 truncate">
            <IoLocation className="text-primary-green shrink-0" aria-hidden />
            {restaurant.distance || '—'}
          </span>
        </div>
      </div>
    </motion.button>
  );
};

export default CarouselRestaurantCard;

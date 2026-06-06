import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { IoStar, IoLocation, IoShieldCheckmark } from 'react-icons/io5';
import Badge from '../ui/Badge';

const RestaurantCard = ({ restaurant, onView, onSelect, compact = false }) => (
  <motion.article
    className={`group bg-white overflow-hidden shadow-card hover:shadow-lift transition-shadow duration-300 ${
      compact ? 'rounded-2xl flex flex-row' : 'rounded-3xl'
    }`}
    whileHover={{ y: compact ? 0 : -6 }}
    layout
  >
    <Link
      to={`/restaurants/${restaurant.id}/menu`}
      onClick={() => {
        onSelect?.();
        onView?.(restaurant);
      }}
      className={compact ? 'flex flex-1 min-w-0' : 'block'}
    >
      <div
        className={`relative overflow-hidden shrink-0 ${
          compact ? 'w-28 h-28 sm:w-32 sm:h-32' : 'h-48 w-full'
        }`}
      >
        <img
          src={restaurant.image}
          alt={`${restaurant.name} restaurant`}
          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
          loading="lazy"
        />
        <div className="absolute top-2 right-2 flex items-center gap-1 px-2 py-0.5 rounded-full bg-white/90 backdrop-blur-sm text-xs font-semibold text-primary-green shadow-soft">
          <IoShieldCheckmark aria-hidden />
          {restaurant.personalizedScore ?? restaurant.allergyScore}%
        </div>
      </div>

      <div className={compact ? 'p-3 flex-1 min-w-0' : 'p-5'}>
        <div className="flex items-start justify-between gap-2 mb-2">
          <div>
            <h3 className="text-lg font-bold text-gray-900 group-hover:text-primary-green transition-colors">
              {restaurant.name}
            </h3>
            <p className="text-sm text-accent-gray-dark">{restaurant.cuisine}</p>
          </div>
          <span className="text-sm font-medium text-gray-600">{restaurant.priceRange}</span>
        </div>

        <div className="flex items-center gap-3 text-sm text-gray-600 mb-3">
          <span className="flex items-center gap-1 text-amber-600 font-semibold">
            <IoStar className="w-4 h-4" aria-hidden />
            {restaurant.rating}
            <span className="text-gray-400 font-normal">({restaurant.reviews})</span>
          </span>
          <span className="flex items-center gap-1 truncate">
            <IoLocation className="w-4 h-4 text-primary-green shrink-0" aria-hidden />
            {restaurant.distance || restaurant.address}
          </span>
        </div>
        {restaurant.allergyFriendly && (
          <span className="text-xs font-semibold text-primary-green mb-2 inline-block">
            Allergy-friendly
          </span>
        )}

        <div className="flex flex-wrap gap-1.5">
          {restaurant.tags.slice(0, 2).map((tag) => (
            <Badge key={tag} variant="default">
              {tag}
            </Badge>
          ))}
        </div>
      </div>
    </Link>
  </motion.article>
);

export default RestaurantCard;

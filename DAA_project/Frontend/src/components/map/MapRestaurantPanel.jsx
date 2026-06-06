import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  IoStar,
  IoLocation,
  IoShieldCheckmark,
  IoNavigate,
  IoTime,
  IoClose,
} from 'react-icons/io5';
import Badge from '../ui/Badge';
import Button from '../ui/Button';
import { getDirectionsUrl } from '../../utils/geo';

const MapRestaurantPanel = ({ restaurant, onClose, onView }) => {
  if (!restaurant) return null;

  const score = restaurant.personalizedScore ?? restaurant.allergyScore;

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      className="glass-panel rounded-2xl p-4 shadow-lift border border-primary-gold/30"
      role="dialog"
      aria-label={`Details for ${restaurant.name}`}
    >
      <div className="flex items-start justify-between gap-2 mb-3">
        <div>
          <h3 className="text-lg font-bold text-gray-900">{restaurant.name}</h3>
          <p className="text-sm text-accent-gray-dark">{restaurant.cuisine}</p>
        </div>
        {onClose && (
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg hover:bg-accent-cream text-gray-500"
            aria-label="Close details"
          >
            <IoClose className="w-5 h-5" />
          </button>
        )}
      </div>

      <div className="flex flex-wrap gap-3 text-sm text-gray-600 mb-3">
        <span className="flex items-center gap-1 text-amber-600 font-semibold">
          <IoStar aria-hidden />
          {restaurant.rating?.toFixed(1)}
          {restaurant.reviews > 0 && (
            <span className="text-gray-400 font-normal">({restaurant.reviews})</span>
          )}
        </span>
        <span className="flex items-center gap-1">
          <IoShieldCheckmark className="text-primary-green" aria-hidden />
          {score}% {restaurant.allergyFriendly ? 'allergy-friendly' : 'safety score'}
        </span>
        {restaurant.distance && (
          <span className="flex items-center gap-1">
            <IoLocation className="text-primary-green" aria-hidden />
            {restaurant.distance}
          </span>
        )}
      </div>

      <p className="text-sm text-gray-600 mb-2 flex items-start gap-1.5">
        <IoLocation className="w-4 h-4 shrink-0 mt-0.5 text-primary-green" aria-hidden />
        {restaurant.address}
      </p>

      {restaurant.businessHours && (
        <p className="text-xs text-gray-500 mb-3 flex items-center gap-1.5">
          <IoTime aria-hidden />
          {restaurant.businessHours}
        </p>
      )}

      <div className="flex flex-wrap gap-1.5 mb-4">
        {(restaurant.tags || []).slice(0, 3).map((tag) => (
          <Badge key={tag} variant="default">
            {tag}
          </Badge>
        ))}
        {restaurant.allergyFriendly && (
          <Badge variant="primary">Allergy-Friendly</Badge>
        )}
      </div>

      <div className="flex flex-wrap gap-2">
        <Link
          to={`/restaurants/${restaurant.id}/menu`}
          onClick={() => onView?.(restaurant)}
          className="flex-1 min-w-[120px]"
        >
          <Button className="w-full" size="sm">
            View Menu
          </Button>
        </Link>
        {restaurant.lat != null && restaurant.lng != null && (
          <a
            href={getDirectionsUrl(restaurant.lat, restaurant.lng, restaurant.name)}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl border-2 border-primary-green text-primary-green font-semibold text-sm hover:bg-primary-green/10 transition-colors"
          >
            <IoNavigate aria-hidden />
            Directions
          </a>
        )}
      </div>
    </motion.div>
  );
};

export default MapRestaurantPanel;

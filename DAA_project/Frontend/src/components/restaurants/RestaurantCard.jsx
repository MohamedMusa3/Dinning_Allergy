import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { IoStar, IoLocation, IoShieldCheckmark } from 'react-icons/io5';
import Badge from '../ui/Badge';

const RestaurantCard = ({ restaurant, onView }) => (
  <motion.article
    className="group bg-white rounded-3xl overflow-hidden shadow-card hover:shadow-lift transition-shadow duration-300"
    whileHover={{ y: -6 }}
    layout
  >
    <Link
      to={`/restaurants/${restaurant.id}/menu`}
      onClick={() => onView?.(restaurant)}
      className="block"
    >
      <div className="relative h-48 overflow-hidden">
        <img
          src={restaurant.image}
          alt={`${restaurant.name} restaurant`}
          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
          loading="lazy"
        />
        <div className="absolute top-3 right-3 flex items-center gap-1 px-2.5 py-1 rounded-full bg-white/90 backdrop-blur-sm text-sm font-semibold text-primary-green shadow-soft">
          <IoShieldCheckmark aria-hidden />
          {restaurant.allergyScore}%
        </div>
      </div>

      <div className="p-5">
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
          <span className="flex items-center gap-1">
            <IoLocation className="w-4 h-4 text-primary-green" aria-hidden />
            {restaurant.distance}
          </span>
        </div>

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

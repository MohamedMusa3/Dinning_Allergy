import React, { useEffect, useState, useCallback } from 'react';
import { motion, useDragControls, useMotionValue, animate } from 'framer-motion';
import {
  IoStar,
  IoLocation,
  IoShieldCheckmark,
  IoNavigate,
  IoCall,
  IoGlobe,
  IoTime,
  IoClose,
} from 'react-icons/io5';
import { Link } from 'react-router-dom';
import { fetchMenuByRestaurantId } from '../../services/menuService';
import { getDirectionsUrl } from '../../utils/geo';
import MenuSheetItem from './MenuSheetItem';
import { Skeleton } from '../ui/Skeleton';
import Button from '../ui/Button';

/** Snap levels: closed → peek → expanded → full */
const SNAP_ORDER = ['closed', 'peek', 'expanded', 'full'];
const SNAP_HEIGHT = {
  closed: 0,
  peek: 280,
  expanded: '52vh',
  full: '88vh',
};

const RestaurantBottomSheet = ({
  restaurant,
  snap,
  onSnapChange,
  userAllergies = [],
  token,
  onViewRestaurant,
  mapTheme = 'light',
}) => {
  const dragControls = useDragControls();
  const y = useMotionValue(0);
  const [menuItems, setMenuItems] = useState([]);
  const [menuLoading, setMenuLoading] = useState(false);
  const [menuCategory, setMenuCategory] = useState('All');

  useEffect(() => {
    if (!restaurant?.id || snap === 'closed') {
      setMenuItems([]);
      return;
    }
    let cancelled = false;
    setMenuLoading(true);
    fetchMenuByRestaurantId(restaurant.id, { token })
      .then(({ items }) => {
        if (!cancelled) setMenuItems(items || []);
      })
      .finally(() => {
        if (!cancelled) setMenuLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [restaurant?.id, snap, token]);

  useEffect(() => {
    if (restaurant) onViewRestaurant?.(restaurant);
  }, [restaurant?.id, onViewRestaurant]); // eslint-disable-line react-hooks/exhaustive-deps

  const score = restaurant?.personalizedScore ?? restaurant?.allergyScore;

  const categories = ['All', ...new Set(menuItems.map((i) => i.category).filter(Boolean))];
  const filteredMenu =
    menuCategory === 'All'
      ? menuItems
      : menuItems.filter((i) => i.category === menuCategory);

  const handleDragEnd = useCallback(
    (_, info) => {
      const threshold = 60;
      const velocity = info.velocity.y;
      const offset = info.offset.y;
      const idx = SNAP_ORDER.indexOf(snap);

      if (offset > threshold || velocity > 400) {
        onSnapChange(SNAP_ORDER[Math.max(0, idx - 1)]);
      } else if (offset < -threshold || velocity < -400) {
        onSnapChange(SNAP_ORDER[Math.min(SNAP_ORDER.length - 1, idx + 1)]);
      }
      animate(y, 0, { type: 'spring', stiffness: 500, damping: 40 });
    },
    [snap, onSnapChange, y]
  );

  const closeSheet = () => onSnapChange('closed');

  if (!restaurant && snap === 'closed') return null;

  const height = SNAP_HEIGHT[snap] ?? 0;
  const isDark = mapTheme === 'dark';

  return (
    <motion.div
      className={`fixed left-0 right-0 bottom-0 z-[50] flex flex-col rounded-t-3xl shadow-[0_-8px_40px_rgba(0,0,0,0.15)] border-t ${
        isDark
          ? 'bg-gray-900/95 border-gray-700 text-white'
          : 'bg-white/95 border-accent-gray/50 text-gray-900'
      } backdrop-blur-2xl`}
      initial={false}
      animate={{ height: snap === 'closed' ? 0 : height }}
      transition={{ type: 'spring', stiffness: 420, damping: 38 }}
      style={{ pointerEvents: snap === 'closed' ? 'none' : 'auto' }}
    >
      {snap !== 'closed' && restaurant && (
        <motion.div
          drag="y"
          dragControls={dragControls}
          dragListener={false}
          dragConstraints={{ top: 0, bottom: 0 }}
          dragElastic={0.15}
          style={{ y }}
          onDragEnd={handleDragEnd}
          className="flex flex-col min-h-0 flex-1 overflow-hidden"
        >
          <div
            className="flex justify-center pt-3 pb-1 cursor-grab active:cursor-grabbing shrink-0"
            onPointerDown={(e) => dragControls.start(e)}
            aria-label="Drag to resize panel"
          >
            <div
              className={`w-10 h-1 rounded-full ${
                isDark ? 'bg-gray-600' : 'bg-gray-300'
              }`}
            />
          </div>

          <div className="flex items-center justify-between px-4 pb-2 shrink-0">
            <span className="text-xs font-semibold uppercase tracking-wide opacity-60">
              {snap === 'peek' ? 'Swipe up for menu' : 'Restaurant details'}
            </span>
            <button
              type="button"
              onClick={closeSheet}
              className={`p-2 rounded-full ${isDark ? 'hover:bg-gray-800' : 'hover:bg-gray-100'}`}
              aria-label="Close panel"
            >
              <IoClose className="w-5 h-5" />
            </button>
          </div>

          <div className="overflow-y-auto flex-1 overscroll-contain px-4 pb-8">
            <div className="relative h-40 rounded-2xl overflow-hidden mb-4 shrink-0">
              <img
                src={restaurant.image}
                alt=""
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent" />
              <div className="absolute bottom-3 left-3 right-3">
                <h2 className="text-xl font-bold text-white">{restaurant.name}</h2>
                <p className="text-white/90 text-sm">{restaurant.cuisine}</p>
              </div>
            </div>

            <div className="flex flex-wrap gap-2 mb-4">
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-primary-green/15 text-primary-green text-sm font-semibold">
                <IoStar className="text-amber-500" />
                {restaurant.rating?.toFixed(1)}
                {restaurant.reviews > 0 && (
                  <span className="font-normal opacity-70">({restaurant.reviews})</span>
                )}
              </span>
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-primary-green/15 text-primary-green text-sm font-semibold">
                <IoShieldCheckmark />
                {score}% safe
              </span>
              {restaurant.distance && (
                <span
                  className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-sm font-medium ${
                    isDark ? 'bg-gray-800' : 'bg-gray-100'
                  }`}
                >
                  <IoLocation className="text-primary-green" />
                  {restaurant.distance}
                </span>
              )}
            </div>

            <div className="flex flex-wrap gap-2 mb-4">
              {restaurant.lat != null && (
                <a
                  href={getDirectionsUrl(restaurant.lat, restaurant.lng)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-primary-green text-white text-sm font-semibold"
                >
                  <IoNavigate />
                  Directions
                </a>
              )}
              {restaurant.phone && (
                <a
                  href={`tel:${restaurant.phone.replace(/\D/g, '')}`}
                  className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-semibold border ${
                    isDark ? 'border-gray-600' : 'border-accent-gray'
                  }`}
                >
                  <IoCall />
                  Call
                </a>
              )}
              <Link to={`/restaurants/${restaurant.id}/menu`}>
                <Button size="sm" variant="secondary">
                  Full menu page
                </Button>
              </Link>
            </div>

            {(snap === 'expanded' || snap === 'full') && (
              <div className={`space-y-3 text-sm ${isDark ? 'text-gray-300' : 'text-gray-600'}`}>
                <p className="flex items-start gap-2">
                  <IoLocation className="shrink-0 mt-0.5 text-primary-green" />
                  {restaurant.address}
                </p>
                {restaurant.businessHours && (
                  <p className="flex items-start gap-2">
                    <IoTime className="shrink-0 mt-0.5" />
                    {restaurant.businessHours}
                  </p>
                )}
                {restaurant.phone && (
                  <p className="flex items-center gap-2">
                    <IoCall />
                    {restaurant.phone}
                  </p>
                )}
                {restaurant.website && (
                  <a
                    href={restaurant.website}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-2 text-primary-green font-medium hover:underline"
                  >
                    <IoGlobe />
                    Website
                  </a>
                )}
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {restaurant.tags?.map((tag) => (
                    <span
                      key={tag}
                      className={`px-2 py-0.5 rounded-full text-xs font-medium ${
                        isDark ? 'bg-gray-800' : 'bg-primary-bisque'
                      }`}
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {(snap === 'expanded' || snap === 'full') && (
              <div className="mt-6">
                <h3 className="text-lg font-bold mb-3">Menu</h3>
                {userAllergies.length > 0 && (
                  <p className="text-xs mb-3 opacity-70">
                    Personalized for your allergies — green safe, yellow caution, red unsafe
                  </p>
                )}
                <div className="flex flex-wrap gap-2 mb-4">
                  {categories.map((cat) => (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setMenuCategory(cat)}
                      className={`px-3 py-1.5 rounded-full text-xs font-semibold transition-colors ${
                        menuCategory === cat
                          ? 'bg-primary-green text-white'
                          : isDark
                          ? 'bg-gray-800'
                          : 'bg-gray-100'
                      }`}
                    >
                      {cat}
                    </button>
                  ))}
                </div>
                {menuLoading ? (
                  <div className="space-y-3">
                    {[1, 2, 3].map((i) => (
                      <Skeleton key={i} className="h-20 w-full rounded-2xl" />
                    ))}
                  </div>
                ) : (
                  <div className="space-y-3">
                    {filteredMenu.map((item) => (
                      <MenuSheetItem
                        key={item.id}
                        item={item}
                        userAllergies={userAllergies}
                      />
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        </motion.div>
      )}
    </motion.div>
  );
};

export default RestaurantBottomSheet;

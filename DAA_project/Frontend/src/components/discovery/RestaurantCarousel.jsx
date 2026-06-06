import React, { useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import CarouselRestaurantCard from './CarouselRestaurantCard';
import { Skeleton } from '../ui/Skeleton';

const RestaurantCarousel = ({
  restaurants,
  selectedId,
  onSelect,
  loading,
  bottomOffset = 24,
}) => {
  const scrollRef = useRef(null);
  const cardRefs = useRef({});

  useEffect(() => {
    if (!selectedId || !scrollRef.current) return;
    const el = cardRefs.current[selectedId];
    if (el) {
      el.scrollIntoView({
        behavior: 'smooth',
        block: 'nearest',
        inline: 'center',
      });
    }
  }, [selectedId]);

  if (loading) {
    return (
      <div
        className="absolute left-0 right-0 z-[40] px-4 flex gap-3 overflow-hidden pointer-events-none"
        style={{ bottom: bottomOffset }}
      >
        {[1, 2, 3].map((i) => (
          <Skeleton key={i} className="w-[280px] h-[180px] shrink-0 rounded-2xl" />
        ))}
      </div>
    );
  }

  if (!restaurants.length) return null;

  return (
    <motion.div
      initial={{ opacity: 0, y: 40 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ type: 'spring', stiffness: 380, damping: 32 }}
      className="absolute left-0 right-0 z-[40]"
      style={{ bottom: bottomOffset }}
    >
      <div
        ref={scrollRef}
        className="flex gap-3 overflow-x-auto px-4 pb-2 snap-x snap-mandatory scrollbar-hide"
        style={{ WebkitOverflowScrolling: 'touch' }}
        role="list"
        aria-label="Restaurant carousel"
      >
        {restaurants.map((r) => (
          <div
            key={r.id}
            ref={(el) => {
              cardRefs.current[r.id] = el;
            }}
            className="snap-center"
            role="listitem"
          >
            <CarouselRestaurantCard
              restaurant={r}
              isSelected={r.id === selectedId}
              onClick={() => onSelect(r.id)}
            />
          </div>
        ))}
      </div>
    </motion.div>
  );
};

export default RestaurantCarousel;

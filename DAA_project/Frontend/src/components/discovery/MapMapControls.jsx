import React from 'react';
import { motion } from 'framer-motion';
import { IoLocate, IoMoon, IoSunny, IoNavigate } from 'react-icons/io5';

const MapMapControls = ({
  onLocate,
  mapTheme,
  onToggleTheme,
  onDirections,
  hasSelection,
}) => (
  <div className="absolute right-3 top-36 sm:top-40 z-[30] flex flex-col gap-2">
    <motion.button
      type="button"
      whileTap={{ scale: 0.92 }}
      onClick={onLocate}
      className="w-11 h-11 flex items-center justify-center rounded-full bg-white/90 backdrop-blur-md shadow-lift border border-white/80 text-primary-green hover:bg-white"
      aria-label="Center on my location"
    >
      <IoLocate className="w-5 h-5" />
    </motion.button>

    <motion.button
      type="button"
      whileTap={{ scale: 0.92 }}
      onClick={onToggleTheme}
      className="w-11 h-11 flex items-center justify-center rounded-full bg-white/90 backdrop-blur-md shadow-lift border border-white/80 text-gray-700 hover:bg-white"
      aria-label={mapTheme === 'dark' ? 'Light map' : 'Dark map'}
    >
      {mapTheme === 'dark' ? (
        <IoSunny className="w-5 h-5" />
      ) : (
        <IoMoon className="w-5 h-5" />
      )}
    </motion.button>

    {hasSelection && (
      <motion.button
        type="button"
        initial={{ opacity: 0, scale: 0.8 }}
        animate={{ opacity: 1, scale: 1 }}
        whileTap={{ scale: 0.92 }}
        onClick={onDirections}
        className="w-11 h-11 flex items-center justify-center rounded-full bg-primary-green text-white shadow-lift"
        aria-label="Get directions"
      >
        <IoNavigate className="w-5 h-5" />
      </motion.button>
    )}
  </div>
);

export default MapMapControls;

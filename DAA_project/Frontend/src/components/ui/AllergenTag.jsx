import React from 'react';
import { motion } from 'framer-motion';
import AllergenIcon from '../icons/AllergenIcon';

const AllergenTag = ({ label, selected, onClick }) => (
  <motion.button
    type="button"
    onClick={onClick}
    className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-sm font-medium border-2 transition-colors ${
      selected
        ? 'bg-primary-green text-white border-primary-green shadow-soft'
        : 'bg-white text-accent-gray-dark border-primary-gold/60 hover:border-primary-orange hover:text-primary-orange-dark'
    }`}
    whileHover={{ scale: 1.05 }}
    whileTap={{ scale: 0.95 }}
    aria-pressed={selected}
  >
    <AllergenIcon
      name={label}
      className={`w-4 h-4 shrink-0 ${selected ? 'text-white' : 'text-primary-orange'}`}
    />
    {label}
  </motion.button>
);

export default AllergenTag;

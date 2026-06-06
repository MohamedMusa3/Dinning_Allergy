import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { IoChevronDown, IoChevronUp, IoWarning } from 'react-icons/io5';
import Badge from '../ui/Badge';
import ConfidenceBadge from '../menu/ConfidenceBadge';
import { analyzeMenuItem, STATUS_LABELS } from '../../utils/allergyAnalysis';

const statusToRisk = { safe: 'low', potential: 'medium', unsafe: 'high' };

const MenuSheetItem = ({ item, userAllergies = [] }) => {
  const [open, setOpen] = useState(false);
  const analysis = analyzeMenuItem(item, userAllergies);
  const displayRisk = analysis.personalized ? statusToRisk[analysis.status] : item.riskLevel;

  return (
    <div
      className={`rounded-2xl border overflow-hidden ${
        analysis.status === 'unsafe'
          ? 'border-red-200 bg-red-50/50'
          : analysis.status === 'potential'
          ? 'border-primary-orange/30 bg-white'
          : 'border-accent-gray/40 bg-white'
      }`}
    >
      <button
        type="button"
        onClick={() => setOpen(!open)}
        className="w-full flex items-center gap-3 p-3 text-left"
      >
        <img
          src={item.image}
          alt=""
          className="w-14 h-14 rounded-xl object-cover shrink-0"
          loading="lazy"
        />
        <div className="flex-1 min-w-0">
          <p className="font-semibold text-gray-900 text-sm truncate">{item.name}</p>
          <p className="text-xs text-gray-500">{item.category} · ${item.price?.toFixed(2)}</p>
          <div className="flex flex-wrap gap-1 mt-1">
            <Badge risk={displayRisk} />
            {analysis.personalized && (
              <span className="text-[10px] font-bold uppercase text-gray-600">
                {STATUS_LABELS[analysis.status]}
              </span>
            )}
          </div>
        </div>
        {open ? <IoChevronUp /> : <IoChevronDown />}
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="px-3 pb-3 border-t border-accent-gray/30"
          >
            {analysis.warnings[0] && (
              <p className="flex gap-1 text-xs text-risk-high py-2">
                <IoWarning className="shrink-0" />
                {analysis.warnings[0]}
              </p>
            )}
            <p className="text-xs text-gray-600 mb-2">{item.description}</p>
            <ConfidenceBadge level={analysis.confidence} className="mb-2" />
            <div className="flex flex-wrap gap-1">
              {item.ingredients?.map((ing) => {
                const hit = analysis.matchedIngredients.some(
                  (m) => m.toLowerCase() === ing.toLowerCase()
                );
                return (
                  <span
                    key={ing}
                    className={`px-2 py-0.5 rounded-md text-[10px] font-medium ${
                      hit ? 'bg-red-200 text-risk-high' : 'bg-primary-bisque text-gray-700'
                    }`}
                  >
                    {ing}
                  </span>
                );
              })}
            </div>
            {item.calories != null && (
              <p className="text-xs text-gray-500 mt-2">{item.calories} cal</p>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default MenuSheetItem;

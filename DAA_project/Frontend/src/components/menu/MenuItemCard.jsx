import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { IoChevronDown, IoChevronUp, IoFlame, IoWarning } from 'react-icons/io5';
import Badge from '../ui/Badge';
import ConfidenceBadge from './ConfidenceBadge';
import { analyzeMenuItem, STATUS_LABELS } from '../../utils/allergyAnalysis';

const statusToRisk = {
  safe: 'low',
  potential: 'medium',
  unsafe: 'high',
};

const MenuItemCard = ({ item, userAllergies = [] }) => {
  const [expanded, setExpanded] = useState(false);

  const analysis = useMemo(
    () => analyzeMenuItem(item, userAllergies),
    [item, userAllergies]
  );

  const displayRisk = analysis.personalized
    ? statusToRisk[analysis.status]
    : item.riskLevel;

  const isUnsafeIngredient = (ing) =>
    analysis.matchedIngredients.some(
      (m) => m.toLowerCase() === ing.toLowerCase() || ing.toLowerCase().includes(m.toLowerCase())
    );

  return (
    <motion.article
      className={`bg-white rounded-3xl overflow-hidden shadow-card border ${
        analysis.status === 'unsafe'
          ? 'border-red-200'
          : analysis.status === 'potential'
          ? 'border-primary-orange/40'
          : 'border-accent-gray/30'
      }`}
      layout
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
    >
      {analysis.warnings.length > 0 && (
        <div
          className={`px-5 py-3 flex items-start gap-2 text-sm font-medium ${
            analysis.status === 'unsafe'
              ? 'bg-red-50 text-risk-high'
              : 'bg-primary-orange/10 text-primary-orange-dark'
          }`}
          role="alert"
        >
          <IoWarning className="w-5 h-5 shrink-0 mt-0.5" aria-hidden />
          <div>
            {analysis.warnings.map((w) => (
              <p key={w}>{w}</p>
            ))}
          </div>
        </div>
      )}

      <div className="flex flex-col sm:flex-row">
        <div className="sm:w-40 h-40 sm:h-auto shrink-0">
          <img
            src={item.image}
            alt={item.name}
            className="w-full h-full object-cover"
            loading="lazy"
          />
        </div>

        <div className="flex-1 p-5">
          <div className="flex items-start justify-between gap-3 mb-2">
            <div>
              <span className="text-xs font-semibold text-primary-green uppercase tracking-wide">
                {item.category}
              </span>
              <h3 className="text-lg font-bold text-gray-900 mt-0.5">{item.name}</h3>
            </div>
            <div className="text-right shrink-0 space-y-1">
              <p className="text-lg font-bold text-primary-green">${item.price.toFixed(2)}</p>
              <Badge risk={displayRisk} />
              {analysis.personalized && (
                <p className="text-xs font-semibold text-gray-600">
                  {STATUS_LABELS[analysis.status]}
                </p>
              )}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 mb-3">
            <ConfidenceBadge level={analysis.confidence} />
            {analysis.matchedAllergies.length > 0 && (
              <span className="text-xs font-semibold text-risk-high">
                Matches: {analysis.matchedAllergies.join(', ')}
              </span>
            )}
          </div>

          <p className="text-sm text-gray-600 mb-3 line-clamp-2">{item.description}</p>

          <div className="flex flex-wrap gap-1.5 mb-3">
            {item.allergens.length === 0 ? (
              <Badge variant="primary">No major allergens listed</Badge>
            ) : (
              item.allergens.map((a) => {
                const isMatch = analysis.matchedAllergies.some(
                  (m) => m.toLowerCase() === a.toLowerCase()
                );
                return (
                  <Badge
                    key={a}
                    variant={isMatch ? 'primary' : 'outline'}
                    className={isMatch ? 'bg-risk-high text-white border-risk-high' : ''}
                  >
                    Contains {a}
                  </Badge>
                );
              })
            )}
          </div>

          <button
            type="button"
            onClick={() => setExpanded(!expanded)}
            className="flex items-center gap-1 text-sm font-semibold text-primary-green hover:text-primary-green-dark transition-colors"
            aria-expanded={expanded}
          >
            {expanded ? (
              <>
                <IoChevronUp aria-hidden /> Hide details
              </>
            ) : (
              <>
                <IoChevronDown aria-hidden /> View ingredients & nutrition
              </>
            )}
          </button>

          <AnimatePresence>
            {expanded && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: 'auto', opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                className="overflow-hidden"
              >
                <div className="mt-4 pt-4 border-t border-accent-gray space-y-3">
                  <div>
                    <h4 className="text-xs font-semibold text-gray-500 uppercase mb-2">
                      Ingredients
                    </h4>
                    <div className="flex flex-wrap gap-1.5">
                      {item.ingredients.map((ing) => (
                        <span
                          key={ing}
                          className={`px-2.5 py-1 rounded-lg text-xs font-medium border ${
                            isUnsafeIngredient(ing)
                              ? 'bg-red-100 text-risk-high border-red-300 ring-1 ring-red-400'
                              : 'bg-primary-bisque text-accent-gray-dark border-primary-gold/30'
                          }`}
                        >
                          {ing}
                        </span>
                      ))}
                    </div>
                  </div>
                  {item.calories != null && (
                    <p className="flex items-center gap-1.5 text-sm text-gray-600">
                      <IoFlame className="w-4 h-4 text-risk-medium" aria-hidden />
                      {item.calories} calories
                    </p>
                  )}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </motion.article>
  );
};

export default MenuItemCard;

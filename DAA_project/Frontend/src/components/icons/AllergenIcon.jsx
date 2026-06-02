import React from 'react';
import {
  IoNutrition,
  IoLeaf,
  IoCafe,
  IoFish,
  IoFlower,
  IoEllipse,
  IoWarning,
} from 'react-icons/io5';

const ALLERGEN_ICON_MAP = {
  Peanuts: IoNutrition,
  'Tree Nuts': IoLeaf,
  Milk: IoCafe,
  Eggs: IoEllipse,
  Wheat: IoLeaf,
  Soy: IoNutrition,
  Fish: IoFish,
  Shellfish: IoFish,
  Sesame: IoFlower,
};

const AllergenIcon = ({ name, className = 'w-5 h-5', ...props }) => {
  const Icon = ALLERGEN_ICON_MAP[name] || IoWarning;
  return <Icon className={className} aria-hidden {...props} />;
};

export default AllergenIcon;

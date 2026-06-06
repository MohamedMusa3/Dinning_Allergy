import React from 'react';
import { IoList, IoMap, IoGrid } from 'react-icons/io5';

const MODES = [
  { value: 'list', label: 'List', icon: IoList },
  { value: 'map', label: 'Map', icon: IoMap },
  { value: 'split', label: 'Split', icon: IoGrid },
];

const ViewModeToggle = ({ value, onChange }) => (
  <div
    className="inline-flex p-1 rounded-xl bg-white border-2 border-accent-gray"
    role="group"
    aria-label="View mode"
  >
    {MODES.map(({ value: mode, label, icon: Icon }) => (
      <button
        key={mode}
        type="button"
        onClick={() => onChange(mode)}
        className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-semibold transition-colors ${
          value === mode
            ? 'bg-primary-green text-white shadow-soft'
            : 'text-gray-600 hover:bg-accent-cream'
        }`}
        aria-pressed={value === mode}
      >
        <Icon className="w-4 h-4" aria-hidden />
        <span className="hidden sm:inline">{label}</span>
      </button>
    ))}
  </div>
);

export default ViewModeToggle;

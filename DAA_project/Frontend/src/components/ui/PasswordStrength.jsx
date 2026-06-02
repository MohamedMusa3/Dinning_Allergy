import React from 'react';
import { getPasswordStrength } from '../../utils/validation';

const PasswordStrength = ({ password }) => {
  const { score, label, color } = getPasswordStrength(password);

  if (!password) return null;

  return (
    <div className="mt-2 space-y-1.5" aria-live="polite">
      <div className="flex gap-1">
        {[1, 2, 3, 4, 5].map((i) => (
          <div
            key={i}
            className={`h-1.5 flex-1 rounded-full transition-colors duration-300 ${
              i <= score ? color : 'bg-accent-gray'
            }`}
          />
        ))}
      </div>
      {label && (
        <p className="text-xs font-medium text-accent-gray-dark">
          Password strength: <span className="text-gray-700">{label}</span>
        </p>
      )}
    </div>
  );
};

export default PasswordStrength;

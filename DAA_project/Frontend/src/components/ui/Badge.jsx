import React from 'react';
import { IoCheckmarkCircle, IoWarning, IoCloseCircle } from 'react-icons/io5';

const riskStyles = {
  low: 'bg-primary-green/15 text-primary-green border-primary-green/30',
  medium: 'bg-primary-orange/15 text-primary-orange-dark border-primary-orange/40',
  high: 'bg-red-100 text-risk-high border-red-200',
};

const Badge = ({ children, variant = 'default', risk, className = '' }) => {
  if (risk) {
    return (
      <span
        className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold border capitalize ${riskStyles[risk]} ${className}`}
      >
        {risk === 'low' && <IoCheckmarkCircle className="w-3.5 h-3.5" aria-hidden />}
        {risk === 'medium' && <IoWarning className="w-3.5 h-3.5" aria-hidden />}
        {risk === 'high' && <IoCloseCircle className="w-3.5 h-3.5" aria-hidden />}
        {risk === 'low' ? 'Safe' : risk === 'medium' ? 'Caution' : 'High Risk'}
      </span>
    );
  }

  const variants = {
    default: 'bg-primary-gold/25 text-primary-green-dark border-primary-gold/50',
    primary: 'bg-primary-green text-white border-primary-green',
    outline: 'bg-white text-primary-green border-primary-orange/40',
  };

  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${variants[variant]} ${className}`}
    >
      {children}
    </span>
  );
};

export default Badge;

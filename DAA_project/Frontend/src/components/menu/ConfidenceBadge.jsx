import React from 'react';
import { IoInformationCircle, IoCheckmarkCircle, IoHelpCircle } from 'react-icons/io5';

const styles = {
  high: 'bg-primary-green/10 text-primary-green border-primary-green/30',
  medium: 'bg-primary-orange/10 text-primary-orange-dark border-primary-orange/30',
  low: 'bg-red-50 text-risk-high border-red-200',
};

const labels = {
  high: 'Verified ingredients',
  medium: 'Partial data',
  low: 'Low confidence',
};

const icons = {
  high: IoCheckmarkCircle,
  medium: IoInformationCircle,
  low: IoHelpCircle,
};

const ConfidenceBadge = ({ level = 'medium', className = '' }) => {
  const Icon = icons[level] || IoInformationCircle;
  return (
    <span
      className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-semibold border ${styles[level]} ${className}`}
      title={labels[level]}
    >
      <Icon className="w-3.5 h-3.5" aria-hidden />
      {labels[level]}
    </span>
  );
};

export default ConfidenceBadge;

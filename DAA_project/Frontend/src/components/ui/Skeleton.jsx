import React from 'react';

export const Skeleton = ({ className = '' }) => (
  <div
    className={`animate-pulse bg-gradient-to-r from-accent-gray via-accent-cream to-accent-gray bg-[length:200%_100%] animate-shimmer rounded-xl ${className}`}
    aria-hidden="true"
  />
);

export const RestaurantCardSkeleton = () => (
  <div className="bg-white rounded-3xl overflow-hidden shadow-card">
    <Skeleton className="h-48 w-full rounded-none" />
    <div className="p-5 space-y-3">
      <Skeleton className="h-6 w-3/4" />
      <Skeleton className="h-4 w-1/2" />
      <div className="flex gap-2">
        <Skeleton className="h-6 w-16 rounded-full" />
        <Skeleton className="h-6 w-20 rounded-full" />
      </div>
    </div>
  </div>
);

export default Skeleton;

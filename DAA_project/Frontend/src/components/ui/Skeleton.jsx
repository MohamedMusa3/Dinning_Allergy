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

export const MenuItemCardSkeleton = () => (
  <div className="bg-white rounded-3xl overflow-hidden shadow-card p-5">
    <div className="flex gap-4">
      <Skeleton className="w-32 h-32 shrink-0 rounded-2xl" />
      <div className="flex-1 space-y-3">
        <Skeleton className="h-6 w-2/3" />
        <Skeleton className="h-4 w-full" />
        <Skeleton className="h-4 w-4/5" />
        <Skeleton className="h-8 w-24 rounded-full" />
      </div>
    </div>
  </div>
);

export default Skeleton;

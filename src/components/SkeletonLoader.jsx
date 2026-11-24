import React from 'react';

export const SkeletonLoader = () => {
  return (
    <div className="w-full space-y-8 animate-pulse">
      {/* Search Bar Skeleton */}
      <div className="w-full max-w-2xl mx-auto h-13 rounded-2xl glass-panel bg-white/10 dark:bg-white/5" />

      {/* Hero Weather Card Skeleton */}
      <div className="w-full h-72 rounded-3xl glass-panel p-8 flex flex-col justify-between">
        <div className="flex justify-between items-start">
          <div className="space-y-3">
            <div className="h-8 w-48 rounded-xl bg-white/10 dark:bg-white/5" />
            <div className="h-4 w-32 rounded-lg bg-white/10 dark:bg-white/5" />
            <div className="h-4 w-64 rounded-lg bg-white/10 dark:bg-white/5" />
          </div>
          <div className="w-28 h-28 rounded-3xl bg-white/10 dark:bg-white/5" />
        </div>
        <div className="flex gap-4">
          <div className="h-9 w-28 rounded-xl bg-white/10 dark:bg-white/5" />
          <div className="h-9 w-24 rounded-xl bg-white/10 dark:bg-white/5" />
          <div className="h-9 w-24 rounded-xl bg-white/10 dark:bg-white/5" />
        </div>
      </div>

      {/* Weather Details Grid Skeleton */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {Array.from({ length: 8 }).map((_, i) => (
          <div key={i} className="h-32 rounded-2xl glass-card p-5 bg-white/10 dark:bg-white/5" />
        ))}
      </div>

      {/* Forecast Section Skeletons */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="h-64 rounded-2xl glass-card bg-white/10 dark:bg-white/5" />
        <div className="h-64 rounded-2xl glass-card bg-white/10 dark:bg-white/5" />
      </div>
    </div>
  );
};

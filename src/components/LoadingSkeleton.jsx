import React from 'react';

const LoadingSkeleton = () => {
  return (
    <div className="space-y-4 animate-pulse">
      <div className="h-32 bg-slate-200 dark:bg-slate-800 rounded-3xl w-full"></div>
      <div className="space-y-3">
        <div className="h-24 bg-slate-200 dark:bg-slate-800 rounded-2xl w-full"></div>
        <div className="h-24 bg-slate-200 dark:bg-slate-800 rounded-2xl w-full"></div>
        <div className="h-24 bg-slate-200 dark:bg-slate-800 rounded-2xl w-full"></div>
      </div>
    </div>
  );
};

export default LoadingSkeleton;

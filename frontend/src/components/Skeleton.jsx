import React from 'react';

// Card skeleton for dashboard stats
export const StatCardSkeleton = () => (
  <div className="bg-white rounded-xl p-5 border border-slate-100 shadow-sm animate-pulse">
    <div className="flex items-center justify-between">
      <div className="space-y-2">
        <div className="h-4 w-20 bg-slate-200 rounded"></div>
        <div className="h-7 w-12 bg-slate-200 rounded"></div>
      </div>
      <div className="w-12 h-12 bg-slate-100 rounded-xl"></div>
    </div>
  </div>
);

// Job card skeleton for jobs list
export const JobCardSkeleton = () => (
  <div className="bg-white rounded-xl p-5 border border-slate-100 shadow-sm animate-pulse space-y-4">
    <div className="flex items-start justify-between">
      <div className="space-y-2">
        <div className="h-5 w-40 bg-slate-200 rounded"></div>
        <div className="h-4 w-28 bg-slate-100 rounded"></div>
      </div>
      <div className="h-7 w-20 bg-slate-200 rounded-full"></div>
    </div>
    <div className="flex gap-4 pt-2">
      <div className="h-4 w-24 bg-slate-100 rounded"></div>
      <div className="h-4 w-20 bg-slate-100 rounded"></div>
    </div>
    <div className="pt-2 flex justify-between items-center border-t border-slate-50">
      <div className="h-4 w-32 bg-slate-100 rounded"></div>
      <div className="flex gap-2">
        <div className="h-8 w-8 bg-slate-100 rounded-lg"></div>
        <div className="h-8 w-8 bg-slate-100 rounded-lg"></div>
      </div>
    </div>
  </div>
);

// Chart container skeleton
export const ChartSkeleton = () => (
  <div className="bg-white rounded-xl p-6 border border-slate-100 shadow-sm animate-pulse">
    <div className="h-5 w-36 bg-slate-200 rounded mb-6"></div>
    <div className="h-64 w-full bg-slate-50 rounded-lg flex items-center justify-center">
      <div className="h-4 w-24 bg-slate-200 rounded"></div>
    </div>
  </div>
);

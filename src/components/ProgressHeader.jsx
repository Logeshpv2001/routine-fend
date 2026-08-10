import React from 'react';
import { Flame, Trophy } from 'lucide-react';

const ProgressHeader = ({ summary, streaks }) => {
  const { completed = 0, total = 0, completionPercentage = 0 } = summary || {};
  const { currentStreak = 0, bestStreak = 0 } = streaks || {};

  return (
    <div className="bg-gradient-to-br from-slate-900 to-slate-800 text-white rounded-3xl p-5 shadow-lg border border-slate-700 space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <span className="text-xs uppercase tracking-wider font-semibold text-emerald-400">Today's Progress</span>
          <h2 className="text-2xl font-bold mt-0.5">
            {completed} <span className="text-slate-400 text-lg font-normal">/ {total} tasks completed</span>
          </h2>
        </div>
        <div className="text-right">
          <span className="text-2xl font-black text-emerald-400">{completionPercentage}%</span>
          <p className="text-[10px] text-slate-400 uppercase font-medium">Complete</p>
        </div>
      </div>

      {/* Progress Bar */}
      <div className="w-full bg-slate-700/80 rounded-full h-3 overflow-hidden p-0.5 border border-slate-600">
        <div
          className="bg-gradient-to-r from-emerald-500 to-teal-400 h-full rounded-full transition-all duration-500 ease-out"
          style={{ width: `${Math.min(100, Math.max(0, completionPercentage))}%` }}
        />
      </div>

      {/* Streak Badge Pills */}
      <div className="flex items-center gap-3 pt-1 border-t border-slate-700/60">
        <div className="flex items-center gap-1.5 px-3 py-1 rounded-xl bg-amber-500/10 text-amber-400 border border-amber-500/20 text-xs font-semibold">
          <Flame className="w-4 h-4 text-amber-400 fill-amber-400/20" />
          <span>Current Streak: {currentStreak} {currentStreak === 1 ? 'day' : 'days'}</span>
        </div>

        <div className="flex items-center gap-1.5 px-3 py-1 rounded-xl bg-purple-500/10 text-purple-300 border border-purple-500/20 text-xs font-semibold">
          <Trophy className="w-4 h-4 text-purple-300" />
          <span>Best Streak: {bestStreak} {bestStreak === 1 ? 'day' : 'days'}</span>
        </div>
      </div>
    </div>
  );
};

export default ProgressHeader;

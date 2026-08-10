import React, { useState, useEffect } from 'react';
import { getDateRangeStatsApi } from '../services/api';
import LoadingSkeleton from '../components/LoadingSkeleton';
import { Award, CheckCircle2, TrendingUp, Sparkles, ChevronLeft, ChevronRight } from 'lucide-react';

const WeeklyReview = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  // Reflection notes saved locally
  const [wellNote, setWellNote] = useState(() => localStorage.getItem('weekly_well') || '');
  const [wrongNote, setWrongNote] = useState(() => localStorage.getItem('weekly_wrong') || '');
  const [nextNote, setNextNote] = useState(() => localStorage.getItem('weekly_next') || '');
  const [savedStatus, setSavedStatus] = useState(false);

  useEffect(() => {
    const fetchWeeklyStats = async () => {
      setLoading(true);
      try {
        const res = await getDateRangeStatsApi({ range: '7days' });
        if (res.success) {
          setStats(res.data);
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchWeeklyStats();
  }, []);

  const handleSaveNotes = (e) => {
    e.preventDefault();
    localStorage.setItem('weekly_well', wellNote);
    localStorage.setItem('weekly_wrong', wrongNote);
    localStorage.setItem('weekly_next', nextNote);
    setSavedStatus(true);
    setTimeout(() => setSavedStatus(false), 2000);
  };

  const { totals = {}, bestDay, worstDay, streaks = {}, startDate, endDate } = stats || {};

  return (
    <div className="space-y-4 max-w-3xl mx-auto p-4 pb-20">
      <div>
        <h1 className="text-2xl font-black text-slate-800 dark:text-slate-100 flex items-center gap-2">
          <Award className="w-7 h-7 text-amber-500" />
          <span>Weekly Review</span>
        </h1>
        <p className="text-xs text-slate-500 dark:text-slate-400">
          Week: <span className="font-semibold text-slate-700 dark:text-slate-200">{startDate} – {endDate}</span>
        </p>
      </div>

      {loading ? (
        <LoadingSkeleton />
      ) : (
        <div className="space-y-4">
          {/* Summary Banner */}
          <div className="bg-gradient-to-br from-slate-900 to-slate-800 text-white rounded-3xl p-5 border border-slate-700 shadow-lg space-y-4">
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-center">
              <div>
                <span className="text-[10px] uppercase text-slate-400 font-bold">Total Tasks</span>
                <div className="text-2xl font-black">{totals.totalTasks || 0}</div>
              </div>
              <div>
                <span className="text-[10px] uppercase text-emerald-400 font-bold">Completed</span>
                <div className="text-2xl font-black text-emerald-400">{totals.completedTasks || 0}</div>
              </div>
              <div>
                <span className="text-[10px] uppercase text-rose-400 font-bold">Missed</span>
                <div className="text-2xl font-black text-rose-400">{totals.missedTasks || 0}</div>
              </div>
              <div>
                <span className="text-[10px] uppercase text-amber-400 font-bold">Completion Rate</span>
                <div className="text-2xl font-black text-amber-400">{totals.overallCompletionPct || 0}%</div>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between text-xs pt-3 border-t border-slate-700/60">
              <span>🔥 Current Streak: <strong className="text-amber-400">{streaks.currentStreak || 0} days</strong></span>
              <span>🏆 Best Day: <strong className="text-emerald-400">{bestDay?.date || 'N/A'} ({bestDay?.percentage || 0}%)</strong></span>
              <span>📉 Worst Day: <strong className="text-rose-400">{worstDay?.date || 'N/A'} ({worstDay?.percentage || 0}%)</strong></span>
            </div>
          </div>

          {/* Form */}
          <form onSubmit={handleSaveNotes} className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-3xl p-5 space-y-4 shadow-sm">
            <h3 className="font-bold text-slate-800 dark:text-slate-100 text-base flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-amber-500" />
              <span>Weekly Reflection & Self-Evaluation</span>
            </h3>

            <div>
              <label className="block text-xs font-semibold text-emerald-600 dark:text-emerald-400 mb-1">
                What went well this week?
              </label>
              <textarea
                value={wellNote}
                onChange={(e) => setWellNote(e.target.value)}
                placeholder="Key achievements, completed MERN topics, workout consistency..."
                rows="3"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-xs focus:ring-2 focus:ring-emerald-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-rose-600 dark:text-rose-400 mb-1">
                What went wrong / main distractions?
              </label>
              <textarea
                value={wrongNote}
                onChange={(e) => setWrongNote(e.target.value)}
                placeholder="Missed tasks, social media time, oversleeping..."
                rows="3"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-xs focus:ring-2 focus:ring-rose-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-indigo-600 dark:text-indigo-400 mb-1">
                What should I improve next week?
              </label>
              <textarea
                value={nextNote}
                onChange={(e) => setNextNote(e.target.value)}
                placeholder="Action plan for next week, time blocking improvements..."
                rows="3"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-xs focus:ring-2 focus:ring-indigo-500 focus:outline-none"
              />
            </div>

            <div className="flex items-center justify-between pt-2 border-t border-slate-100 dark:border-slate-700">
              {savedStatus ? (
                <span className="text-xs font-semibold text-emerald-500 flex items-center gap-1">
                  <CheckCircle2 className="w-4 h-4" /> Weekly review notes saved!
                </span>
              ) : <span />}

              <button
                type="submit"
                className="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow-md transition"
              >
                Save Weekly Review
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};

export default WeeklyReview;

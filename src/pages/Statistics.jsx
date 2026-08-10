import React, { useState, useEffect } from 'react';
import { getDateRangeStatsApi } from '../services/api';
import LoadingSkeleton from '../components/LoadingSkeleton';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  Cell,
} from 'recharts';
import { BarChart3, TrendingUp, Flame, Trophy, CheckCircle, XCircle, Clock, Calendar } from 'lucide-react';

const Statistics = () => {
  const [range, setRange] = useState('7days');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  const loadStats = async () => {
    setLoading(true);
    try {
      const res = await getDateRangeStatsApi({
        range,
        startDate: range === 'custom' ? startDate : undefined,
        endDate: range === 'custom' ? endDate : undefined,
      });
      if (res.success) {
        setStats(res.data);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (range !== 'custom' || (startDate && endDate)) {
      loadStats();
    }
  }, [range, startDate, endDate]);

  const { totals = {}, bestDay, worstDay, streaks = {}, dailyBreakdown = [], categoryBreakdown = [] } = stats || {};

  return (
    <div className="space-y-5 max-w-4xl mx-auto p-4 pb-20">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-black text-slate-800 dark:text-slate-100 flex items-center gap-2">
            <BarChart3 className="w-7 h-7 text-emerald-500" />
            <span>Progress Analytics</span>
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400">Consistency metrics and historical charts</p>
        </div>

        {/* Range Buttons */}
        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar bg-slate-100 dark:bg-slate-800 p-1.5 rounded-2xl">
          {[
            { id: '7days', label: '7 Days' },
            { id: '30days', label: '30 Days' },
            { id: 'thisMonth', label: 'This Month' },
          ].map((r) => (
            <button
              key={r.id}
              onClick={() => setRange(r.id)}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition ${
                range === r.id
                  ? 'bg-emerald-600 text-white shadow-sm'
                  : 'text-slate-600 dark:text-slate-300 hover:text-slate-900'
              }`}
            >
              {r.label}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <LoadingSkeleton />
      ) : (
        <div className="space-y-5">
          {/* Top KPI Cards Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="bg-white dark:bg-slate-800 p-4 rounded-3xl border border-slate-200 dark:border-slate-700 shadow-sm space-y-1">
              <span className="text-[10px] uppercase tracking-wider font-bold text-slate-400">Total Scheduled</span>
              <div className="text-2xl font-black text-slate-800 dark:text-slate-100">{totals.totalTasks || 0}</div>
              <div className="text-xs text-emerald-500 font-semibold">{totals.overallCompletionPct || 0}% Completed</div>
            </div>

            <div className="bg-white dark:bg-slate-800 p-4 rounded-3xl border border-slate-200 dark:border-slate-700 shadow-sm space-y-1">
              <span className="text-[10px] uppercase tracking-wider font-bold text-emerald-500">Completed</span>
              <div className="text-2xl font-black text-emerald-600 dark:text-emerald-400">{totals.completedTasks || 0}</div>
              <div className="text-xs text-slate-400">Avg {totals.avgDailyCompletionPct || 0}% Daily</div>
            </div>

            <div className="bg-white dark:bg-slate-800 p-4 rounded-3xl border border-slate-200 dark:border-slate-700 shadow-sm space-y-1">
              <span className="text-[10px] uppercase tracking-wider font-bold text-rose-500">Missed</span>
              <div className="text-2xl font-black text-rose-600 dark:text-rose-400">{totals.missedTasks || 0}</div>
              <div className="text-xs text-slate-400">Requires reflection</div>
            </div>

            <div className="bg-white dark:bg-slate-800 p-4 rounded-3xl border border-slate-200 dark:border-slate-700 shadow-sm space-y-1">
              <span className="text-[10px] uppercase tracking-wider font-bold text-purple-400">Current Streak</span>
              <div className="text-2xl font-black text-amber-500 flex items-center gap-1">
                <Flame className="w-6 h-6 fill-amber-500" />
                <span>{streaks.currentStreak || 0}d</span>
              </div>
              <div className="text-xs text-slate-400">Best: {streaks.bestStreak || 0} days</div>
            </div>
          </div>

          {/* Best / Worst Day Highlights */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="bg-gradient-to-r from-emerald-950/40 to-slate-900 border border-emerald-800/50 p-4 rounded-3xl flex items-center justify-between text-white">
              <div>
                <span className="text-[10px] uppercase font-bold text-emerald-400">🏆 Best Day</span>
                <h4 className="font-bold text-lg">{bestDay?.date || 'N/A'}</h4>
                <p className="text-xs text-slate-300">{bestDay?.completed || 0} / {bestDay?.total || 0} tasks finished</p>
              </div>
              <div className="text-3xl font-black text-emerald-400">{bestDay?.percentage || 0}%</div>
            </div>

            <div className="bg-gradient-to-r from-rose-950/40 to-slate-900 border border-rose-800/50 p-4 rounded-3xl flex items-center justify-between text-white">
              <div>
                <span className="text-[10px] uppercase font-bold text-rose-400">📉 Worst Day</span>
                <h4 className="font-bold text-lg">{worstDay?.date || 'N/A'}</h4>
                <p className="text-xs text-slate-300">{worstDay?.completed || 0} / {worstDay?.total || 0} tasks finished</p>
              </div>
              <div className="text-3xl font-black text-rose-400">{worstDay?.percentage || 0}%</div>
            </div>
          </div>

          {/* Daily Completion Rate Chart */}
          <div className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-3xl p-5 shadow-sm space-y-3">
            <h3 className="font-bold text-slate-800 dark:text-slate-100 text-sm flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-emerald-500" />
              <span>Daily Task Completion Trend (%)</span>
            </h3>

            <div className="h-56 w-full pt-2">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={dailyBreakdown} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <XAxis
                    dataKey="date"
                    tick={{ fontSize: 10, fill: '#94a3b8' }}
                    tickFormatter={(str) => str.split('-').slice(1).join('/')}
                  />
                  <YAxis domain={[0, 100]} tick={{ fontSize: 10, fill: '#94a3b8' }} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#1e293b',
                      borderColor: '#334155',
                      borderRadius: '12px',
                      color: '#f8fafc',
                      fontSize: '12px',
                    }}
                    formatter={(val) => [`${val}% Completed`, 'Completion']}
                  />
                  <Bar dataKey="percentage" radius={[6, 6, 0, 0]}>
                    {dailyBreakdown.map((entry, idx) => (
                      <Cell
                        key={`cell-${idx}`}
                        fill={entry.percentage >= 80 ? '#22c55e' : entry.percentage >= 50 ? '#eab308' : '#f43f5e'}
                      />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Category Progress Breakdown */}
          <div className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-3xl p-5 shadow-sm space-y-3">
            <h3 className="font-bold text-slate-800 dark:text-slate-100 text-sm">Category Progress</h3>

            <div className="space-y-3">
              {categoryBreakdown.map((cat) => (
                <div key={cat.category} className="space-y-1">
                  <div className="flex items-center justify-between text-xs font-semibold text-slate-700 dark:text-slate-300">
                    <span>{cat.category}</span>
                    <span>
                      {cat.completed} / {cat.total} ({cat.percentage}%)
                    </span>
                  </div>
                  <div className="w-full bg-slate-100 dark:bg-slate-700 h-2.5 rounded-full overflow-hidden">
                    <div
                      className="bg-emerald-500 h-full rounded-full transition-all duration-300"
                      style={{ width: `${cat.percentage}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Statistics;

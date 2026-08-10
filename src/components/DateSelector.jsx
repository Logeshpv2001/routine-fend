import React from 'react';
import { ChevronLeft, ChevronRight, Calendar as CalendarIcon, RotateCcw } from 'lucide-react';

const DateSelector = ({ currentDate, onDateChange }) => {
  // Parse date string YYYY-MM-DD
  const parseDate = (str) => {
    const [y, m, d] = str.split('-').map(Number);
    return new Date(y, m - 1, d);
  };

  const formatDateString = (d) => {
    const year = d.getFullYear();
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  };

  const curr = parseDate(currentDate);

  const handlePrevDay = () => {
    const prev = new Date(curr);
    prev.setDate(prev.getDate() - 1);
    onDateChange(formatDateString(prev));
  };

  const handleNextDay = () => {
    const next = new Date(curr);
    next.setDate(next.getDate() + 1);
    onDateChange(formatDateString(next));
  };

  const handleToday = () => {
    onDateChange(formatDateString(new Date()));
  };

  const isToday = currentDate === formatDateString(new Date());

  const formattedDisplay = curr.toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });

  return (
    <div className="sticky top-[57px] z-20 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border-b border-slate-200 dark:border-slate-800 py-2.5 px-4 shadow-sm">
      <div className="flex items-center justify-between gap-2 max-w-lg mx-auto">
        <button
          onClick={handlePrevDay}
          className="p-1.5 rounded-xl border border-slate-200 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-800 transition text-slate-600 dark:text-slate-300"
          title="Previous Day"
        >
          <ChevronLeft className="w-5 h-5" />
        </button>

        <div className="flex items-center gap-2">
          <div className="relative">
            <input
              type="date"
              value={currentDate}
              onChange={(e) => e.target.value && onDateChange(e.target.value)}
              className="absolute inset-0 opacity-0 w-full h-full cursor-pointer z-10"
            />
            <button className="flex items-center gap-2 font-bold text-slate-800 dark:text-slate-100 text-sm sm:text-base px-2 py-1 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition">
              <CalendarIcon className="w-4 h-4 text-emerald-500" />
              <span>{formattedDisplay}</span>
            </button>
          </div>

          {!isToday && (
            <button
              onClick={handleToday}
              className="px-2.5 py-1 rounded-full bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300 text-xs font-semibold hover:bg-emerald-200 transition flex items-center gap-1"
            >
              <RotateCcw className="w-3 h-3" />
              <span>Today</span>
            </button>
          )}
        </div>

        <button
          onClick={handleNextDay}
          className="p-1.5 rounded-xl border border-slate-200 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-800 transition text-slate-600 dark:text-slate-300"
          title="Next Day"
        >
          <ChevronRight className="w-5 h-5" />
        </button>
      </div>
    </div>
  );
};

export default DateSelector;

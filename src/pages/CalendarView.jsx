import React, { useState, useEffect } from 'react';
import { getMonthlyCalendarApi, getTasksForDateApi } from '../services/api';
import LoadingSkeleton from '../components/LoadingSkeleton';
import TaskCard from '../components/TaskCard';
import { Calendar as CalendarIcon, ChevronLeft, ChevronRight, X, Clock } from 'lucide-react';

const CalendarView = () => {
  const today = new Date();
  const [year, setYear] = useState(today.getFullYear());
  const [month, setMonth] = useState(today.getMonth() + 1);
  const [calendarMap, setCalendarMap] = useState({});
  const [loading, setLoading] = useState(true);

  // Date selection modal
  const [selectedDate, setSelectedDate] = useState(null);
  const [dateTasks, setDateTasks] = useState([]);
  const [loadingTasks, setLoadingTasks] = useState(false);

  const monthNames = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
  ];

  const loadCalendar = async () => {
    setLoading(true);
    try {
      const res = await getMonthlyCalendarApi(year, month);
      if (res.success) {
        setCalendarMap(res.data);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCalendar();
  }, [year, month]);

  const handlePrevMonth = () => {
    if (month === 1) {
      setMonth(12);
      setYear(year - 1);
    } else {
      setMonth(month - 1);
    }
  };

  const handleNextMonth = () => {
    if (month === 12) {
      setMonth(1);
      setYear(year + 1);
    } else {
      setMonth(month + 1);
    }
  };

  const handleDateClick = async (dateStr) => {
    setSelectedDate(dateStr);
    setLoadingTasks(true);
    try {
      const res = await getTasksForDateApi(dateStr);
      if (res.success) {
        setDateTasks(res.data);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoadingTasks(false);
    }
  };

  // Build grid days for the month
  const daysInMonth = new Date(year, month, 0).getDate();
  const firstDayIndex = new Date(year, month - 1, 1).getDay(); // 0 = Sun, 1 = Mon...
  
  // Adjust so week starts on Monday
  const adjustedFirstDay = firstDayIndex === 0 ? 6 : firstDayIndex - 1;

  const calendarCells = [];
  for (let i = 0; i < adjustedFirstDay; i++) {
    calendarCells.push(null);
  }
  for (let d = 1; d <= daysInMonth; d++) {
    const formatted = `${year}-${String(month).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
    calendarCells.push({ dayNumber: d, dateStr: formatted });
  }

  const getStatusBadge = (status) => {
    switch (status) {
      case 'excellent':
        return { bg: 'bg-emerald-500', label: '🟢 Excellent (≥80%)' };
      case 'average':
        return { bg: 'bg-amber-500', label: '🟡 Average (50-79%)' };
      case 'poor':
        return { bg: 'bg-rose-500', label: '🔴 Poor (<50%)' };
      default:
        return { bg: 'bg-slate-300 dark:bg-slate-700', label: '⚪ No Data' };
    }
  };

  return (
    <div className="space-y-4 max-w-3xl mx-auto p-4 pb-20">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-black text-slate-800 dark:text-slate-100 flex items-center gap-2">
            <CalendarIcon className="w-7 h-7 text-emerald-500" />
            <span>Monthly Calendar</span>
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400">Track daily consistency across the month</p>
        </div>

        {/* Month Selector */}
        <div className="flex items-center gap-2 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl px-3 py-1.5 shadow-sm">
          <button onClick={handlePrevMonth} className="p-1 hover:text-emerald-500">
            <ChevronLeft className="w-5 h-5" />
          </button>
          <span className="font-bold text-sm text-slate-800 dark:text-slate-100 min-w-[110px] text-center">
            {monthNames[month - 1]} {year}
          </span>
          <button onClick={handleNextMonth} className="p-1 hover:text-emerald-500">
            <ChevronRight className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Status Legend */}
      <div className="flex flex-wrap items-center justify-center gap-3 p-3 bg-white dark:bg-slate-800/80 rounded-2xl border border-slate-200 dark:border-slate-700 text-xs font-medium">
        <span className="flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-full bg-emerald-500"></span> Excellent (≥80%)
        </span>
        <span className="flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-full bg-amber-500"></span> Average (50-79%)
        </span>
        <span className="flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-full bg-rose-500"></span> Poor (&lt;50%)
        </span>
        <span className="flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-full bg-slate-300 dark:bg-slate-700"></span> No Data
        </span>
      </div>

      {loading ? (
        <LoadingSkeleton />
      ) : (
        <div className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-3xl p-4 shadow-sm space-y-2">
          {/* Day Names Header */}
          <div className="grid grid-cols-7 text-center font-bold text-xs text-slate-400 pb-2 border-b border-slate-100 dark:border-slate-700">
            <div>Mon</div>
            <div>Tue</div>
            <div>Wed</div>
            <div>Thu</div>
            <div>Fri</div>
            <div>Sat</div>
            <div>Sun</div>
          </div>

          {/* Grid Cells */}
          <div className="grid grid-cols-7 gap-1.5 sm:gap-2">
            {calendarCells.map((cell, idx) => {
              if (!cell) {
                return <div key={`empty-${idx}`} className="h-14 sm:h-20" />;
              }

              const dayInfo = calendarMap[cell.dateStr] || { status: 'none', percentage: 0 };
              const badge = getStatusBadge(dayInfo.status);
              const isToday = cell.dateStr === new Date().toISOString().split('T')[0];

              return (
                <button
                  key={cell.dateStr}
                  onClick={() => handleDateClick(cell.dateStr)}
                  className={`h-14 sm:h-20 rounded-2xl border p-1.5 flex flex-col justify-between items-center transition hover:scale-105 active:scale-95 ${
                    isToday
                      ? 'border-emerald-500 ring-2 ring-emerald-500/20'
                      : 'border-slate-200 dark:border-slate-700/60'
                  } bg-slate-50 dark:bg-slate-900/50`}
                >
                  <span className="font-bold text-xs sm:text-sm text-slate-800 dark:text-slate-200">
                    {cell.dayNumber}
                  </span>

                  <div className="flex flex-col items-center gap-1">
                    {dayInfo.total > 0 && (
                      <span className="text-[10px] font-semibold text-slate-500">
                        {dayInfo.percentage}%
                      </span>
                    )}
                    <span className={`w-2.5 h-2.5 sm:w-3 sm:h-3 rounded-full ${badge.bg}`} />
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Date Detail Drawer / Modal */}
      {selectedDate && (
        <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 w-full max-w-lg rounded-3xl p-6 border border-slate-200 dark:border-slate-800 max-h-[85vh] overflow-y-auto space-y-4 shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
              <div>
                <h3 className="font-bold text-lg text-slate-800 dark:text-slate-100">Details for {selectedDate}</h3>
                <p className="text-xs text-slate-400">{dateTasks.length} tasks recorded</p>
              </div>
              <button
                onClick={() => setSelectedDate(null)}
                className="p-1 rounded-full text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
              >
                <X className="w-6 h-6" />
              </button>
            </div>

            {loadingTasks ? (
              <LoadingSkeleton />
            ) : dateTasks.length === 0 ? (
              <div className="text-center py-8 space-y-2">
                <Clock className="w-8 h-8 text-slate-400 mx-auto" />
                <p className="text-xs text-slate-500">No scheduled tasks logged for this date.</p>
              </div>
            ) : (
              <div className="space-y-3">
                {dateTasks.map((t) => (
                  <TaskCard
                    key={t._id}
                    task={t}
                    onStatusChange={() => {}}
                    onSaveNote={() => {}}
                  />
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default CalendarView;

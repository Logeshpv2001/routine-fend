import React, { useState, useEffect } from 'react';
import { getMissedTasksLogApi } from '../services/api';
import LoadingSkeleton from '../components/LoadingSkeleton';
import { AlertCircle, Calendar, Clock, MessageSquare } from 'lucide-react';

const MissedTasks = () => {
  const [missedList, setMissedList] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchMissed = async () => {
      setLoading(true);
      try {
        const res = await getMissedTasksLogApi();
        if (res.success) {
          setMissedList(res.data);
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchMissed();
  }, []);

  return (
    <div className="space-y-4 max-w-3xl mx-auto p-4 pb-20">
      <div>
        <h1 className="text-2xl font-black text-slate-800 dark:text-slate-100 flex items-center gap-2">
          <AlertCircle className="w-7 h-7 text-rose-500" />
          <span>Missed Tasks Log</span>
        </h1>
        <p className="text-xs text-slate-500 dark:text-slate-400">Review uncompleted scheduled tasks to refine your routine</p>
      </div>

      {loading ? (
        <LoadingSkeleton />
      ) : missedList.length === 0 ? (
        <div className="text-center py-12 bg-white dark:bg-slate-800 rounded-3xl border border-slate-200 dark:border-slate-700 p-6 space-y-2">
          <div className="w-12 h-12 rounded-full bg-emerald-100 dark:bg-emerald-950 text-emerald-500 flex items-center justify-center mx-auto text-xl font-bold">
            ✓
          </div>
          <h3 className="font-bold text-slate-700 dark:text-slate-200">Zero Missed Tasks!</h3>
          <p className="text-xs text-slate-400">Great consistency! Keep following your schedule.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {missedList.map((t) => (
            <div
              key={t._id}
              className="bg-rose-50/70 dark:bg-rose-950/20 border border-rose-200 dark:border-rose-900/60 rounded-2xl p-4 space-y-2"
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 text-xs font-semibold text-rose-600 dark:text-rose-400">
                  <Calendar className="w-3.5 h-3.5" />
                  <span>{t.date}</span>
                  <span>•</span>
                  <Clock className="w-3.5 h-3.5" />
                  <span>{t.startTimeSnapshot} - {t.endTimeSnapshot}</span>
                </div>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-rose-200 dark:bg-rose-900 text-rose-800 dark:text-rose-200">
                  {t.categorySnapshot}
                </span>
              </div>

              <h4 className="font-bold text-slate-800 dark:text-slate-100 text-base">❌ {t.titleSnapshot}</h4>

              {t.note && (
                <div className="text-xs text-slate-600 dark:text-slate-300 italic bg-white/60 dark:bg-slate-900/60 p-2 rounded-xl flex items-center gap-1.5">
                  <MessageSquare className="w-3.5 h-3.5 text-rose-400" />
                  <span>"{t.note}"</span>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default MissedTasks;

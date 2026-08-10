import React, { useState, useEffect } from 'react';
import {
  getDashboardSummaryApi,
  updateTaskStatusApi,
  updateTaskNoteApi,
  createAdHocTaskApi,
  deleteDailyTaskApi,
  getReflectionByDateApi,
  saveReflectionApi,
} from '../services/api';
import DateSelector from '../components/DateSelector';
import ProgressHeader from '../components/ProgressHeader';
import TaskCard from '../components/TaskCard';
import ReflectionModal from '../components/ReflectionModal';
import LoadingSkeleton from '../components/LoadingSkeleton';
import Toast from '../components/Toast';
import { Plus, Sparkles, Filter, CheckCircle, Clock } from 'lucide-react';

const Dashboard = () => {
  const formatDateString = (d) => {
    const year = d.getFullYear();
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  };

  const [currentDate, setCurrentDate] = useState(() => formatDateString(new Date()));
  const [data, setData] = useState(null);
  const [reflection, setReflection] = useState(null);
  const [loading, setLoading] = useState(true);
  const [filterStatus, setFilterStatus] = useState('all');
  const [filterCategory, setFilterCategory] = useState('all');
  const [toast, setToast] = useState(null);

  // Modals state
  const [showReflectionModal, setShowReflectionModal] = useState(false);
  const [showAdHocModal, setShowAdHocModal] = useState(false);
  const [adHocForm, setAdHocForm] = useState({
    title: '',
    category: 'Study',
    startTime: '12:00',
    endTime: '13:00',
    priority: 'medium',
  });

  const loadDashboard = async (dateStr) => {
    setLoading(true);
    try {
      const [dashRes, refRes] = await Promise.all([
        getDashboardSummaryApi(dateStr),
        getReflectionByDateApi(dateStr),
      ]);

      if (dashRes.success) {
        setData(dashRes.data);
      }
      if (refRes.success) {
        setReflection(refRes.data);
      }
    } catch (err) {
      setToast({ message: err.message || 'Failed to load dashboard', type: 'error' });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDashboard(currentDate);
  }, [currentDate]);

  const handleStatusChange = async (taskId, newStatus) => {
    try {
      const res = await updateTaskStatusApi(taskId, newStatus);
      if (res.success) {
        // Optimistic UI update
        setData((prev) => {
          if (!prev) return prev;
          const updatedTasks = prev.tasks.map((t) =>
            t._id === taskId ? { ...t, status: newStatus } : t
          );
          const completedCount = updatedTasks.filter((t) => t.status === 'completed').length;
          const totalCount = updatedTasks.length;
          return {
            ...prev,
            tasks: updatedTasks,
            summary: {
              ...prev.summary,
              completed: completedCount,
              missed: updatedTasks.filter((t) => t.status === 'missed').length,
              skipped: updatedTasks.filter((t) => t.status === 'skipped').length,
              pending: updatedTasks.filter((t) => t.status === 'pending').length,
              completionPercentage: totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0,
            },
          };
        });
      }
    } catch (err) {
      setToast({ message: err.message || 'Could not update status', type: 'error' });
    }
  };

  const handleSaveNote = async (taskId, noteText) => {
    try {
      const res = await updateTaskNoteApi(taskId, noteText);
      if (res.success) {
        setData((prev) => ({
          ...prev,
          tasks: prev.tasks.map((t) => (t._id === taskId ? { ...t, note: noteText } : t)),
        }));
        setToast({ message: 'Task note saved!', type: 'success' });
      }
    } catch (err) {
      setToast({ message: 'Failed to save note', type: 'error' });
    }
  };

  const handleDeleteTask = async (taskId) => {
    try {
      const res = await deleteDailyTaskApi(taskId);
      if (res.success) {
        setToast({ message: 'Task removed for today', type: 'info' });
        loadDashboard(currentDate);
      }
    } catch (err) {
      setToast({ message: 'Failed to delete task', type: 'error' });
    }
  };

  const handleSaveReflection = async (reflectionData) => {
    try {
      const res = await saveReflectionApi(reflectionData);
      if (res.success) {
        setReflection(res.data);
        setShowReflectionModal(false);
        setToast({ message: 'Daily reflection saved!', type: 'success' });
      }
    } catch (err) {
      setToast({ message: 'Failed to save reflection', type: 'error' });
    }
  };

  const handleCreateAdHocTask = async (e) => {
    e.preventDefault();
    try {
      const res = await createAdHocTaskApi({
        ...adHocForm,
        date: currentDate,
      });
      if (res.success) {
        setShowAdHocModal(false);
        setAdHocForm({ title: '', category: 'Study', startTime: '12:00', endTime: '13:00', priority: 'medium' });
        setToast({ message: 'Custom task added!', type: 'success' });
        loadDashboard(currentDate);
      }
    } catch (err) {
      setToast({ message: 'Failed to add task', type: 'error' });
    }
  };

  // Filter tasks logic
  const tasks = data?.tasks || [];
  const filteredTasks = tasks.filter((t) => {
    if (filterStatus !== 'all' && t.status !== filterStatus) return false;
    if (filterCategory !== 'all' && t.categorySnapshot !== filterCategory) return false;
    return true;
  });

  const categories = Array.from(new Set(tasks.map((t) => t.categorySnapshot)));

  return (
    <div className="space-y-4 pb-20 max-w-2xl mx-auto">
      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}

      {/* Date Bar */}
      <DateSelector currentDate={currentDate} onDateChange={setCurrentDate} />

      {loading ? (
        <div className="px-4">
          <LoadingSkeleton />
        </div>
      ) : (
        <div className="px-4 space-y-4">
          {/* Progress Header & Streak Pills */}
          <ProgressHeader summary={data?.summary} streaks={data?.streaks} />

          {/* Quick Filter Bar */}
          <div className="flex items-center gap-2 overflow-x-auto no-scrollbar py-1">
            <span className="text-xs font-semibold text-slate-400 flex items-center gap-1">
              <Filter className="w-3.5 h-3.5" />
            </span>
            {['all', 'pending', 'completed', 'missed', 'skipped'].map((st) => (
              <button
                key={st}
                onClick={() => setFilterStatus(st)}
                className={`px-3 py-1.5 rounded-full text-xs font-semibold capitalize whitespace-nowrap transition ${
                  filterStatus === st
                    ? 'bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 shadow-sm'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-200'
                }`}
              >
                {st}
              </button>
            ))}

            {categories.length > 0 && (
              <select
                value={filterCategory}
                onChange={(e) => setFilterCategory(e.target.value)}
                className="text-xs px-2.5 py-1.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-medium border-none focus:ring-0"
              >
                <option value="all">All Categories</option>
                {categories.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            )}
          </div>

          {/* Action Row */}
          <div className="flex items-center justify-between">
            <h3 className="font-bold text-slate-800 dark:text-slate-100 text-lg flex items-center gap-2">
              <span>Today's Routine</span>
              <span className="text-xs font-normal text-slate-400">({filteredTasks.length} tasks)</span>
            </h3>

            <div className="flex items-center gap-2">
              <button
                onClick={() => setShowAdHocModal(true)}
                className="flex items-center gap-1 text-xs font-semibold px-3 py-1.5 rounded-xl bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300 hover:bg-emerald-200 transition"
              >
                <Plus className="w-4 h-4" />
                <span>Task</span>
              </button>

              <button
                onClick={() => setShowReflectionModal(true)}
                className="flex items-center gap-1 text-xs font-semibold px-3 py-1.5 rounded-xl bg-amber-100 dark:bg-amber-950 text-amber-700 dark:text-amber-300 hover:bg-amber-200 transition"
              >
                <Sparkles className="w-4 h-4" />
                <span>Reflection</span>
              </button>
            </div>
          </div>

          {/* Daily Tasks List */}
          {filteredTasks.length === 0 ? (
            <div className="text-center py-12 bg-white dark:bg-slate-800/50 rounded-3xl border border-dashed border-slate-300 dark:border-slate-700 space-y-3">
              <Clock className="w-10 h-10 text-slate-400 mx-auto" />
              <div>
                <p className="font-bold text-slate-700 dark:text-slate-300">No tasks found for this filter</p>
                <p className="text-xs text-slate-400">Add a custom task or adjust routine schedule</p>
              </div>
              <button
                onClick={() => setShowAdHocModal(true)}
                className="px-4 py-2 rounded-xl bg-emerald-600 text-white text-xs font-semibold"
              >
                + Add Task Now
              </button>
            </div>
          ) : (
            <div className="space-y-3">
              {filteredTasks.map((t) => (
                <TaskCard
                  key={t._id}
                  task={t}
                  onStatusChange={handleStatusChange}
                  onSaveNote={handleSaveNote}
                  onDelete={!t.routineId ? handleDeleteTask : null}
                />
              ))}
            </div>
          )}

          {/* Daily Reflection Display Box */}
          {reflection && (reflection.whatWentWell || reflection.whatWentWrong || reflection.improvement) && (
            <div className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-3xl p-5 space-y-3 shadow-sm">
              <div className="flex items-center justify-between">
                <h4 className="font-bold text-slate-800 dark:text-slate-100 text-sm flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-amber-500" />
                  <span>Daily Reflection Note</span>
                </h4>
                <button
                  onClick={() => setShowReflectionModal(true)}
                  className="text-xs text-emerald-500 font-semibold hover:underline"
                >
                  Edit
                </button>
              </div>

              {reflection.whatWentWell && (
                <div className="text-xs text-slate-600 dark:text-slate-300">
                  <span className="font-semibold text-emerald-600 dark:text-emerald-400">Well: </span>
                  {reflection.whatWentWell}
                </div>
              )}
              {reflection.whatWentWrong && (
                <div className="text-xs text-slate-600 dark:text-slate-300">
                  <span className="font-semibold text-rose-600 dark:text-rose-400">Obstacles: </span>
                  {reflection.whatWentWrong}
                </div>
              )}
              {reflection.reasons && reflection.reasons.length > 0 && (
                <div className="flex flex-wrap gap-1">
                  {reflection.reasons.map((r, i) => (
                    <span
                      key={i}
                      className="text-[10px] px-2 py-0.5 rounded-md bg-rose-100 dark:bg-rose-950 text-rose-700 dark:text-rose-300 font-medium"
                    >
                      {r}
                    </span>
                  ))}
                </div>
              )}
              {reflection.improvement && (
                <div className="text-xs text-slate-600 dark:text-slate-300">
                  <span className="font-semibold text-indigo-600 dark:text-indigo-400">Next Step: </span>
                  {reflection.improvement}
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* Ad-Hoc Task Modal */}
      {showAdHocModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 w-full max-w-sm rounded-3xl p-6 border border-slate-200 dark:border-slate-800 space-y-4 shadow-2xl">
            <h3 className="font-bold text-slate-800 dark:text-slate-100">Add Task for {currentDate}</h3>
            <form onSubmit={handleCreateAdHocTask} className="space-y-3">
              <input
                type="text"
                placeholder="Task title"
                value={adHocForm.title}
                onChange={(e) => setAdHocForm({ ...adHocForm, title: e.target.value })}
                required
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-[10px] uppercase font-bold text-slate-400">Category</label>
                  <select
                    value={adHocForm.category}
                    onChange={(e) => setAdHocForm({ ...adHocForm, category: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs"
                  >
                    {['Study', 'Coding', 'Gym', 'Food', 'Sleep', 'Job Search', 'Interview', 'Personal', 'Other'].map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="text-[10px] uppercase font-bold text-slate-400">Priority</label>
                  <select
                    value={adHocForm.priority}
                    onChange={(e) => setAdHocForm({ ...adHocForm, priority: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs"
                  >
                    <option value="low">Low</option>
                    <option value="medium">Medium</option>
                    <option value="high">High</option>
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="time"
                  value={adHocForm.startTime}
                  onChange={(e) => setAdHocForm({ ...adHocForm, startTime: e.target.value })}
                  required
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs"
                />
                <input
                  type="time"
                  value={adHocForm.endTime}
                  onChange={(e) => setAdHocForm({ ...adHocForm, endTime: e.target.value })}
                  required
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs"
                />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowAdHocModal(false)}
                  className="px-3.5 py-1.5 rounded-xl bg-slate-200 dark:bg-slate-800 text-xs font-semibold"
                >
                  Cancel
                </button>
                <button type="submit" className="px-4 py-1.5 rounded-xl bg-emerald-600 text-white text-xs font-semibold">
                  Add Task
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Reflection Modal */}
      <ReflectionModal
        isOpen={showReflectionModal}
        onClose={() => setShowReflectionModal(false)}
        onSave={handleSaveReflection}
        dateStr={currentDate}
        existingReflection={reflection}
      />
    </div>
  );
};

export default Dashboard;

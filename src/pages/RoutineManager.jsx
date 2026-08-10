import React, { useState, useEffect } from 'react';
import {
  getRoutinesApi,
  createRoutineApi,
  updateRoutineApi,
  deleteRoutineApi,
  toggleRoutineActiveApi,
  applyTemplateApi,
} from '../services/api';
import RoutineModal from '../components/RoutineModal';
import TemplateModal from '../components/TemplateModal';
import Toast from '../components/Toast';
import LoadingSkeleton from '../components/LoadingSkeleton';
import { Clock, Plus, Layout, Edit, Trash2, Power, Layers } from 'lucide-react';

const RoutineManager = () => {
  const [routines, setRoutines] = useState([]);
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState(null);

  const [showRoutineModal, setShowRoutineModal] = useState(false);
  const [editingRoutine, setEditingRoutine] = useState(null);
  const [showTemplateModal, setShowTemplateModal] = useState(false);

  // Delete modal state
  const [deletingRoutineId, setDeletingRoutineId] = useState(null);
  const [purgeHistoryOption, setPurgeHistoryOption] = useState(false);

  const loadRoutines = async () => {
    setLoading(true);
    try {
      const res = await getRoutinesApi();
      if (res.success) {
        setRoutines(res.data);
      }
    } catch (err) {
      setToast({ message: err.message || 'Failed to load routines', type: 'error' });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadRoutines();
  }, []);

  const handleSaveRoutine = async (formData) => {
    try {
      if (editingRoutine) {
        const res = await updateRoutineApi(editingRoutine._id, formData);
        if (res.success) {
          setToast({ message: 'Routine updated successfully!', type: 'success' });
        }
      } else {
        const res = await createRoutineApi(formData);
        if (res.success) {
          setToast({ message: 'New routine added!', type: 'success' });
        }
      }
      setShowRoutineModal(false);
      setEditingRoutine(null);
      loadRoutines();
    } catch (err) {
      setToast({ message: err.message || 'Failed to save routine', type: 'error' });
    }
  };

  const handleToggleActive = async (id) => {
    try {
      const res = await toggleRoutineActiveApi(id);
      if (res.success) {
        setRoutines((prev) =>
          prev.map((r) => (r._id === id ? { ...r, isActive: res.data.isActive } : r))
        );
      }
    } catch (err) {
      setToast({ message: 'Failed to toggle status', type: 'error' });
    }
  };

  const confirmDeleteRoutine = async () => {
    if (!deletingRoutineId) return;
    try {
      const res = await deleteRoutineApi(deletingRoutineId, purgeHistoryOption);
      if (res.success) {
        setToast({ message: 'Routine deleted', type: 'info' });
        setDeletingRoutineId(null);
        loadRoutines();
      }
    } catch (err) {
      setToast({ message: 'Failed to delete routine', type: 'error' });
    }
  };

  const handleApplyTemplate = async (templateName) => {
    try {
      const res = await applyTemplateApi(templateName);
      if (res.success) {
        setToast({ message: `Template '${templateName}' applied!`, type: 'success' });
        setShowTemplateModal(false);
        loadRoutines();
      }
    } catch (err) {
      setToast({ message: 'Failed to apply template', type: 'error' });
    }
  };

  const formatTime = (timeStr) => {
    if (!timeStr) return '';
    if (timeStr.includes(':')) {
      const [h, m] = timeStr.split(':');
      let hour = parseInt(h, 10);
      const ampm = hour >= 12 ? 'PM' : 'AM';
      hour = hour % 12 || 12;
      return `${hour}:${m} ${ampm}`;
    }
    return timeStr;
  };

  return (
    <div className="space-y-4 max-w-3xl mx-auto p-4 pb-20">
      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}

      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-black text-slate-800 dark:text-slate-100 flex items-center gap-2">
            <Clock className="w-7 h-7 text-emerald-500" />
            <span>Routine Manager</span>
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400">Configure your daily master schedule</p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setShowTemplateModal(true)}
            className="flex items-center gap-1 text-xs font-semibold px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-slate-50 transition"
          >
            <Layout className="w-4 h-4 text-amber-500" />
            <span className="hidden sm:inline">Templates</span>
          </button>
          <button
            onClick={() => {
              setEditingRoutine(null);
              setShowRoutineModal(true);
            }}
            className="flex items-center gap-1 text-xs font-semibold px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white shadow-md transition"
          >
            <Plus className="w-4 h-4" />
            <span>Add Routine</span>
          </button>
        </div>
      </div>

      {loading ? (
        <LoadingSkeleton />
      ) : routines.length === 0 ? (
        <div className="text-center py-12 bg-white dark:bg-slate-800 rounded-3xl border border-slate-200 dark:border-slate-700 p-6 space-y-3">
          <Layers className="w-12 h-12 text-slate-400 mx-auto" />
          <h3 className="font-bold text-slate-700 dark:text-slate-200">No Routines Configured</h3>
          <p className="text-xs text-slate-400 max-w-sm mx-auto">
            Build your master schedule or apply our Job Preparation or Fitness pre-seeded templates.
          </p>
          <div className="flex justify-center gap-3 pt-2">
            <button
              onClick={() => setShowTemplateModal(true)}
              className="px-4 py-2 rounded-xl bg-amber-500 text-white text-xs font-semibold"
            >
              Use Template
            </button>
            <button
              onClick={() => {
                setEditingRoutine(null);
                setShowRoutineModal(true);
              }}
              className="px-4 py-2 rounded-xl bg-emerald-600 text-white text-xs font-semibold"
            >
              Create Custom
            </button>
          </div>
        </div>
      ) : (
        <div className="space-y-3">
          {routines.map((r) => (
            <div
              key={r._id}
              className={`p-4 rounded-2xl border transition-all ${
                r.isActive
                  ? 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700'
                  : 'bg-slate-100/60 dark:bg-slate-900/60 border-slate-200 dark:border-slate-800 opacity-60'
              }`}
            >
              <div className="flex items-start justify-between gap-3">
                <div className="space-y-1">
                  <div className="flex items-center gap-2 text-xs font-semibold text-slate-500 dark:text-slate-400">
                    <span>
                      {formatTime(r.startTime)} – {formatTime(r.endTime)}
                    </span>
                    <span className="text-slate-300">•</span>
                    <span className="px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-700 text-slate-700 dark:text-slate-300">
                      {r.category}
                    </span>
                  </div>

                  <h4 className="font-bold text-base text-slate-800 dark:text-slate-100">{r.title}</h4>

                  {r.description && (
                    <p className="text-xs text-slate-500 dark:text-slate-400">{r.description}</p>
                  )}

                  <div className="flex items-center gap-2 text-[10px] text-slate-400 pt-1">
                    <span className="capitalize">Repeat: {r.repeatType}</span>
                    <span>•</span>
                    <span className="uppercase font-bold text-emerald-500">Priority: {r.priority}</span>
                  </div>
                </div>

                <div className="flex items-center gap-1.5">
                  <button
                    onClick={() => handleToggleActive(r._id)}
                    className={`p-2 rounded-xl transition ${
                      r.isActive
                        ? 'text-emerald-500 bg-emerald-50 dark:bg-emerald-950/60'
                        : 'text-slate-400 bg-slate-200 dark:bg-slate-800'
                    }`}
                    title={r.isActive ? 'Deactivate Routine' : 'Activate Routine'}
                  >
                    <Power className="w-4 h-4" />
                  </button>

                  <button
                    onClick={() => {
                      setEditingRoutine(r);
                      setShowRoutineModal(true);
                    }}
                    className="p-2 rounded-xl text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700"
                    title="Edit Routine"
                  >
                    <Edit className="w-4 h-4" />
                  </button>

                  <button
                    onClick={() => {
                      setDeletingRoutineId(r._id);
                      setPurgeHistoryOption(false);
                    }}
                    className="p-2 rounded-xl text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/40"
                    title="Delete Routine"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Routine Edit/Create Modal */}
      <RoutineModal
        isOpen={showRoutineModal}
        onClose={() => setShowRoutineModal(false)}
        onSave={handleSaveRoutine}
        initialData={editingRoutine}
      />

      {/* Template Modal */}
      <TemplateModal
        isOpen={showTemplateModal}
        onClose={() => setShowTemplateModal(false)}
        onApplyTemplate={handleApplyTemplate}
      />

      {/* Delete Confirmation Modal */}
      {deletingRoutineId && (
        <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 w-full max-w-sm rounded-3xl p-6 border border-slate-200 dark:border-slate-800 space-y-4 shadow-2xl">
            <h3 className="font-bold text-slate-800 dark:text-slate-100">Delete Routine?</h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Choose how you wish to delete this routine schedule:
            </p>

            <div className="space-y-2">
              <label className="flex items-center gap-2 text-xs text-slate-700 dark:text-slate-300 cursor-pointer p-2 rounded-xl border border-slate-200 dark:border-slate-800">
                <input
                  type="radio"
                  name="purgeOption"
                  checked={!purgeHistoryOption}
                  onChange={() => setPurgeHistoryOption(false)}
                  className="text-emerald-600"
                />
                <div>
                  <div className="font-semibold">Delete future schedule only</div>
                  <div className="text-[10px] text-slate-400">Preserves historical task logs</div>
                </div>
              </label>

              <label className="flex items-center gap-2 text-xs text-slate-700 dark:text-slate-300 cursor-pointer p-2 rounded-xl border border-slate-200 dark:border-slate-800">
                <input
                  type="radio"
                  name="purgeOption"
                  checked={purgeHistoryOption}
                  onChange={() => setPurgeHistoryOption(true)}
                  className="text-rose-600"
                />
                <div>
                  <div className="font-semibold text-rose-500">Delete routine & history completely</div>
                  <div className="text-[10px] text-slate-400">Purges past task logs linked to routine</div>
                </div>
              </label>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                onClick={() => setDeletingRoutineId(null)}
                className="px-3.5 py-1.5 rounded-xl bg-slate-200 dark:bg-slate-800 text-xs font-semibold"
              >
                Cancel
              </button>
              <button
                onClick={confirmDeleteRoutine}
                className="px-4 py-1.5 rounded-xl bg-rose-600 text-white text-xs font-semibold"
              >
                Confirm Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default RoutineManager;

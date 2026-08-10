import React, { useState, useEffect } from 'react';
import { X, Sparkles, Check } from 'lucide-react';

const presetReasons = [
  'Overslept',
  'Too tired',
  'Phone distraction',
  'Social media',
  'Unexpected work',
  'Cooking took longer',
  'Gym took longer',
  'Lack of motivation',
  'Forgot',
  'Other',
];

const ReflectionModal = ({ isOpen, onClose, onSave, dateStr, existingReflection }) => {
  const [whatWentWell, setWhatWentWell] = useState('');
  const [whatWentWrong, setWhatWentWrong] = useState('');
  const [improvement, setImprovement] = useState('');
  const [selectedReasons, setSelectedReasons] = useState([]);

  useEffect(() => {
    if (existingReflection) {
      setWhatWentWell(existingReflection.whatWentWell || '');
      setWhatWentWrong(existingReflection.whatWentWrong || '');
      setImprovement(existingReflection.improvement || '');
      setSelectedReasons(existingReflection.reasons || []);
    } else {
      setWhatWentWell('');
      setWhatWentWrong('');
      setImprovement('');
      setSelectedReasons([]);
    }
  }, [existingReflection, isOpen]);

  if (!isOpen) return null;

  const toggleReason = (reason) => {
    if (selectedReasons.includes(reason)) {
      setSelectedReasons(selectedReasons.filter((r) => r !== reason));
    } else {
      setSelectedReasons([...selectedReasons, reason]);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    onSave({
      date: dateStr,
      whatWentWell,
      whatWentWrong,
      improvement,
      reasons: selectedReasons,
    });
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-white dark:bg-slate-900 w-full max-w-lg rounded-3xl p-6 border border-slate-200 dark:border-slate-800 max-h-[90vh] overflow-y-auto space-y-4 shadow-2xl animate-in zoom-in-95 duration-200">
        <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
          <h3 className="font-bold text-lg text-slate-800 dark:text-slate-100 flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-amber-500" />
            <span>Daily Reflection ({dateStr})</span>
          </h3>
          <button
            onClick={onClose}
            className="p-1 rounded-full text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-emerald-600 dark:text-emerald-400 mb-1">
              What went well today?
            </label>
            <textarea
              value={whatWentWell}
              onChange={(e) => setWhatWentWell(e.target.value)}
              placeholder="e.g. Completed MERN project milestone and hit gym targets..."
              rows="2"
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm focus:ring-2 focus:ring-emerald-500 focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-rose-600 dark:text-rose-400 mb-1">
              What went wrong / obstacles faced?
            </label>
            <textarea
              value={whatWentWrong}
              onChange={(e) => setWhatWentWrong(e.target.value)}
              placeholder="e.g. Spent too much time on social media after lunch..."
              rows="2"
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm focus:ring-2 focus:ring-rose-500 focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
              Quick Reason Tags (Select all that apply)
            </label>
            <div className="flex flex-wrap gap-1.5">
              {presetReasons.map((reason) => {
                const selected = selectedReasons.includes(reason);
                return (
                  <button
                    key={reason}
                    type="button"
                    onClick={() => toggleReason(reason)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-medium transition flex items-center gap-1 ${
                      selected
                        ? 'bg-rose-600 text-white shadow-sm'
                        : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-200'
                    }`}
                  >
                    {selected && <Check className="w-3 h-3" />}
                    <span>{reason}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-indigo-600 dark:text-indigo-400 mb-1">
              How can I improve tomorrow?
            </label>
            <textarea
              value={improvement}
              onChange={(e) => setImprovement(e.target.value)}
              placeholder="e.g. Keep phone in another room during study block..."
              rows="2"
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm focus:ring-2 focus:ring-indigo-500 focus:outline-none"
            />
          </div>

          <div className="flex justify-end gap-2 pt-2 border-t border-slate-100 dark:border-slate-800">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 text-sm font-medium hover:bg-slate-200"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold shadow-md transition"
            >
              Save Reflection
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ReflectionModal;

import React from 'react';
import { X, Layout, CheckCircle } from 'lucide-react';

const TemplateModal = ({ isOpen, onClose, onApplyTemplate }) => {
  if (!isOpen) return null;

  const templates = [
    {
      id: 'job_prep',
      title: 'Job Preparation Routine',
      description: 'Focused schedule for MERN stack study, DSA, full stack project building, mock interviews & job applications.',
      count: 5,
      badge: 'Recommended',
    },
    {
      id: 'fitness',
      title: 'Fitness & Health Routine',
      description: 'Structured routine centered around workouts, protein intake, hydration, cardio & adequate rest.',
      count: 5,
      badge: 'Popular',
    },
  ];

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-white dark:bg-slate-900 w-full max-w-md rounded-3xl p-6 border border-slate-200 dark:border-slate-800 space-y-4 shadow-2xl animate-in zoom-in-95 duration-200">
        <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
          <h3 className="font-bold text-lg text-slate-800 dark:text-slate-100 flex items-center gap-2">
            <Layout className="w-5 h-5 text-emerald-500" />
            <span>Apply Routine Template</span>
          </h3>
          <button
            onClick={onClose}
            className="p-1 rounded-full text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        <div className="space-y-3">
          {templates.map((tpl) => (
            <div
              key={tpl.id}
              className="p-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/60 hover:border-emerald-500 transition space-y-2"
            >
              <div className="flex items-center justify-between">
                <h4 className="font-bold text-slate-800 dark:text-slate-100">{tpl.title}</h4>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300">
                  {tpl.badge}
                </span>
              </div>
              <p className="text-xs text-slate-600 dark:text-slate-400">{tpl.description}</p>
              <div className="flex items-center justify-between pt-2">
                <span className="text-xs text-slate-500">{tpl.count} predefined tasks</span>
                <button
                  onClick={() => onApplyTemplate(tpl.id)}
                  className="px-3.5 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold transition"
                >
                  Apply Schedule
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default TemplateModal;

import React, { useState } from 'react';
import {
  CheckCircle2,
  XCircle,
  SkipForward,
  RotateCcw,
  MessageSquare,
  Clock,
  Trash2,
} from 'lucide-react';

const categoryEmojis = {
  Study: '📚',
  Coding: '💻',
  Gym: '🏋️',
  Food: '🍳',
  Sleep: '😴',
  'Job Search': '💼',
  Interview: '🧠',
  Personal: '🧘',
  Other: '📌',
};

const TaskCard = ({ task, onStatusChange, onSaveNote, onDelete }) => {
  const [showNoteInput, setShowNoteInput] = useState(false);
  const [noteText, setNoteText] = useState(task.note || '');

  const emoji = categoryEmojis[task.categorySnapshot] || '📌';

  const formatTime = (timeStr) => {
    if (!timeStr) return '';
    // Format 24h string "05:15" to 12h "5:15 AM"
    if (timeStr.includes(':')) {
      const [h, m] = timeStr.split(':');
      let hour = parseInt(h, 10);
      const ampm = hour >= 12 ? 'PM' : 'AM';
      hour = hour % 12 || 12;
      return `${hour}:${m} ${ampm}`;
    }
    return timeStr;
  };

  const handleSaveNoteSubmit = (e) => {
    e.preventDefault();
    onSaveNote(task._id, noteText);
    setShowNoteInput(false);
  };

  // Card background & border style by status
  const getCardStyle = () => {
    switch (task.status) {
      case 'completed':
        return 'bg-emerald-50/80 dark:bg-emerald-950/30 border-emerald-300 dark:border-emerald-800/60 text-slate-800 dark:text-slate-100';
      case 'missed':
        return 'bg-rose-50/80 dark:bg-rose-950/30 border-rose-300 dark:border-rose-800/60 text-slate-800 dark:text-slate-100';
      case 'skipped':
        return 'bg-slate-100/90 dark:bg-slate-800/60 border-slate-300 dark:border-slate-700/60 text-slate-600 dark:text-slate-300';
      default:
        return 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700/80 text-slate-900 dark:text-slate-100 shadow-sm';
    }
  };

  return (
    <div className={`rounded-2xl border p-4 transition-all duration-200 ${getCardStyle()}`}>
      <div className="flex items-start justify-between gap-3">
        <div className="space-y-1.5 flex-1 min-w-0">
          <div className="flex items-center gap-2 text-xs font-semibold text-slate-500 dark:text-slate-400">
            <Clock className="w-3.5 h-3.5" />
            <span>
              {formatTime(task.startTimeSnapshot)} – {formatTime(task.endTimeSnapshot)}
            </span>
            <span className="text-slate-300 dark:text-slate-600">•</span>
            <span className="px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-700/80 text-slate-700 dark:text-slate-300 font-medium">
              {emoji} {task.categorySnapshot}
            </span>
          </div>

          <h4
            className={`font-semibold text-base sm:text-lg leading-snug break-words ${
              task.status === 'completed'
                ? 'line-through text-slate-600 dark:text-slate-400'
                : ''
            }`}
          >
            {task.titleSnapshot}
          </h4>

          {task.note && !showNoteInput && (
            <p className="text-xs italic text-slate-600 dark:text-slate-300 bg-black/5 dark:bg-white/5 p-2 rounded-lg mt-1">
              💬 "{task.note}"
            </p>
          )}
        </div>

        {/* Delete option for ad-hoc / daily task */}
        {onDelete && (
          <button
            onClick={() => onDelete(task._id)}
            className="text-slate-400 hover:text-rose-500 p-1 transition"
            title="Delete task"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        )}
      </div>

      {/* Action Bar */}
      <div className="mt-3 pt-3 border-t border-black/5 dark:border-white/5 flex items-center justify-between gap-2">
        <div className="flex items-center gap-1.5 sm:gap-2">
          {/* Complete Button */}
          <button
            onClick={() => onStatusChange(task._id, task.status === 'completed' ? 'pending' : 'completed')}
            className={`flex items-center gap-1 px-3 py-1.5 rounded-xl text-xs font-semibold transition active:scale-95 ${
              task.status === 'completed'
                ? 'bg-emerald-600 text-white shadow-sm'
                : 'bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 hover:bg-emerald-200'
            }`}
          >
            <CheckCircle2 className="w-4 h-4" />
            <span>{task.status === 'completed' ? 'Completed' : 'Complete'}</span>
          </button>

          {/* Missed Button */}
          <button
            onClick={() => onStatusChange(task._id, task.status === 'missed' ? 'pending' : 'missed')}
            className={`flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-xs font-semibold transition active:scale-95 ${
              task.status === 'missed'
                ? 'bg-rose-600 text-white'
                : 'bg-rose-100 dark:bg-rose-950/60 text-rose-700 dark:text-rose-300 hover:bg-rose-200'
            }`}
          >
            <XCircle className="w-4 h-4" />
            <span>Miss</span>
          </button>

          {/* Skip Button */}
          <button
            onClick={() => onStatusChange(task._id, task.status === 'skipped' ? 'pending' : 'skipped')}
            className={`flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-xs font-semibold transition active:scale-95 ${
              task.status === 'skipped'
                ? 'bg-slate-600 text-white'
                : 'bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-300'
            }`}
          >
            <SkipForward className="w-4 h-4" />
            <span>Skip</span>
          </button>
        </div>

        {/* Note trigger button */}
        <button
          onClick={() => setShowNoteInput(!showNoteInput)}
          className={`p-1.5 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 ${
            task.note ? 'text-emerald-500 font-bold' : ''
          }`}
          title="Add Note"
        >
          <MessageSquare className="w-4 h-4" />
        </button>
      </div>

      {/* Note Edit Drawer */}
      {showNoteInput && (
        <form onSubmit={handleSaveNoteSubmit} className="mt-3 space-y-2">
          <textarea
            value={noteText}
            onChange={(e) => setNoteText(e.target.value)}
            placeholder="Add note or reflection for this task..."
            className="w-full text-xs p-2.5 rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500"
            rows="2"
          />
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setShowNoteInput(false)}
              className="text-xs px-3 py-1 rounded-lg bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-300"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="text-xs px-3 py-1 rounded-lg bg-emerald-600 text-white font-medium"
            >
              Save Note
            </button>
          </div>
        </form>
      )}
    </div>
  );
};

export default TaskCard;

import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import {
  getUserSettingsApi,
  updateUserSettingsApi,
  exportUserDataApi,
  importUserDataApi,
  resetUserDataApi,
} from '../services/api';
import Toast from '../components/Toast';
import { Settings as SettingsIcon, Sun, Moon, Bell, Shield, Download, Upload, RotateCcw, LogOut } from 'lucide-react';

const Settings = () => {
  const { user, logout, updateLocalSettings } = useAuth();
  const { theme, toggleTheme } = useTheme();

  const [settings, setSettings] = useState({
    theme: 'dark',
    completionThreshold: 80,
    weekStartDay: 'monday',
    timeFormat: '12h',
    notificationsEnabled: false,
  });

  const [toast, setToast] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showResetModal, setShowResetModal] = useState(false);

  useEffect(() => {
    const fetchSettings = async () => {
      setLoading(true);
      try {
        const res = await getUserSettingsApi();
        if (res.success) {
          setSettings(res.data);
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchSettings();
  }, []);

  const handleUpdate = async (updatedFields) => {
    const newSettings = { ...settings, ...updatedFields };
    setSettings(newSettings);
    try {
      const res = await updateUserSettingsApi(updatedFields);
      if (res.success) {
        updateLocalSettings(res.data);
        setToast({ message: 'Settings saved', type: 'success' });
      }
    } catch (err) {
      setToast({ message: 'Failed to update settings', type: 'error' });
    }
  };

  const handleToggleNotifications = async () => {
    if (!('Notification' in window)) {
      setToast({ message: 'Browser notifications not supported in this browser', type: 'info' });
      return;
    }

    if (Notification.permission === 'granted') {
      handleUpdate({ notificationsEnabled: !settings.notificationsEnabled });
    } else {
      const permission = await Notification.requestPermission();
      if (permission === 'granted') {
        handleUpdate({ notificationsEnabled: true });
        new Notification('Routine Tracker Notifications Enabled!', {
          body: 'You will receive scheduled routine reminders.',
        });
      } else {
        setToast({ message: 'Notification permission denied', type: 'error' });
      }
    }
  };

  const handleExport = async () => {
    try {
      const res = await exportUserDataApi();
      if (res.success) {
        const jsonString = `data:text/json;charset=utf-8,${encodeURIComponent(
          JSON.stringify(res.data, null, 2)
        )}`;
        const downloadAnchor = document.createElement('a');
        downloadAnchor.setAttribute('href', jsonString);
        downloadAnchor.setAttribute(
          'download',
          `routine_tracker_backup_${new Date().toISOString().split('T')[0]}.json`
        );
        document.body.appendChild(downloadAnchor);
        downloadAnchor.click();
        downloadAnchor.remove();
        setToast({ message: 'Backup JSON downloaded!', type: 'success' });
      }
    } catch (err) {
      setToast({ message: 'Export failed', type: 'error' });
    }
  };

  const handleImportFile = (e) => {
    const fileReader = new FileReader();
    if (e.target.files && e.target.files[0]) {
      fileReader.readAsText(e.target.files[0], 'UTF-8');
      fileReader.onload = async (event) => {
        try {
          const parsed = JSON.parse(event.target.result);
          const res = await importUserDataApi(parsed);
          if (res.success) {
            setToast({ message: 'Data imported successfully! Refreshing...', type: 'success' });
            setTimeout(() => window.location.reload(), 1500);
          }
        } catch (err) {
          setToast({ message: 'Invalid backup file format', type: 'error' });
        }
      };
    }
  };

  const handleResetData = async () => {
    try {
      const res = await resetUserDataApi();
      if (res.success) {
        setToast({ message: 'Data reset to default! Refreshing...', type: 'success' });
        setShowResetModal(false);
        setTimeout(() => window.location.reload(), 1500);
      }
    } catch (err) {
      setToast({ message: 'Reset failed', type: 'error' });
    }
  };

  return (
    <div className="space-y-4 max-w-2xl mx-auto p-4 pb-20">
      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}

      <div>
        <h1 className="text-2xl font-black text-slate-800 dark:text-slate-100 flex items-center gap-2">
          <SettingsIcon className="w-7 h-7 text-emerald-500" />
          <span>App Settings</span>
        </h1>
        <p className="text-xs text-slate-500 dark:text-slate-400">Preferences, backup export & account control</p>
      </div>

      {/* User Profile Card */}
      <div className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-3xl p-5 shadow-sm space-y-2">
        <h3 className="text-xs uppercase font-bold text-slate-400">Account Info</h3>
        <div className="flex items-center justify-between">
          <div>
            <h4 className="font-bold text-slate-800 dark:text-slate-100 text-base">{user?.name}</h4>
            <p className="text-xs text-slate-500">{user?.email}</p>
          </div>
          <button
            onClick={logout}
            className="flex items-center gap-1 text-xs font-semibold px-3 py-2 rounded-xl bg-rose-100 dark:bg-rose-950 text-rose-600 dark:text-rose-400 hover:bg-rose-200"
          >
            <LogOut className="w-4 h-4" />
            <span>Logout</span>
          </button>
        </div>
      </div>

      {/* Theme Settings */}
      <div className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-3xl p-5 shadow-sm space-y-3">
        <h3 className="text-xs uppercase font-bold text-slate-400">Appearance Theme</h3>
        <div className="grid grid-cols-3 gap-2">
          {[
            { id: 'light', label: 'Light', icon: Sun },
            { id: 'dark', label: 'Dark', icon: Moon },
            { id: 'system', label: 'System', icon: Shield },
          ].map((t) => {
            const Icon = t.icon;
            const isSelected = theme === t.id;
            return (
              <button
                key={t.id}
                onClick={() => {
                  toggleTheme(t.id);
                  handleUpdate({ theme: t.id });
                }}
                className={`flex flex-col items-center justify-center p-3 rounded-2xl border text-xs font-semibold transition ${
                  isSelected
                    ? 'border-emerald-500 bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400 ring-2 ring-emerald-500/20'
                    : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400 hover:bg-slate-50'
                }`}
              >
                <Icon className="w-5 h-5 mb-1" />
                <span>{t.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Routine & Streak Settings */}
      <div className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-3xl p-5 shadow-sm space-y-4">
        <h3 className="text-xs uppercase font-bold text-slate-400">Streak & Preferences</h3>

        <div>
          <div className="flex justify-between items-center text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
            <span>Daily Streak Completion Threshold</span>
            <span className="font-bold text-emerald-500">{settings.completionThreshold}%</span>
          </div>
          <input
            type="range"
            min="50"
            max="100"
            step="5"
            value={settings.completionThreshold}
            onChange={(e) => handleUpdate({ completionThreshold: Number(e.target.value) })}
            className="w-full accent-emerald-500"
          />
          <p className="text-[10px] text-slate-400">
            Completing at least {settings.completionThreshold}% of scheduled daily tasks counts toward your streak.
          </p>
        </div>

        <div className="grid grid-cols-2 gap-3 pt-2">
          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
              Time Format
            </label>
            <select
              value={settings.timeFormat}
              onChange={(e) => handleUpdate({ timeFormat: e.target.value })}
              className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs"
            >
              <option value="12h">12-Hour (AM / PM)</option>
              <option value="24h">24-Hour (05:15)</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
              Week Starts On
            </label>
            <select
              value={settings.weekStartDay}
              onChange={(e) => handleUpdate({ weekStartDay: e.target.value })}
              className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs"
            >
              <option value="monday">Monday</option>
              <option value="sunday">Sunday</option>
            </select>
          </div>
        </div>

        <div className="flex items-center justify-between pt-3 border-t border-slate-100 dark:border-slate-700">
          <div className="flex items-center gap-2">
            <Bell className="w-5 h-5 text-amber-500" />
            <div>
              <div className="text-xs font-bold text-slate-800 dark:text-slate-100">Browser Reminders</div>
              <div className="text-[10px] text-slate-400">Receive optional task reminders in browser</div>
            </div>
          </div>
          <button
            onClick={handleToggleNotifications}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition ${
              settings.notificationsEnabled
                ? 'bg-emerald-600 text-white'
                : 'bg-slate-200 dark:bg-slate-700 text-slate-600 dark:text-slate-300'
            }`}
          >
            {settings.notificationsEnabled ? 'Enabled' : 'Enable'}
          </button>
        </div>
      </div>

      {/* Data Management */}
      <div className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-3xl p-5 shadow-sm space-y-3">
        <h3 className="text-xs uppercase font-bold text-slate-400">Data Management</h3>

        <div className="flex flex-wrap gap-2">
          <button
            onClick={handleExport}
            className="flex-1 flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100"
          >
            <Download className="w-4 h-4 text-emerald-500" />
            <span>Export Backup</span>
          </button>

          <label className="flex-1 flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 cursor-pointer">
            <Upload className="w-4 h-4 text-indigo-500" />
            <span>Import Backup</span>
            <input type="file" accept=".json" onChange={handleImportFile} className="hidden" />
          </label>
        </div>

        <button
          onClick={() => setShowResetModal(true)}
          className="w-full flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-xl border border-rose-200 dark:border-rose-900/60 bg-rose-50 dark:bg-rose-950/20 text-xs font-bold text-rose-600 dark:text-rose-400 hover:bg-rose-100"
        >
          <RotateCcw className="w-4 h-4" />
          <span>Reset All Data To Default</span>
        </button>
      </div>

      {/* Reset Confirmation Modal */}
      {showResetModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 w-full max-w-sm rounded-3xl p-6 border border-slate-200 dark:border-slate-800 space-y-4 shadow-2xl">
            <h3 className="font-bold text-rose-600 dark:text-rose-400">Reset All Data?</h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              This action will reset your schedule back to default seed routines and wipe custom records. This cannot be undone unless you exported a JSON backup.
            </p>
            <div className="flex justify-end gap-2 pt-2">
              <button
                onClick={() => setShowResetModal(false)}
                className="px-3.5 py-1.5 rounded-xl bg-slate-200 dark:bg-slate-800 text-xs font-semibold"
              >
                Cancel
              </button>
              <button
                onClick={handleResetData}
                className="px-4 py-1.5 rounded-xl bg-rose-600 text-white text-xs font-semibold"
              >
                Yes, Reset Everything
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Settings;

import React, { useState } from 'react';
import { NavLink } from 'react-router-dom';
import {
  Home,
  Calendar,
  BarChart3,
  BookOpen,
  Settings,
  MoreHorizontal,
  Clock,
  AlertCircle,
  Award,
  X,
} from 'lucide-react';

const BottomNav = () => {
  const [showDrawer, setShowDrawer] = useState(false);

  const mainTabs = [
    { to: '/', label: 'Home', icon: Home },
    { to: '/calendar', label: 'Calendar', icon: Calendar },
    { to: '/statistics', label: 'Progress', icon: BarChart3 },
    { to: '/mern', label: 'MERN', icon: BookOpen },
    { to: '/settings', label: 'Settings', icon: Settings },
  ];

  const drawerItems = [
    { to: '/routines', label: 'Routine Manager', icon: Clock },
    { to: '/missed', label: 'Missed Tasks Log', icon: AlertCircle },
    { to: '/weekly', label: 'Weekly Review', icon: Award },
  ];

  return (
    <>
      {/* Mobile Bottom Navigation Bar */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 dark:bg-slate-900/95 backdrop-blur-lg border-t border-slate-200 dark:border-slate-800 px-2 py-1">
        <div className="flex items-center justify-around">
          {mainTabs.map((tab) => {
            const Icon = tab.icon;
            return (
              <NavLink
                key={tab.to}
                to={tab.to}
                end={tab.to === '/'}
                className={({ isActive }) =>
                  `flex flex-col items-center justify-center py-1.5 px-3 rounded-xl transition ${
                    isActive
                      ? 'text-emerald-600 dark:text-emerald-400 font-semibold'
                      : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                  }`
                }
              >
                <Icon className="w-5 h-5 mb-0.5" />
                <span className="text-[10px] tracking-tight">{tab.label}</span>
              </NavLink>
            );
          })}
          <button
            onClick={() => setShowDrawer(true)}
            className="flex flex-col items-center justify-center py-1.5 px-3 rounded-xl text-slate-500 dark:text-slate-400"
          >
            <MoreHorizontal className="w-5 h-5 mb-0.5" />
            <span className="text-[10px] tracking-tight">More</span>
          </button>
        </div>
      </nav>

      {/* Mobile Drawer Modal */}
      {showDrawer && (
        <div className="md:hidden fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-sm flex justify-end flex-col">
          <div className="bg-white dark:bg-slate-900 rounded-t-3xl p-5 border-t border-slate-200 dark:border-slate-800 space-y-4 animate-in slide-in-from-bottom duration-200">
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
              <h3 className="font-bold text-slate-800 dark:text-slate-100">Additional Views</h3>
              <button
                onClick={() => setShowDrawer(false)}
                className="p-1 rounded-full text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
              >
                <X className="w-6 h-6" />
              </button>
            </div>
            <div className="space-y-2">
              {drawerItems.map((item) => {
                const Icon = item.icon;
                return (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    onClick={() => setShowDrawer(false)}
                    className={({ isActive }) =>
                      `flex items-center gap-3 p-3.5 rounded-2xl text-sm font-medium transition ${
                        isActive
                          ? 'bg-emerald-50 dark:bg-emerald-950/50 text-emerald-600 dark:text-emerald-400 font-semibold'
                          : 'bg-slate-50 dark:bg-slate-800/60 text-slate-700 dark:text-slate-300'
                      }`
                    }
                  >
                    <Icon className="w-5 h-5 text-emerald-500" />
                    <span>{item.label}</span>
                  </NavLink>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default BottomNav;

import React, { useState, useEffect } from 'react';
import { getMERNTopicsApi, createMERNTopicApi, updateMERNTopicApi, deleteMERNTopicApi } from '../services/api';
import LoadingSkeleton from '../components/LoadingSkeleton';
import Toast from '../components/Toast';
import { BookOpen, CheckCircle, Clock, Plus, Trash2, Edit3 } from 'lucide-react';

const categories = ['JavaScript', 'React', 'Node.js', 'MongoDB', 'Full Stack'];

const MERNTracker = () => {
  const [activeTab, setActiveTab] = useState('JavaScript');
  const [topics, setTopics] = useState([]);
  const [metrics, setMetrics] = useState({});
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState(null);

  // Add custom topic modal
  const [showAddModal, setShowAddModal] = useState(false);
  const [newTopicName, setNewTopicName] = useState('');
  const [newTopicDiff, setNewTopicDiff] = useState('Medium');

  const loadMERNData = async () => {
    setLoading(true);
    try {
      const res = await getMERNTopicsApi();
      if (res.success) {
        setTopics(res.data);
        setMetrics(res.metrics || {});
      }
    } catch (err) {
      setToast({ message: 'Failed to load MERN curriculum', type: 'error' });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadMERNData();
  }, []);

  const handleStatusToggle = async (topicId, currentStatus) => {
    let nextStatus = 'learning';
    if (currentStatus === 'not_started') nextStatus = 'learning';
    else if (currentStatus === 'learning') nextStatus = 'completed';
    else if (currentStatus === 'completed') nextStatus = 'not_started';

    try {
      const res = await updateMERNTopicApi(topicId, { status: nextStatus });
      if (res.success) {
        loadMERNData();
      }
    } catch (err) {
      setToast({ message: 'Failed to update topic status', type: 'error' });
    }
  };

  const handleSaveNotes = async (topicId, notes) => {
    try {
      const res = await updateMERNTopicApi(topicId, { notes });
      if (res.success) {
        setToast({ message: 'Notes saved!', type: 'success' });
        loadMERNData();
      }
    } catch (err) {
      setToast({ message: 'Failed to save notes', type: 'error' });
    }
  };

  const handleAddTopic = async (e) => {
    e.preventDefault();
    if (!newTopicName) return;
    try {
      const res = await createMERNTopicApi({
        category: activeTab,
        topic: newTopicName,
        difficulty: newTopicDiff,
        status: 'not_started',
      });
      if (res.success) {
        setShowAddModal(false);
        setNewTopicName('');
        setToast({ message: 'Topic added!', type: 'success' });
        loadMERNData();
      }
    } catch (err) {
      setToast({ message: 'Failed to add topic', type: 'error' });
    }
  };

  const handleDeleteTopic = async (id) => {
    try {
      const res = await deleteMERNTopicApi(id);
      if (res.success) {
        setToast({ message: 'Topic removed', type: 'info' });
        loadMERNData();
      }
    } catch (err) {
      setToast({ message: 'Failed to delete topic', type: 'error' });
    }
  };

  const activeTopics = topics.filter((t) => t.category === activeTab);
  const currentMetric = metrics[activeTab] || { total: 0, completed: 0, percentage: 0 };

  return (
    <div className="space-y-4 max-w-3xl mx-auto p-4 pb-20">
      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}

      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-black text-slate-800 dark:text-slate-100 flex items-center gap-2">
            <BookOpen className="w-7 h-7 text-emerald-500" />
            <span>MERN Stack Tracker</span>
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400">Master full stack developer topics</p>
        </div>

        <button
          onClick={() => setShowAddModal(true)}
          className="flex items-center gap-1 text-xs font-semibold px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white shadow-md transition"
        >
          <Plus className="w-4 h-4" />
          <span>Add Topic</span>
        </button>
      </div>

      {/* Category Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto no-scrollbar py-1">
        {categories.map((cat) => {
          const m = metrics[cat] || { percentage: 0 };
          return (
            <button
              key={cat}
              onClick={() => setActiveTab(cat)}
              className={`px-4 py-2 rounded-2xl text-xs font-bold whitespace-nowrap transition flex items-center gap-2 ${
                activeTab === cat
                  ? 'bg-emerald-600 text-white shadow-md'
                  : 'bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-50'
              }`}
            >
              <span>{cat}</span>
              <span className={`px-1.5 py-0.5 rounded-full text-[10px] ${activeTab === cat ? 'bg-emerald-700 text-white' : 'bg-slate-100 dark:bg-slate-700 text-slate-500 dark:text-slate-300'}`}>
                {m.percentage}%
              </span>
            </button>
          );
        })}
      </div>

      {/* Current Category Overall Card */}
      <div className="bg-gradient-to-r from-slate-900 to-slate-800 text-white rounded-3xl p-5 border border-slate-700 shadow-md space-y-3">
        <div className="flex items-center justify-between">
          <div>
            <span className="text-[10px] uppercase font-bold tracking-wider text-emerald-400">Module Progress</span>
            <h3 className="text-xl font-extrabold">{activeTab}</h3>
          </div>
          <div className="text-right">
            <span className="text-2xl font-black text-emerald-400">{currentMetric.percentage}%</span>
            <p className="text-[10px] text-slate-400">Completed ({currentMetric.completed}/{currentMetric.total})</p>
          </div>
        </div>

        <div className="w-full bg-slate-700 h-2.5 rounded-full overflow-hidden">
          <div
            className="bg-emerald-500 h-full rounded-full transition-all duration-500"
            style={{ width: `${currentMetric.percentage}%` }}
          />
        </div>
      </div>

      {loading ? (
        <LoadingSkeleton />
      ) : (
        <div className="space-y-3">
          {activeTopics.map((t) => (
            <div
              key={t._id}
              className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl p-4 space-y-2 shadow-sm"
            >
              <div className="flex items-center justify-between gap-3">
                <div className="space-y-1 flex-1">
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300">
                      {t.difficulty}
                    </span>
                    <h4 className="font-bold text-slate-800 dark:text-slate-100 text-sm sm:text-base">{t.topic}</h4>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => handleStatusToggle(t._id, t.status)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition ${
                      t.status === 'completed'
                        ? 'bg-emerald-600 text-white'
                        : t.status === 'learning'
                        ? 'bg-amber-500 text-white'
                        : 'bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300'
                    }`}
                  >
                    {t.status === 'completed' ? '☑ Completed' : t.status === 'learning' ? '🔄 Learning' : '☐ Not Started'}
                  </button>

                  <button
                    onClick={() => handleDeleteTopic(t._id)}
                    className="p-1.5 rounded-lg text-slate-400 hover:text-rose-500"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Add Topic Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 w-full max-w-sm rounded-3xl p-6 border border-slate-200 dark:border-slate-800 space-y-4 shadow-2xl">
            <h3 className="font-bold text-slate-800 dark:text-slate-100">Add Topic to {activeTab}</h3>
            <form onSubmit={handleAddTopic} className="space-y-3">
              <input
                type="text"
                placeholder="Topic title"
                value={newTopicName}
                onChange={(e) => setNewTopicName(e.target.value)}
                required
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
              <select
                value={newTopicDiff}
                onChange={(e) => setNewTopicDiff(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs"
              >
                <option value="Easy">Easy</option>
                <option value="Medium">Medium</option>
                <option value="Hard">Hard</option>
              </select>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-3.5 py-1.5 rounded-xl bg-slate-200 dark:bg-slate-800 text-xs font-semibold"
                >
                  Cancel
                </button>
                <button type="submit" className="px-4 py-1.5 rounded-xl bg-emerald-600 text-white text-xs font-semibold">
                  Add Topic
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default MERNTracker;

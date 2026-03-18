import { useState, useEffect } from 'react';
import { Plus, CheckCircle2, Circle, Clock, Flag, Trash2, User, X } from 'lucide-react';
import { tasksAPI, channelsAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';
import Avatar from './Avatar';

const COLUMNS = [
  { id: 'todo',        label: 'К выполнению', color: 'text-gray-400',   dot: 'bg-gray-400' },
  { id: 'in_progress', label: 'В процессе',   color: 'text-yellow-400', dot: 'bg-yellow-400' },
  { id: 'done',        label: 'Готово',        color: 'text-green-400',  dot: 'bg-green-400' },
];
const PRIORITY = {
  high:   { label: 'Высокий',  color: 'text-red-400' },
  medium: { label: 'Средний',  color: 'text-yellow-400' },
  low:    { label: 'Низкий',   color: 'text-green-400' },
};

export default function TaskBoard({ channel, prefillTask, onTaskCreated }) {
  const { user } = useAuth();
  const [tasks, setTasks] = useState([]);
  const [members, setMembers] = useState([]);
  const [showCreate, setShowCreate] = useState(false);
  const [form, setForm] = useState({ title: '', description: '', priority: 'medium', assigned_to: '', due_date: '' });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!channel) return;
    tasksAPI.get(channel.id).then(r => setTasks(r.data || [])).catch(() => {});
    channelsAPI.members(channel.id).then(r => setMembers(r.data || [])).catch(() => {});
  }, [channel?.id]);

  useEffect(() => {
    if (prefillTask) {
      setForm(p => ({ ...p, title: prefillTask.content.slice(0, 80) }));
      setShowCreate(true);
    }
  }, [prefillTask]);

  const createTask = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await tasksAPI.create({
        channel_id: channel.id,
        title: form.title,
        description: form.description,
        priority: form.priority,
        assigned_to: form.assigned_to || null,
        due_date: form.due_date || null,
        message_id: prefillTask?.id || null,
      });
      setTasks(p => [res.data, ...p]);
      setShowCreate(false);
      setForm({ title: '', description: '', priority: 'medium', assigned_to: '', due_date: '' });
      onTaskCreated?.();
    } catch {}
    setLoading(false);
  };

  const updateStatus = async (taskId, status) => {
    await tasksAPI.update(taskId, { status });
    setTasks(p => p.map(t => t.id === taskId ? { ...t, status } : t));
  };

  const deleteTask = async (taskId) => {
    await tasksAPI.delete(taskId);
    setTasks(p => p.filter(t => t.id !== taskId));
  };

  if (!channel) return null;

  return (
    <div className="h-full flex flex-col min-h-0">
      {/* Заголовок */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-white/5 flex-shrink-0">
        <h3 className="font-semibold text-white text-sm truncate">#{channel.name} — задачи</h3>
        <button
          onClick={() => setShowCreate(true)}
          className="btn-accent flex items-center gap-1 text-xs px-3 py-1.5 flex-shrink-0 ml-2"
        >
          <Plus size={14} /> Задача
        </button>
      </div>

      {/* Канбан — горизонтальный скролл на мобиле */}
      <div className="flex-1 overflow-x-auto overflow-y-hidden">
        <div className="flex gap-3 h-full p-3" style={{ minWidth: `${COLUMNS.length * 280}px` }}>
          {COLUMNS.map(col => {
            const colTasks = tasks.filter(t => t.status === col.id);
            return (
              <div key={col.id} className="flex flex-col bg-sidebar rounded-lg overflow-hidden" style={{ width: '272px', minWidth: '272px' }}>
                <div className="px-3 py-2.5 flex items-center gap-2 border-b border-white/5 flex-shrink-0">
                  <span className={`w-2 h-2 rounded-full flex-shrink-0 ${col.dot}`} />
                  <span className={`text-xs font-semibold uppercase tracking-wide ${col.color}`}>{col.label}</span>
                  <span className="ml-auto text-xs text-gray-500 bg-white/5 rounded-full w-5 h-5 flex items-center justify-center flex-shrink-0">
                    {colTasks.length}
                  </span>
                </div>
                <div className="flex-1 overflow-y-auto p-2 space-y-2">
                  {colTasks.map(task => (
                    <TaskCard
                      key={task.id}
                      task={task}
                      onStatusChange={updateStatus}
                      onDelete={deleteTask}
                      currentUser={user}
                    />
                  ))}
                  {colTasks.length === 0 && (
                    <p className="text-xs text-gray-600 text-center py-6">Пусто</p>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Модалка создания */}
      {showCreate && (
        <div
          className="fixed inset-0 bg-black/60 flex items-end sm:items-center justify-center z-50 p-0 sm:p-4"
          onClick={() => { setShowCreate(false); onTaskCreated?.(); }}
        >
          <div
            className="bg-main rounded-t-2xl sm:rounded-xl p-5 w-full sm:max-w-md shadow-2xl"
            onClick={e => e.stopPropagation()}
          >
            {/* Ручка для мобила */}
            <div className="w-10 h-1 bg-white/20 rounded-full mx-auto mb-4 sm:hidden" />
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-base font-bold text-white">Новая задача</h2>
              <button
                onClick={() => { setShowCreate(false); onTaskCreated?.(); }}
                className="text-gray-500 hover:text-gray-300 p-1"
              >
                <X size={18} />
              </button>
            </div>
            <form onSubmit={createTask} className="space-y-3">
              <input
                className="input-dark"
                placeholder="Название задачи *"
                value={form.title}
                onChange={e => setForm(p => ({ ...p, title: e.target.value }))}
                required
                autoFocus
              />
              <textarea
                className="input-dark resize-none"
                rows={2}
                placeholder="Описание (опционально)"
                value={form.description}
                onChange={e => setForm(p => ({ ...p, description: e.target.value }))}
              />
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs text-gray-400 uppercase tracking-wide font-semibold block mb-1">Приоритет</label>
                  <select
                    className="input-dark"
                    value={form.priority}
                    onChange={e => setForm(p => ({ ...p, priority: e.target.value }))}
                  >
                    <option value="low">Низкий</option>
                    <option value="medium">Средний</option>
                    <option value="high">Высокий</option>
                  </select>
                </div>
                <div>
                  <label className="text-xs text-gray-400 uppercase tracking-wide font-semibold block mb-1">Срок</label>
                  <input
                    type="date"
                    className="input-dark"
                    value={form.due_date}
                    onChange={e => setForm(p => ({ ...p, due_date: e.target.value }))}
                  />
                </div>
              </div>
              <div>
                <label className="text-xs text-gray-400 uppercase tracking-wide font-semibold block mb-1">Исполнитель</label>
                <select
                  className="input-dark"
                  value={form.assigned_to}
                  onChange={e => setForm(p => ({ ...p, assigned_to: e.target.value }))}
                >
                  <option value="">— Не назначен —</option>
                  {members.map(m => (
                    <option key={m.id} value={m.id}>{m.display_name || m.username}</option>
                  ))}
                </select>
              </div>
              <div className="flex gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => { setShowCreate(false); onTaskCreated?.(); }}
                  className="btn-ghost flex-1"
                >
                  Отмена
                </button>
                <button type="submit" disabled={loading} className="btn-accent flex-1">
                  {loading ? 'Создаём...' : 'Создать'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

function TaskCard({ task, onStatusChange, onDelete, currentUser }) {
  const [expanded, setExpanded] = useState(false);
  const pr = PRIORITY[task.priority] || PRIORITY.medium;
  const nextStatus = { todo: 'in_progress', in_progress: 'done', done: 'todo' };

  return (
    <div className="task-card group" onClick={() => setExpanded(p => !p)}>
      <div className="flex items-start gap-2">
        <button
          onClick={e => { e.stopPropagation(); onStatusChange(task.id, nextStatus[task.status]); }}
          className="mt-0.5 flex-shrink-0 text-gray-500 hover:text-accent transition-colors active:scale-90 p-0.5 -m-0.5"
        >
          {task.status === 'done'
            ? <CheckCircle2 size={16} className="text-green-400" />
            : <Circle size={16} />
          }
        </button>

        <div className="flex-1 min-w-0">
          <p className={`text-sm font-medium leading-snug break-words ${
            task.status === 'done' ? 'line-through text-gray-500' : 'text-gray-200'
          }`}>
            {task.title}
          </p>
          <div className="flex items-center gap-2 mt-1.5 flex-wrap">
            <span className={`text-[11px] font-medium flex items-center gap-0.5 ${pr.color}`}>
              <Flag size={10} />{pr.label}
            </span>
            {task.due_date && (
              <span className="text-[11px] text-gray-500 flex items-center gap-0.5">
                <Clock size={10} />
                {new Date(task.due_date).toLocaleDateString('ru-RU', { day: 'numeric', month: 'short' })}
              </span>
            )}
            {task.assigned_name && (
              <span className="text-[11px] text-gray-500 flex items-center gap-1">
                <User size={10} />{task.assigned_name}
              </span>
            )}
          </div>
          {expanded && task.description && (
            <p className="text-xs text-gray-400 mt-2 leading-relaxed">{task.description}</p>
          )}
        </div>

        {task.created_by === currentUser?.id && (
          <button
            onClick={e => { e.stopPropagation(); onDelete(task.id); }}
            className="opacity-0 group-hover:opacity-100 text-gray-600 hover:text-red-400 transition-all flex-shrink-0 p-1 active:scale-90"
          >
            <Trash2 size={13} />
          </button>
        )}
      </div>
    </div>
  );
}

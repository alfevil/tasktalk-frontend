import { useState, useEffect } from 'react';
import { X, Camera, Check, UserCheck, Clock, Bell } from 'lucide-react';
import { usersAPI, friendsAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';
import Avatar from './Avatar';
import FriendButton from './FriendButton';

export default function ProfileModal({ onClose }) {
  const { user, setUser } = useAuth();
  const [tab, setTab] = useState('profile'); // profile | friends
  const [form, setForm] = useState({
    display_name: user?.display_name || '',
    bio: user?.bio || '',
    avatar_url: user?.avatar_url || '',
  });
  const [friends, setFriends] = useState([]);
  const [pending, setPending] = useState([]);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    friendsAPI.list().then(r => setFriends(r.data || [])).catch(() => {});
    friendsAPI.pending().then(r => setPending(r.data || [])).catch(() => {});
  }, []);

  const save = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await usersAPI.updateMe(form);
      setUser(prev => ({ ...prev, ...res.data }));
      setSaved(true);
      setTimeout(() => setSaved(false), 2000);
    } catch {}
    setSaving(false);
  };

  const acceptFriend = async (friendship) => {
    const r = await friendsAPI.respond(friendship.id, 'accepted');
    setPending(p => p.filter(f => f.id !== friendship.id));
    setFriends(prev => [...prev, { ...friendship, friendship_status: 'accepted' }]);
  };

  const declineFriend = async (friendship) => {
    await friendsAPI.respond(friendship.id, 'declined');
    setPending(p => p.filter(f => f.id !== friendship.id));
  };

  const removeFriend = async (userId) => {
    if (!window.confirm('Удалить из друзей?')) return;
    await friendsAPI.remove(userId);
    setFriends(p => p.filter(f => f.id !== userId));
  };

  const TABS = [
    { id: 'profile', label: 'Профиль' },
    { id: 'friends', label: 'Друзья', badge: pending.length },
  ];

  return (
    <div className="fixed inset-0 bg-black/60 flex items-end sm:items-center justify-center z-50 p-0 sm:p-4" onClick={onClose}>
      <div
        className="bg-[#1a1d21] rounded-t-2xl sm:rounded-2xl w-full sm:max-w-md shadow-2xl overflow-hidden max-h-[90vh] flex flex-col"
        onClick={e => e.stopPropagation()}
      >
        {/* Ручка (мобайл) */}
        <div className="w-10 h-1 bg-white/20 rounded-full mx-auto mt-3 sm:hidden flex-shrink-0" />

        {/* Заголовок */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-white/5 flex-shrink-0">
          <h2 className="text-base font-bold text-white">Настройки</h2>
          <button onClick={onClose} className="text-gray-500 hover:text-gray-300 transition-colors p-1.5 rounded-lg hover:bg-white/10">
            <X size={18} />
          </button>
        </div>

        {/* Табы */}
        <div className="flex border-b border-white/5 flex-shrink-0">
          {TABS.map(t => (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              className={`flex-1 flex items-center justify-center gap-1.5 py-3 text-sm font-medium transition-colors relative ${
                tab === t.id ? 'text-white' : 'text-gray-500 hover:text-gray-300'
              }`}
            >
              {t.label}
              {t.badge > 0 && (
                <span className="bg-red-500 text-white text-[10px] font-bold w-4 h-4 rounded-full flex items-center justify-center">
                  {t.badge}
                </span>
              )}
              {tab === t.id && (
                <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-accent rounded-full" />
              )}
            </button>
          ))}
        </div>

        {/* Контент — скроллится */}
        <div className="flex-1 overflow-y-auto">

          {/* Профиль */}
          {tab === 'profile' && (
            <form onSubmit={save} className="p-5 space-y-4">
              {/* Аватар */}
              <div className="flex flex-col items-center gap-3 mb-6">
                <div className="relative group">
                  <Avatar user={{ ...user, ...form }} size={20} />
                  <div className="absolute inset-0 bg-black/40 rounded-full opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                    <Camera size={20} className="text-white" />
                  </div>
                </div>
                <div className="w-full">
                  <label className="text-xs text-gray-400 uppercase tracking-wide font-semibold block mb-1.5">
                    URL аватара
                  </label>
                  <input
                    className="input-dark text-sm"
                    placeholder="https://example.com/avatar.jpg"
                    value={form.avatar_url}
                    onChange={e => setForm(p => ({ ...p, avatar_url: e.target.value }))}
                  />
                </div>
              </div>

              {/* Имя пользователя (readonly) */}
              <div>
                <label className="text-xs text-gray-400 uppercase tracking-wide font-semibold block mb-1.5">
                  Имя пользователя
                </label>
                <div className="input-dark text-sm text-gray-500 cursor-not-allowed opacity-60">
                  @{user?.username}
                </div>
                <p className="text-[11px] text-gray-600 mt-1">Изменить нельзя</p>
              </div>

              {/* Email (readonly) */}
              <div>
                <label className="text-xs text-gray-400 uppercase tracking-wide font-semibold block mb-1.5">
                  Email
                </label>
                <div className="input-dark text-sm text-gray-500 cursor-not-allowed opacity-60">
                  {user?.email}
                </div>
              </div>

              {/* Отображаемое имя */}
              <div>
                <label className="text-xs text-gray-400 uppercase tracking-wide font-semibold block mb-1.5">
                  Отображаемое имя
                </label>
                <input
                  className="input-dark text-sm"
                  placeholder="Иван Иванов"
                  value={form.display_name}
                  onChange={e => setForm(p => ({ ...p, display_name: e.target.value }))}
                />
              </div>

              {/* О себе */}
              <div>
                <label className="text-xs text-gray-400 uppercase tracking-wide font-semibold block mb-1.5">
                  О себе
                </label>
                <textarea
                  className="input-dark text-sm resize-none"
                  rows={3}
                  placeholder="Расскажи немного о себе..."
                  value={form.bio}
                  onChange={e => setForm(p => ({ ...p, bio: e.target.value }))}
                  maxLength={200}
                />
                <p className="text-[11px] text-gray-600 mt-1 text-right">{form.bio.length}/200</p>
              </div>

              <button
                type="submit"
                disabled={saving}
                className={`btn-accent w-full py-2.5 flex items-center justify-center gap-2 ${saved ? 'bg-green-500 hover:bg-green-500' : ''}`}
              >
                {saved ? (
                  <><Check size={16} /> Сохранено!</>
                ) : saving ? (
                  'Сохраняем...'
                ) : (
                  'Сохранить изменения'
                )}
              </button>
            </form>
          )}

          {/* Друзья */}
          {tab === 'friends' && (
            <div className="p-5 space-y-4">
              {/* Входящие запросы */}
              {pending.length > 0 && (
                <div>
                  <div className="flex items-center gap-2 mb-3">
                    <Bell size={14} className="text-red-400" />
                    <h3 className="text-xs font-semibold text-gray-400 uppercase tracking-wide">
                      Входящие запросы ({pending.length})
                    </h3>
                  </div>
                  <div className="space-y-2">
                    {pending.map(f => (
                      <div key={f.id} className="flex items-center gap-3 bg-white/5 rounded-xl p-3">
                        <Avatar user={f} size={9} />
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium text-white truncate">{f.display_name || f.username}</p>
                          <p className="text-xs text-gray-500">@{f.username}</p>
                        </div>
                        <div className="flex items-center gap-1.5 flex-shrink-0">
                          <button
                            onClick={() => acceptFriend(f)}
                            className="w-8 h-8 bg-accent hover:bg-accent-hover rounded-lg flex items-center justify-center transition-colors active:scale-90"
                          >
                            <UserCheck size={15} className="text-white" />
                          </button>
                          <button
                            onClick={() => declineFriend(f)}
                            className="w-8 h-8 bg-white/5 hover:bg-red-500/20 rounded-lg flex items-center justify-center transition-colors active:scale-90 text-gray-400 hover:text-red-400"
                          >
                            <X size={15} />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Список друзей */}
              <div>
                <h3 className="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-3">
                  Друзья — {friends.length}
                </h3>
                {friends.length === 0 ? (
                  <div className="text-center py-10">
                    <p className="text-gray-600 text-sm">Пока нет друзей</p>
                    <p className="text-gray-700 text-xs mt-1">Нажми «Добавить в друзья» на профиле участника</p>
                  </div>
                ) : (
                  <div className="space-y-2">
                    {friends.map(f => (
                      <div key={f.id} className="flex items-center gap-3 bg-white/5 rounded-xl p-3 group">
                        <div className="relative flex-shrink-0">
                          <Avatar user={f} size={9} />
                          <span className={`absolute -bottom-0.5 -right-0.5 w-3 h-3 rounded-full border-2 border-[#1a1d21] ${
                            f.status === 'online' ? 'bg-online' : 'bg-offline'
                          }`} />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium text-white truncate">{f.display_name || f.username}</p>
                          <p className={`text-xs ${f.status === 'online' ? 'text-online' : 'text-gray-500'}`}>
                            {f.status === 'online' ? 'Онлайн' : 'Оффлайн'}
                          </p>
                        </div>
                        <button
                          onClick={() => removeFriend(f.id)}
                          className="opacity-0 group-hover:opacity-100 w-7 h-7 text-gray-500 hover:text-red-400 hover:bg-red-500/10 rounded-lg flex items-center justify-center transition-all"
                        >
                          <X size={14} />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

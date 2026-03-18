import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Hash, Plus, LogOut, ChevronDown, MessageCircle, X, Settings } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { channelsAPI, usersAPI } from '../services/api';
import Avatar from './Avatar';
import ProfileModal from './ProfileModal';
import UserProfileModal from './UserProfileModal';

export default function Sidebar({ onSelectChannel, onSelectDM, activeId, isOpen, onClose }) {
  const { user, logout } = useAuth();
  const nav = useNavigate();
  const [channels, setChannels] = useState([]);
  const [users, setUsers] = useState([]);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showProfile, setShowProfile] = useState(false);
  const [viewingUserId, setViewingUserId] = useState(null);
  const [newCh, setNewCh] = useState({ name: '', description: '' });
  const [openSections, setOpenSections] = useState({ channels: true, dms: true });

  useEffect(() => {
    channelsAPI.mine().then(r => setChannels(r.data || [])).catch(() => {});
    usersAPI.all().then(r => setUsers(r.data || [])).catch(() => {});
  }, []);

  const createChannel = async (e) => {
    e.preventDefault();
    if (!newCh.name.trim()) return;
    try {
      const res = await channelsAPI.create({
        name: newCh.name.trim().toLowerCase().replace(/\s+/g, '-'),
        description: newCh.description,
      });
      setChannels(p => [...p, res.data]);
      setShowCreateModal(false);
      setNewCh({ name: '', description: '' });
      onSelectChannel(res.data);
      onClose?.();
    } catch {}
  };

  const handleLogout = async () => { await logout(); nav('/login'); };

  const handleSelect = (fn, arg) => { fn(arg); onClose?.(); };

  const otherUsers = users.filter(u => u.id !== user?.id);

  return (
    <>
      {/* Оверлей мобайл */}
      {isOpen && <div className="fixed inset-0 bg-black/50 z-30 md:hidden" onClick={onClose} />}

      <div className={`
        fixed md:relative inset-y-0 left-0 z-40 md:z-auto
        w-72 md:w-60 bg-sidebar flex flex-col h-full
        transform transition-transform duration-300 ease-in-out
        ${isOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'}
      `}>
        {/* Шапка */}
        <div className="px-4 py-3 border-b border-white/5 flex items-center justify-between flex-shrink-0">
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 bg-accent rounded flex items-center justify-center">
              <MessageCircle size={13} className="text-white" />
            </div>
            <span className="font-semibold text-white text-sm">TaskTalk</span>
          </div>
          <button onClick={onClose} className="md:hidden text-gray-500 hover:text-gray-300 transition-colors p-1">
            <X size={18} />
          </button>
        </div>

        {/* Список */}
        <div className="flex-1 overflow-y-auto py-2">
          {/* Каналы */}
          <div className="mb-1">
            <button
              onClick={() => setOpenSections(p => ({ ...p, channels: !p.channels }))}
              className="flex items-center justify-between w-full px-2 py-1.5 text-xs font-semibold text-gray-500 hover:text-gray-300 uppercase tracking-wide transition-colors"
            >
              <div className="flex items-center gap-1">
                <ChevronDown size={12} className={`transition-transform ${openSections.channels ? '' : '-rotate-90'}`} />
                Каналы
              </div>
              <button onClick={e => { e.stopPropagation(); setShowCreateModal(true); }}
                className="hover:text-white hover:bg-white/10 rounded p-1 transition-colors">
                <Plus size={14} />
              </button>
            </button>

            {openSections.channels && channels.map(ch => (
              <button key={ch.id} onClick={() => handleSelect(onSelectChannel, ch)}
                className={`channel-btn ${activeId === ch.id ? 'active' : ''}`}>
                <Hash size={16} className="flex-shrink-0 opacity-60" />
                <span className="truncate">{ch.name}</span>
                {ch.open_tasks > 0 && (
                  <span className="ml-auto bg-accent text-white text-[10px] font-bold px-1.5 py-0.5 rounded-full flex-shrink-0">
                    {ch.open_tasks}
                  </span>
                )}
              </button>
            ))}
          </div>

          {/* DM */}
          <div className="mt-3">
            <button onClick={() => setOpenSections(p => ({ ...p, dms: !p.dms }))}
              className="flex items-center w-full px-2 py-1.5 text-xs font-semibold text-gray-500 hover:text-gray-300 uppercase tracking-wide transition-colors">
              <ChevronDown size={12} className={`mr-1 transition-transform ${openSections.dms ? '' : '-rotate-90'}`} />
              Личные сообщения
            </button>

            {openSections.dms && otherUsers.map(u => (
              <div key={u.id} className={`channel-btn group ${activeId === `dm-${u.id}` ? 'active' : ''}`}>
                {/* Клик по аватару — открыть профиль */}
                <button
                  onClick={() => { setViewingUserId(u.id); }}
                  className="relative flex-shrink-0"
                >
                  <Avatar user={u} size={6} />
                  <span className={`absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 rounded-full border-2 border-sidebar ${
                    u.status === 'online' ? 'bg-online' : 'bg-offline'
                  }`} />
                </button>
                {/* Клик по имени — открыть DM */}
                <button
                  onClick={() => handleSelect(onSelectDM, u)}
                  className="truncate text-sm flex-1 text-left"
                >
                  {u.display_name || u.username}
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* Юзер-бар */}
        <div className="border-t border-white/5 p-2 flex items-center gap-2 flex-shrink-0">
          <button onClick={() => setShowProfile(true)} className="relative flex-shrink-0 group">
            <Avatar user={user} size={8} />
            <span className="absolute -bottom-0.5 -right-0.5 w-3 h-3 bg-online rounded-full border-2 border-sidebar" />
          </button>
          <button onClick={() => setShowProfile(true)} className="flex-1 min-w-0 text-left hover:opacity-80 transition-opacity">
            <p className="text-sm font-medium text-white truncate">{user?.display_name || user?.username}</p>
            <p className="text-xs text-gray-500 truncate">@{user?.username}</p>
          </button>
          <button onClick={() => setShowProfile(true)}
            className="text-gray-500 hover:text-gray-300 transition-colors p-2 rounded-lg hover:bg-white/10 flex-shrink-0">
            <Settings size={15} />
          </button>
          <button onClick={handleLogout}
            className="text-gray-500 hover:text-gray-300 transition-colors p-2 rounded-lg hover:bg-white/10 flex-shrink-0">
            <LogOut size={15} />
          </button>
        </div>
      </div>

      {/* Модалка создания канала */}
      {showCreateModal && (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4" onClick={() => setShowCreateModal(false)}>
          <div className="bg-main rounded-xl p-6 w-full max-w-sm shadow-2xl" onClick={e => e.stopPropagation()}>
            <h2 className="text-lg font-bold text-white mb-4">Создать канал</h2>
            <form onSubmit={createChannel} className="space-y-3">
              <div>
                <label className="text-xs text-gray-400 uppercase tracking-wide font-semibold block mb-1">Название</label>
                <div className="flex items-center bg-input rounded px-3">
                  <Hash size={14} className="text-gray-500 mr-1 flex-shrink-0" />
                  <input className="bg-transparent py-2.5 text-sm text-gray-200 outline-none flex-1 placeholder-gray-500"
                    placeholder="мой-канал" value={newCh.name}
                    onChange={e => setNewCh(p => ({ ...p, name: e.target.value }))} autoFocus />
                </div>
              </div>
              <div>
                <label className="text-xs text-gray-400 uppercase tracking-wide font-semibold block mb-1">Описание</label>
                <input className="input-dark" placeholder="О чём этот канал?" value={newCh.description}
                  onChange={e => setNewCh(p => ({ ...p, description: e.target.value }))} />
              </div>
              <div className="flex gap-2 pt-2">
                <button type="button" onClick={() => setShowCreateModal(false)} className="btn-ghost flex-1">Отмена</button>
                <button type="submit" className="btn-accent flex-1">Создать</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Свой профиль */}
      {showProfile && <ProfileModal onClose={() => setShowProfile(false)} />}

      {/* Профиль другого юзера */}
      {viewingUserId && (
        <UserProfileModal
          userId={viewingUserId}
          onClose={() => setViewingUserId(null)}
          onDM={(u) => { handleSelect(onSelectDM, u); setViewingUserId(null); }}
        />
      )}
    </>
  );
}

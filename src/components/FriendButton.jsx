import { useState, useEffect } from 'react';
import { UserPlus, UserCheck, UserX, Clock } from 'lucide-react';
import { friendsAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';

export default function FriendButton({ userId, size = 'sm' }) {
  const { user: me } = useAuth();
  const [friendship, setFriendship] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!userId || userId === me?.id) { setLoading(false); return; }
    friendsAPI.status(userId)
      .then(r => setFriendship(r.data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [userId, me?.id]);

  if (!userId || userId === me?.id || loading) return null;

  // Определяем состояние
  const isFriend = friendship?.status === 'accepted';
  const isPending = friendship?.status === 'pending';
  const iSentRequest = isPending && friendship?.requester_id === me?.id;
  const theyRequestedMe = isPending && friendship?.requester_id !== me?.id;

  const baseClass = size === 'sm'
    ? 'flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all active:scale-95'
    : 'flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all active:scale-95';

  // Уже друзья
  if (isFriend) {
    return (
      <button
        onClick={async () => {
          if (!window.confirm('Удалить из друзей?')) return;
          await friendsAPI.remove(userId);
          setFriendship(null);
        }}
        className={`${baseClass} bg-green-500/10 text-green-400 hover:bg-red-500/10 hover:text-red-400 border border-green-500/20 hover:border-red-500/20`}
      >
        <UserCheck size={size === 'sm' ? 13 : 16} />
        <span>В друзьях</span>
      </button>
    );
  }

  // Я отправил запрос
  if (iSentRequest) {
    return (
      <button
        onClick={async () => {
          await friendsAPI.remove(userId);
          setFriendship(null);
        }}
        className={`${baseClass} bg-white/5 text-gray-400 hover:bg-red-500/10 hover:text-red-400 border border-white/10`}
      >
        <Clock size={size === 'sm' ? 13 : 16} />
        <span>Запрос отправлен</span>
      </button>
    );
  }

  // Они отправили запрос мне
  if (theyRequestedMe) {
    return (
      <div className="flex items-center gap-2">
        <button
          onClick={async () => {
            const r = await friendsAPI.respond(friendship.id, 'accepted');
            setFriendship(r.data);
          }}
          className={`${baseClass} bg-accent text-white hover:bg-accent-hover`}
        >
          <UserCheck size={size === 'sm' ? 13 : 16} />
          <span>Принять</span>
        </button>
        <button
          onClick={async () => {
            await friendsAPI.respond(friendship.id, 'declined');
            setFriendship(null);
          }}
          className={`${baseClass} bg-white/5 text-gray-400 hover:bg-red-500/10 hover:text-red-400 border border-white/10`}
        >
          <UserX size={size === 'sm' ? 13 : 16} />
        </button>
      </div>
    );
  }

  // Не друзья — добавить
  return (
    <button
      onClick={async () => {
        setLoading(true);
        try {
          const r = await friendsAPI.request(userId);
          setFriendship(r.data);
        } catch {}
        setLoading(false);
      }}
      className={`${baseClass} bg-accent hover:bg-accent-hover text-white`}
    >
      <UserPlus size={size === 'sm' ? 13 : 16} />
      <span>Добавить в друзья</span>
    </button>
  );
}

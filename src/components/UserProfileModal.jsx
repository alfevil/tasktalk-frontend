import { useState, useEffect } from 'react';
import { X, MessageCircle, Hash } from 'lucide-react';
import { usersAPI } from '../services/api';
import Avatar from './Avatar';
import FriendButton from './FriendButton';

export default function UserProfileModal({ userId, onClose, onDM }) {
  const [profile, setProfile] = useState(null);

  useEffect(() => {
    if (!userId) return;
    usersAPI.get(userId).then(r => setProfile(r.data)).catch(() => {});
  }, [userId]);

  if (!userId) return null;

  return (
    <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4" onClick={onClose}>
      <div className="bg-[#1a1d21] rounded-2xl w-full max-w-sm shadow-2xl overflow-hidden" onClick={e => e.stopPropagation()}>
        {/* Шапка с градиентом */}
        <div className="relative h-24 bg-gradient-to-br from-accent/40 to-purple-600/30">
          <button
            onClick={onClose}
            className="absolute top-3 right-3 text-white/60 hover:text-white transition-colors p-1.5 rounded-lg hover:bg-white/10"
          >
            <X size={16} />
          </button>
        </div>

        {/* Аватар поверх шапки */}
        <div className="px-5 pb-5">
          <div className="flex items-end justify-between -mt-8 mb-3">
            <div className="relative">
              <div className="ring-4 ring-[#1a1d21] rounded-full">
                <Avatar user={profile} size={16} />
              </div>
              {profile && (
                <span className={`absolute bottom-1 right-1 w-3.5 h-3.5 rounded-full border-2 border-[#1a1d21] ${
                  profile.status === 'online' ? 'bg-online' : 'bg-offline'
                }`} />
              )}
            </div>
            {profile && (
              <div className="flex items-center gap-2 mt-8">
                <FriendButton userId={profile.id} size="sm" />
                {onDM && (
                  <button
                    onClick={() => { onDM(profile); onClose(); }}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-white/5 text-gray-300 hover:bg-white/10 border border-white/10 transition-all active:scale-95"
                  >
                    <MessageCircle size={13} />
                    Написать
                  </button>
                )}
              </div>
            )}
          </div>

          {profile ? (
            <>
              <div className="mb-4">
                <h2 className="text-lg font-bold text-white">{profile.display_name || profile.username}</h2>
                <p className="text-sm text-gray-500">@{profile.username}</p>
                <span className={`inline-flex items-center gap-1 text-xs mt-1 ${
                  profile.status === 'online' ? 'text-online' : 'text-gray-500'
                }`}>
                  <span className={`w-1.5 h-1.5 rounded-full ${profile.status === 'online' ? 'bg-online' : 'bg-gray-500'}`} />
                  {profile.status === 'online' ? 'Онлайн' : 'Оффлайн'}
                </span>
              </div>

              {profile.bio && (
                <div className="bg-white/5 rounded-xl p-3 mb-3">
                  <p className="text-xs text-gray-400 font-semibold uppercase tracking-wide mb-1">О себе</p>
                  <p className="text-sm text-gray-200 leading-relaxed">{profile.bio}</p>
                </div>
              )}

              <div className="text-xs text-gray-500 bg-white/5 rounded-xl p-3">
                <p className="font-semibold uppercase tracking-wide mb-1 text-gray-400">Участник TaskTalk</p>
                <p>{profile.email}</p>
              </div>
            </>
          ) : (
            <div className="flex justify-center py-8">
              <div className="w-6 h-6 border-2 border-accent border-t-transparent rounded-full animate-spin" />
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

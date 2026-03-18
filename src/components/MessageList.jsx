import { useEffect, useRef } from 'react';
import { CheckSquare } from 'lucide-react';
import Avatar from './Avatar';

function formatTime(ts) {
  return new Date(ts).toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' });
}
function formatDate(ts) {
  const d = new Date(ts);
  const today = new Date();
  if (d.toDateString() === today.toDateString()) return 'Сегодня';
  const yesterday = new Date(today); yesterday.setDate(today.getDate() - 1);
  if (d.toDateString() === yesterday.toDateString()) return 'Вчера';
  return d.toLocaleDateString('ru-RU', { day: 'numeric', month: 'long' });
}

const PRIORITY_COLORS = { high: 'text-red-400', medium: 'text-yellow-400', low: 'text-green-400' };
const STATUS_LABELS = { todo: 'К выполнению', in_progress: 'В процессе', done: 'Готово' };

export default function MessageList({ messages, currentUser, onCreateTask }) {
  const bottomRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  if (!messages.length) {
    return (
      <div className="flex-1 flex items-center justify-center p-4">
        <p className="text-gray-500 text-sm text-center">Сообщений пока нет. Напиши первым!</p>
      </div>
    );
  }

  let lastDate = null;
  let lastSender = null;
  let lastTime = null;

  return (
    <div className="flex-1 overflow-y-auto px-3 py-2">
      {messages.map((msg) => {
        const msgDate = formatDate(msg.created_at);
        const showDate = msgDate !== lastDate;
        const timeDiff = lastTime
          ? (new Date(msg.created_at) - new Date(lastTime)) / 1000 / 60
          : 999;
        const grouped = msg.sender_id === lastSender && !showDate && timeDiff < 5;

        if (showDate) lastDate = msgDate;
        lastSender = msg.sender_id;
        lastTime = msg.created_at;

        const isMe = msg.sender_id === currentUser?.id;

        return (
          <div key={msg.id}>
            {showDate && (
              <div className="flex items-center gap-3 my-4">
                <div className="flex-1 h-px bg-white/10" />
                <span className="text-xs text-gray-500 font-medium whitespace-nowrap">{msgDate}</span>
                <div className="flex-1 h-px bg-white/10" />
              </div>
            )}
            <div className={`group flex gap-2 ${grouped ? 'mt-0.5' : 'mt-3'} hover:bg-white/[0.02] rounded px-1 py-0.5`}>
              {/* Аватар или время */}
              <div className="w-8 flex-shrink-0 flex items-start pt-0.5">
                {!grouped ? (
                  <Avatar
                    user={{ username: msg.username, display_name: msg.display_name, avatar_url: msg.avatar_url }}
                    size={8}
                  />
                ) : (
                  <span className="text-[10px] text-gray-600 w-full text-right opacity-0 group-hover:opacity-100 transition-opacity pt-1 leading-none">
                    {formatTime(msg.created_at)}
                  </span>
                )}
              </div>

              <div className="flex-1 min-w-0">
                {!grouped && (
                  <div className="flex items-baseline gap-2 mb-0.5 flex-wrap">
                    <span className="text-sm font-semibold text-white">{msg.display_name || msg.username}</span>
                    <span className="text-[11px] text-gray-500">{formatTime(msg.created_at)}</span>
                  </div>
                )}

                <p className="text-sm text-gray-300 leading-relaxed break-words whitespace-pre-wrap">{msg.content}</p>

                {/* Бейдж задачи */}
                {msg.has_task && msg.task_id && (
                  <div className="mt-1.5 inline-flex items-center gap-1.5 bg-accent/10 border border-accent/20 rounded px-2 py-1 text-xs max-w-full">
                    <CheckSquare size={12} className="text-accent flex-shrink-0" />
                    <span className="text-accent font-medium truncate">{msg.task_title}</span>
                    <span className={`${PRIORITY_COLORS[msg.task_priority]} ml-1 flex-shrink-0`}>
                      {STATUS_LABELS[msg.task_status]}
                    </span>
                  </div>
                )}

                {/* Кнопка создания задачи */}
                {!msg.has_task && !isMe && (
                  <button
                    onClick={() => onCreateTask(msg)}
                    className="opacity-0 group-hover:opacity-100 mt-1 flex items-center gap-1 text-[11px] text-gray-500 hover:text-accent transition-all active:scale-95"
                  >
                    <CheckSquare size={11} /> В задачу
                  </button>
                )}
              </div>
            </div>
          </div>
        );
      })}
      <div ref={bottomRef} />
    </div>
  );
}

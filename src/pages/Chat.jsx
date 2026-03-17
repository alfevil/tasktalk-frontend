import { useState, useEffect, useCallback } from 'react';
import { Hash, LayoutGrid, MessageSquare, Users, ChevronRight } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { getSocket } from '../services/socket';
import { messagesAPI, dmAPI, channelsAPI } from '../services/api';
import Sidebar from '../components/Sidebar';
import MessageList from '../components/MessageList';
import MessageInput from '../components/MessageInput';
import TaskBoard from '../components/TaskBoard';
import Avatar from '../components/Avatar';

const VIEWS = { chat: 'chat', tasks: 'tasks' };

export default function Chat() {
  const { user } = useAuth();
  const [activeChannel, setActiveChannel] = useState(null);
  const [activeDM, setActiveDM] = useState(null);
  const [messages, setMessages] = useState([]);
  const [dmMessages, setDmMessages] = useState([]);
  const [members, setMembers] = useState([]);
  const [view, setView] = useState(VIEWS.chat);
  const [typing, setTyping] = useState([]);
  const [prefillTask, setPrefillTask] = useState(null);
  const [showMembers, setShowMembers] = useState(false);

  // Load first channel on mount
  useEffect(() => {
    channelsAPI.mine().then(r => {
      if (r.data?.length > 0 && !activeChannel) setActiveChannel(r.data[0]);
    }).catch(() => {});
  }, []);

  // Socket listeners
  useEffect(() => {
    const socket = getSocket();
    if (!socket) return;

    const onNewMessage = (msg) => {
      if (msg.channel_id === activeChannel?.id) {
        setMessages(p => [...p, msg]);
      }
    };
    const onNewDM = (dm) => {
      const otherId = dm.sender_id === user?.id ? dm.receiver_id : dm.sender_id;
      if (activeDM?.id === otherId || activeDM?.id === dm.sender_id) {
        setDmMessages(p => [...p, dm]);
      }
    };
    const onTyping = ({ userId: uid, username, channelId, typing: isTyping }) => {
      if (channelId !== activeChannel?.id || uid === user?.id) return;
      setTyping(p => isTyping ? [...p.filter(t => t !== username), username] : p.filter(t => t !== username));
    };
    const onTaskUpdated = () => {
      // TaskBoard handles its own state via optimistic updates
    };

    socket.on('message:new', onNewMessage);
    socket.on('dm:new', onNewDM);
    socket.on('typing:update', onTyping);
    socket.on('task:updated', onTaskUpdated);

    return () => {
      socket.off('message:new', onNewMessage);
      socket.off('dm:new', onNewDM);
      socket.off('typing:update', onTyping);
      socket.off('task:updated', onTaskUpdated);
    };
  }, [activeChannel?.id, activeDM?.id, user?.id]);

  // Load messages when channel changes
  useEffect(() => {
    if (!activeChannel) return;
    setMessages([]);
    setTyping([]);
    messagesAPI.get(activeChannel.id).then(r => setMessages(r.data || [])).catch(() => {});
    channelsAPI.members(activeChannel.id).then(r => setMembers(r.data || [])).catch(() => {});
    const socket = getSocket();
    socket?.emit('channel:join', { channelId: activeChannel.id });
  }, [activeChannel?.id]);

  // Load DMs
  useEffect(() => {
    if (!activeDM) return;
    setDmMessages([]);
    dmAPI.get(activeDM.id).then(r => setDmMessages(r.data || [])).catch(() => {});
  }, [activeDM?.id]);

  const selectChannel = (ch) => {
    setActiveChannel(ch);
    setActiveDM(null);
    setView(VIEWS.chat);
    setPrefillTask(null);
  };

  const selectDM = (u) => {
    setActiveDM(u);
    setActiveChannel(null);
  };

  const sendMessage = useCallback((content) => {
    const socket = getSocket();
    if (!socket || !activeChannel) return;
    socket.emit('message:send', { channelId: activeChannel.id, content });
  }, [activeChannel?.id]);

  const sendDM = useCallback((content) => {
    const socket = getSocket();
    if (!socket || !activeDM) return;
    socket.emit('dm:send', { receiverId: activeDM.id, content });
  }, [activeDM?.id]);

  const handleTyping = useCallback((isTyping) => {
    const socket = getSocket();
    if (!activeChannel) return;
    socket?.emit(isTyping ? 'typing:start' : 'typing:stop', { channelId: activeChannel.id });
  }, [activeChannel?.id]);

  const handleCreateTask = (msg) => {
    setPrefillTask(msg);
    setView(VIEWS.tasks);
  };

  const activeId = activeDM ? `dm-${activeDM.id}` : activeChannel?.id;

  return (
    <div className="flex h-screen w-full overflow-hidden">
      <Sidebar onSelectChannel={selectChannel} onSelectDM={selectDM} activeId={activeId} />

      {/* Main area */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top bar */}
        <div className="h-12 border-b border-white/5 flex items-center px-4 gap-3 flex-shrink-0 bg-main">
          {activeDM ? (
            <>
              <Avatar user={activeDM} size={7} />
              <span className="font-semibold text-white text-sm">{activeDM.display_name || activeDM.username}</span>
              <span className={`text-xs ${activeDM.status === 'online' ? 'text-online' : 'text-gray-500'}`}>
                {activeDM.status === 'online' ? '● онлайн' : '○ оффлайн'}
              </span>
            </>
          ) : activeChannel ? (
            <>
              <Hash size={18} className="text-gray-500" />
              <span className="font-semibold text-white text-sm">{activeChannel.name}</span>
              {activeChannel.description && (
                <span className="text-xs text-gray-500 border-l border-white/10 pl-3 hidden md:block">{activeChannel.description}</span>
              )}
              <div className="ml-auto flex items-center gap-1">
                <button onClick={() => setView(VIEWS.chat)}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded text-xs font-medium transition-colors ${view === VIEWS.chat ? 'bg-white/10 text-white' : 'text-gray-400 hover:text-white hover:bg-white/5'}`}>
                  <MessageSquare size={14} /> Чат
                </button>
                <button onClick={() => setView(VIEWS.tasks)}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded text-xs font-medium transition-colors ${view === VIEWS.tasks ? 'bg-white/10 text-white' : 'text-gray-400 hover:text-white hover:bg-white/5'}`}>
                  <LayoutGrid size={14} /> Задачи
                  {activeChannel.open_tasks > 0 && (
                    <span className="bg-accent text-white text-[10px] px-1.5 py-0.5 rounded-full">{activeChannel.open_tasks}</span>
                  )}
                </button>
                <button onClick={() => setShowMembers(p => !p)}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded text-xs font-medium transition-colors ${showMembers ? 'bg-white/10 text-white' : 'text-gray-400 hover:text-white hover:bg-white/5'}`}>
                  <Users size={14} /> {members.length}
                </button>
              </div>
            </>
          ) : (
            <span className="text-gray-500 text-sm">Выбери канал или чат</span>
          )}
        </div>

        {/* Content */}
        <div className="flex-1 flex min-h-0">
          <div className="flex-1 flex flex-col min-w-0">
            {/* DM view */}
            {activeDM && (
              <>
                <MessageList messages={dmMessages} currentUser={user} onCreateTask={() => {}} />
                <MessageInput onSend={sendDM} placeholder={`Написать ${activeDM.display_name || activeDM.username}...`} />
              </>
            )}

            {/* Channel view */}
            {activeChannel && view === VIEWS.chat && (
              <>
                <MessageList messages={messages} currentUser={user} onCreateTask={handleCreateTask} />
                {typing.length > 0 && (
                  <div className="px-5 pb-1 text-xs text-gray-500 italic">
                    {typing.join(', ')} {typing.length === 1 ? 'печатает' : 'печатают'}...
                  </div>
                )}
                <MessageInput onSend={sendMessage} placeholder={`Написать в #${activeChannel.name}`} onTyping={handleTyping} />
              </>
            )}

            {activeChannel && view === VIEWS.tasks && (
              <TaskBoard
                channel={activeChannel}
                prefillTask={prefillTask}
                onTaskCreated={() => setPrefillTask(null)}
              />
            )}

            {!activeChannel && !activeDM && (
              <div className="flex-1 flex flex-col items-center justify-center text-center p-8">
                <div className="w-16 h-16 bg-accent/10 rounded-2xl flex items-center justify-center mb-4">
                  <MessageSquare size={32} className="text-accent" />
                </div>
                <h2 className="text-xl font-bold text-white mb-2">Добро пожаловать в TaskTalk</h2>
                <p className="text-gray-400 text-sm max-w-xs">Выбери канал в левой панели чтобы начать общаться и управлять задачами</p>
              </div>
            )}
          </div>

          {/* Members panel */}
          {showMembers && activeChannel && (
            <div className="w-52 bg-sidebar border-l border-white/5 flex-shrink-0 overflow-y-auto">
              <div className="p-3 border-b border-white/5">
                <h4 className="text-xs font-semibold text-gray-400 uppercase tracking-wide">Участники — {members.length}</h4>
              </div>
              <div className="p-2 space-y-0.5">
                {members.map(m => (
                  <div key={m.id} className="flex items-center gap-2 px-2 py-1.5 rounded hover:bg-white/5">
                    <div className="relative flex-shrink-0">
                      <Avatar user={m} size={7} />
                      <span className={`absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 rounded-full border-2 border-sidebar ${m.status === 'online' ? 'bg-online' : 'bg-offline'}`} />
                    </div>
                    <div className="min-w-0">
                      <p className="text-xs font-medium text-gray-200 truncate">{m.display_name || m.username}</p>
                      <p className="text-[10px] text-gray-500 truncate">{m.role === 'admin' ? '👑 Админ' : 'Участник'}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

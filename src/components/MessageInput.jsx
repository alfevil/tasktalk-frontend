import { useState, useRef, useEffect } from 'react';
import { Send } from 'lucide-react';

export default function MessageInput({ onSend, placeholder = 'Написать сообщение...', onTyping }) {
  const [text, setText] = useState('');
  const typingTimeout = useRef(null);

  const handleKey = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      send();
    }
  };

  const handleChange = (e) => {
    setText(e.target.value);
    if (onTyping) {
      onTyping(true);
      clearTimeout(typingTimeout.current);
      typingTimeout.current = setTimeout(() => onTyping(false), 2000);
    }
  };

  const send = () => {
    if (!text.trim()) return;
    onSend(text.trim());
    setText('');
    if (onTyping) { onTyping(false); clearTimeout(typingTimeout.current); }
  };

  return (
    <div className="px-4 pb-4">
      <div className="flex items-end gap-2 bg-input rounded-lg px-3 py-2">
        <textarea
          className="flex-1 bg-transparent text-sm text-gray-200 placeholder-gray-500 outline-none resize-none max-h-32 leading-relaxed"
          rows={1}
          placeholder={placeholder}
          value={text}
          onChange={handleChange}
          onKeyDown={handleKey}
          style={{ overflowY: text.split('\n').length > 4 ? 'auto' : 'hidden' }}
          onInput={e => {
            e.target.style.height = 'auto';
            e.target.style.height = Math.min(e.target.scrollHeight, 128) + 'px';
          }}
        />
        <button onClick={send} disabled={!text.trim()}
          className="text-gray-500 hover:text-accent disabled:opacity-30 transition-colors p-1 flex-shrink-0">
          <Send size={18} />
        </button>
      </div>
    </div>
  );
}

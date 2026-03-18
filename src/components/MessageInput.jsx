import { useState, useRef } from 'react';
import { Send } from 'lucide-react';

export default function MessageInput({ onSend, placeholder = 'Написать сообщение...', onTyping }) {
  const [text, setText] = useState('');
  const typingTimeout = useRef(null);
  const textareaRef = useRef(null);

  const handleKey = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      send();
    }
  };

  const handleChange = (e) => {
    setText(e.target.value);
    // авто-высота
    const ta = e.target;
    ta.style.height = 'auto';
    ta.style.height = Math.min(ta.scrollHeight, 120) + 'px';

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
    if (textareaRef.current) textareaRef.current.style.height = 'auto';
    if (onTyping) { onTyping(false); clearTimeout(typingTimeout.current); }
  };

  return (
    <div className="px-3 pb-3 pt-1 flex-shrink-0">
      <div className="flex items-end gap-2 bg-input rounded-xl px-3 py-2">
        <textarea
          ref={textareaRef}
          className="flex-1 bg-transparent text-sm text-gray-200 placeholder-gray-500 outline-none resize-none leading-relaxed"
          style={{ minHeight: '20px', maxHeight: '120px' }}
          rows={1}
          placeholder={placeholder}
          value={text}
          onChange={handleChange}
          onKeyDown={handleKey}
        />
        <button
          onClick={send}
          disabled={!text.trim()}
          className="text-gray-500 hover:text-accent disabled:opacity-30 transition-colors p-1 flex-shrink-0 active:scale-90"
        >
          <Send size={18} />
        </button>
      </div>
    </div>
  );
}

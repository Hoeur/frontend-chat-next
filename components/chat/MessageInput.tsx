'use client';

import { useState, useRef, useCallback, useEffect } from 'react';
import { getSocket } from '@/lib/socket';
import { Send } from 'lucide-react';

interface Props {
  roomId?: string;
  receiverId?: string;
  placeholder?: string;
}

export function MessageInput({ roomId, receiverId, placeholder }: Props) {
  const [content, setContent] = useState('');
  const typingTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const isTypingRef = useRef(false);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  // Auto-resize textarea
  useEffect(() => {
    const el = inputRef.current;
    if (!el) return;
    el.style.height = 'auto';
    el.style.height = Math.min(el.scrollHeight, 140) + 'px';
  }, [content]);

  const stopTyping = useCallback(() => {
    if (isTypingRef.current && roomId) {
      getSocket().emit('typing_stop', { roomId });
      isTypingRef.current = false;
    }
  }, [roomId]);

  const handleChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setContent(e.target.value);
    if (roomId) {
      if (!isTypingRef.current) {
        getSocket().emit('typing_start', { roomId });
        isTypingRef.current = true;
      }
      if (typingTimerRef.current) clearTimeout(typingTimerRef.current);
      typingTimerRef.current = setTimeout(stopTyping, 2000);
    }
  };

  const handleSend = () => {
    const trimmed = content.trim();
    if (!trimmed) return;
    const socket = getSocket();
    if (roomId) socket.emit('send_message', { roomId, content: trimmed });
    else if (receiverId) socket.emit('send_dm', { receiverId, content: trimmed });
    setContent('');
    stopTyping();
    if (typingTimerRef.current) clearTimeout(typingTimerRef.current);
    inputRef.current?.focus();
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const canSend = content.trim().length > 0;

  return (
    <div className="px-3 sm:px-4 pb-3 sm:pb-4 pt-2 flex-shrink-0">
      <div className="flex items-end gap-2 bg-zinc-800/60 backdrop-blur border border-white/[0.07] rounded-2xl px-3 sm:px-4 py-2.5 sm:py-3 focus-within:border-indigo-500/40 focus-within:bg-zinc-800/80 transition-all">
        <textarea
          ref={inputRef}
          value={content}
          onChange={handleChange}
          onKeyDown={handleKeyDown}
          placeholder={placeholder || 'Message...'}
          rows={1}
          className="flex-1 bg-transparent text-sm text-zinc-100 placeholder:text-zinc-500 outline-none resize-none leading-relaxed max-h-32 overflow-y-auto py-0.5"
        />
        <button
          onClick={handleSend}
          disabled={!canSend}
          className={`flex-shrink-0 w-9 h-9 sm:w-8 sm:h-8 rounded-xl flex items-center justify-center transition-all active:scale-90 ${
            canSend
              ? 'bg-indigo-600 hover:bg-indigo-500 text-white shadow-lg shadow-indigo-500/20'
              : 'bg-zinc-700/50 text-zinc-600 cursor-not-allowed'
          }`}
        >
          <Send size={15} />
        </button>
      </div>
    </div>
  );
}

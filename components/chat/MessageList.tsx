'use client';

import { useEffect, useRef } from 'react';
import { Message } from '@/types/api.types';
import { MessageItem } from './MessageItem';
import { format } from 'date-fns';

interface Props {
  messages: Message[];
  currentUserId?: string;
  hasMore: boolean;
  loadMore: () => void;
  isLoadingMore: boolean;
}

function DateDivider({ date }: { date: string }) {
  const d = new Date(date);
  const label = format(d, 'MMMM d, yyyy');
  return (
    <div className="flex items-center gap-3 px-4 py-2 my-2">
      <div className="flex-1 h-px bg-white/[0.06]" />
      <span className="text-[11px] text-zinc-500 font-medium px-2">{label}</span>
      <div className="flex-1 h-px bg-white/[0.06]" />
    </div>
  );
}

export function MessageList({ messages, currentUserId, hasMore, loadMore, isLoadingMore }: Props) {
  const bottomRef = useRef<HTMLDivElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const prevLengthRef = useRef(0);
  const isFirstLoad = useRef(true);

  useEffect(() => {
    if (isFirstLoad.current && messages.length > 0) {
      bottomRef.current?.scrollIntoView();
      isFirstLoad.current = false;
      prevLengthRef.current = messages.length;
      return;
    }
    // Only auto-scroll if new messages were added at the bottom
    if (messages.length > prevLengthRef.current) {
      const container = containerRef.current;
      if (container) {
        const isNearBottom = container.scrollHeight - container.scrollTop - container.clientHeight < 120;
        if (isNearBottom) {
          bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
        }
      }
    }
    prevLengthRef.current = messages.length;
  }, [messages.length]);

  const topRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => { if (entry.isIntersecting && hasMore && !isLoadingMore) loadMore(); },
      { threshold: 0.1 },
    );
    if (topRef.current) observer.observe(topRef.current);
    return () => observer.disconnect();
  }, [hasMore, isLoadingMore, loadMore]);

  // Group messages by day and track consecutive same-author
  const rendered: React.ReactNode[] = [];
  let lastDate = '';
  let lastAuthorId = '';

  for (let i = 0; i < messages.length; i++) {
    const msg = messages[i];
    const msgDate = format(new Date(msg.createdAt), 'yyyy-MM-dd');

    if (msgDate !== lastDate) {
      rendered.push(<DateDivider key={`date-${msgDate}`} date={msg.createdAt} />);
      lastDate = msgDate;
      lastAuthorId = '';
    }

    const showAvatar = msg.authorId !== lastAuthorId;
    rendered.push(
      <MessageItem
        key={msg.id}
        message={msg}
        isOwn={msg.authorId === currentUserId}
        showAvatar={showAvatar}
      />,
    );
    lastAuthorId = msg.authorId;
  }

  return (
    <div ref={containerRef} className="flex-1 overflow-y-auto py-2">
      <div ref={topRef} className="h-1" />
      {isLoadingMore && (
        <div className="flex justify-center py-3">
          <div className="flex gap-1">
            <span className="w-1.5 h-1.5 rounded-full bg-zinc-600 dot1" />
            <span className="w-1.5 h-1.5 rounded-full bg-zinc-600 dot2" />
            <span className="w-1.5 h-1.5 rounded-full bg-zinc-600 dot3" />
          </div>
        </div>
      )}
      {messages.length === 0 && !isLoadingMore && (
        <div className="flex flex-col items-center justify-center h-full text-center px-4 pt-12">
          <div className="w-12 h-12 rounded-2xl bg-zinc-800 flex items-center justify-center mb-3">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#52525b" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>
            </svg>
          </div>
          <p className="text-sm font-medium text-zinc-400">No messages yet</p>
          <p className="text-xs text-zinc-600 mt-1">Be the first to say something!</p>
        </div>
      )}
      {rendered}
      <div ref={bottomRef} className="h-2" />
    </div>
  );
}

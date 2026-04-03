'use client';

import { useChatStore } from '@/store/chat.store';
import { useAuthStore } from '@/store/auth.store';

const EMPTY: { userId: string; username: string }[] = [];

export function TypingIndicator({ roomId }: { roomId: string }) {
  const allTyping = useChatStore((s) => s.typingUsers);
  const currentUserId = useAuthStore((s) => s.user?.id);

  const typingUsers = allTyping[roomId] ?? EMPTY;
  const others = typingUsers.filter((u) => u.userId !== currentUserId);
  if (others.length === 0) return <div className="h-5 px-4" />;

  const names = others.length === 1
    ? others[0].username
    : others.length === 2
    ? `${others[0].username} and ${others[1].username}`
    : `${others[0].username} and ${others.length - 1} others`;

  return (
    <div className="flex items-center gap-2 px-5 pb-1 h-5">
      <div className="flex gap-0.5 items-center">
        <span className="w-1 h-1 rounded-full bg-indigo-400 dot1" />
        <span className="w-1 h-1 rounded-full bg-indigo-400 dot2" />
        <span className="w-1 h-1 rounded-full bg-indigo-400 dot3" />
      </div>
      <span className="text-[11px] text-zinc-500">
        <span className="text-zinc-400 font-medium">{names}</span> {others.length === 1 ? 'is' : 'are'} typing...
      </span>
    </div>
  );
}

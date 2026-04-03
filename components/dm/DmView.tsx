'use client';

import { useEffect } from 'react';
import { useInfiniteQuery } from '@tanstack/react-query';
import api from '@/lib/axios';
import { useChatStore } from '@/store/chat.store';
import { useAuthStore } from '@/store/auth.store';
import { MessageList } from '@/components/chat/MessageList';
import { MessageInput } from '@/components/chat/MessageInput';
import { DirectMessage } from '@/types/api.types';
import { getSocket } from '@/lib/socket';

interface PaginatedDMs {
  messages: DirectMessage[];
  nextCursor: string | null;
}

function Avatar({ name }: { name: string }) {
  const colors = ['from-violet-500 to-indigo-600', 'from-indigo-500 to-blue-600', 'from-pink-500 to-rose-600', 'from-emerald-500 to-teal-600', 'from-orange-500 to-amber-600'];
  const color = colors[name.charCodeAt(0) % colors.length];
  return (
    <div className={`w-9 h-9 rounded-full bg-gradient-to-br flex items-center justify-center text-sm font-bold ${color}`}>
      {name[0].toUpperCase()}
    </div>
  );
}

export function DmView({ userId }: { userId: string }) {
  const { setActiveDmUser } = useChatStore();
  const currentUser = useAuthStore((s) => s.user);
  const accessToken = useAuthStore((s) => s.accessToken);

  const { data, fetchNextPage, hasNextPage, isFetchingNextPage } =
    useInfiniteQuery<PaginatedDMs>({
      queryKey: ['dm', userId],
      queryFn: ({ pageParam }) =>
        api.get(`/dm/${userId}`, { params: { cursor: pageParam, limit: 50 } }).then((r) => r.data),
      initialPageParam: undefined,
      getNextPageParam: (firstPage) => firstPage.nextCursor ?? undefined,
    });

  useEffect(() => {
    setActiveDmUser(userId);
    return () => setActiveDmUser(null);
  }, [userId]);

  useEffect(() => {
    if (!accessToken || !currentUser) return;
    const socket = getSocket();
    const join = () => socket.emit('join_dm', { userId });
    if (socket.connected) join();
    else socket.once('connect', join);
    return () => { socket.off('connect', join); };
  }, [accessToken, currentUser?.id, userId]);

  const messages = data?.pages.flatMap((p) => p.messages) ?? [];

  const normalized = messages.map((dm) => ({
    id: dm.id,
    content: dm.content,
    authorId: dm.senderId,
    roomId: userId,
    edited: false,
    createdAt: dm.createdAt,
    updatedAt: dm.createdAt,
    author: dm.sender,
  }));

  const partner = messages.find((m) => m.senderId !== currentUser?.id);
  const partnerUser = partner?.sender ?? messages[0]?.receiver;
  const partnerName = partnerUser?.username ?? '...';

  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className="flex items-center gap-3 px-5 h-14 border-b border-white/[0.06] flex-shrink-0 bg-[#131315]">
        {partnerUser && <Avatar name={partnerName} />}
        <div>
          <h2 className="font-semibold text-sm leading-none">{partnerName}</h2>
          <p className="text-[11px] text-zinc-500 mt-0.5">Direct Message</p>
        </div>
      </div>

      <MessageList
        messages={normalized}
        currentUserId={currentUser?.id}
        hasMore={!!hasNextPage}
        loadMore={fetchNextPage}
        isLoadingMore={isFetchingNextPage}
      />

      <MessageInput receiverId={userId} placeholder={`Message ${partnerName}`} />
    </div>
  );
}

'use client';

import { useEffect } from 'react';
import { useInfiniteQuery, useQuery, useQueryClient } from '@tanstack/react-query';
import api from '@/lib/axios';
import { useChatStore } from '@/store/chat.store';
import { useAuthStore } from '@/store/auth.store';
import { MessageList } from '@/components/chat/MessageList';
import { MessageInput } from '@/components/chat/MessageInput';
import { TypingIndicator } from '@/components/chat/TypingIndicator';
import { PaginatedMessages, Room } from '@/types/api.types';
import { getSocket } from '@/lib/socket';
import { Hash, Users, UserPlus } from 'lucide-react';

export function RoomView({ roomId }: { roomId: string }) {
  const { setActiveRoom } = useChatStore();
  const user = useAuthStore((s) => s.user);
  const accessToken = useAuthStore((s) => s.accessToken);
  const queryClient = useQueryClient();

  const { data: room } = useQuery<Room>({
    queryKey: ['room', roomId],
    queryFn: () => api.get(`/rooms/${roomId}`).then((r) => r.data),
  });

  const isMember = room?.members
    ? (room as any).members.some((m: any) => m.userId === user?.id)
    : true;

  const { data, fetchNextPage, hasNextPage, isFetchingNextPage } =
    useInfiniteQuery<PaginatedMessages>({
      queryKey: ['messages', roomId],
      queryFn: ({ pageParam }) =>
        api.get('/messages', { params: { roomId, cursor: pageParam, limit: 50 } }).then((r) => r.data),
      initialPageParam: undefined,
      getNextPageParam: (firstPage) => firstPage.nextCursor ?? undefined,
      enabled: isMember,
    });

  useEffect(() => {
    setActiveRoom(roomId);
    return () => setActiveRoom(null);
  }, [roomId]);

  useEffect(() => {
    if (!accessToken || !user || !isMember) return;
    const socket = getSocket();
    const join = () => socket.emit('join_room', { roomId });
    if (socket.connected) join();
    else socket.once('connect', join);
    return () => {
      socket.off('connect', join);
      socket.emit('leave_room', { roomId });
    };
  }, [accessToken, user?.id, roomId, isMember]);

  const handleJoinRoom = async () => {
    await api.post(`/rooms/${roomId}/join`);
    queryClient.invalidateQueries({ queryKey: ['room', roomId] });
    queryClient.invalidateQueries({ queryKey: ['rooms'] });
    queryClient.invalidateQueries({ queryKey: ['messages', roomId] });
  };

  const messages = data?.pages.flatMap((p) => p.messages) ?? [];
  const memberCount = (room as any)?.members?.length ?? 0;

  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className="flex items-center justify-between px-5 h-14 border-b border-white/[0.06] flex-shrink-0 bg-[#131315]">
        <div className="flex items-center gap-2.5">
          <div className="w-7 h-7 rounded-lg bg-indigo-600/20 border border-indigo-500/20 flex items-center justify-center">
            <Hash size={14} className="text-indigo-400" />
          </div>
          <div>
            <h2 className="font-semibold text-sm leading-none">{room?.name ?? '...'}</h2>
            {room?.description && (
              <p className="text-[11px] text-zinc-500 mt-0.5 leading-none truncate max-w-xs">{room.description}</p>
            )}
          </div>
        </div>
        <div className="flex items-center gap-3">
          {memberCount > 0 && (
            <div className="flex items-center gap-1.5 text-zinc-500">
              <Users size={13} />
              <span className="text-xs">{memberCount}</span>
            </div>
          )}
          {room && !isMember && (
            <button
              onClick={handleJoinRoom}
              className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold bg-indigo-600 hover:bg-indigo-500 rounded-lg transition-colors shadow-lg shadow-indigo-500/20"
            >
              <UserPlus size={13} />
              Join Room
            </button>
          )}
        </div>
      </div>

      {!isMember ? (
        <div className="flex flex-1 flex-col items-center justify-center gap-4 text-center px-4">
          <div className="w-16 h-16 rounded-2xl bg-zinc-800 border border-zinc-700 flex items-center justify-center">
            <Hash size={28} className="text-zinc-500" />
          </div>
          <div>
            <p className="font-semibold text-zinc-300">#{room?.name}</p>
            <p className="text-sm text-zinc-500 mt-1">Join this room to read messages and chat</p>
          </div>
          <button
            onClick={handleJoinRoom}
            className="flex items-center gap-2 px-5 py-2.5 bg-indigo-600 hover:bg-indigo-500 rounded-xl text-sm font-semibold transition-colors shadow-lg shadow-indigo-500/20"
          >
            <UserPlus size={15} />
            Join Room
          </button>
        </div>
      ) : (
        <>
          <MessageList
            messages={messages}
            currentUserId={user?.id}
            hasMore={!!hasNextPage}
            loadMore={fetchNextPage}
            isLoadingMore={isFetchingNextPage}
          />
          <TypingIndicator roomId={roomId} />
          <MessageInput roomId={roomId} placeholder={`Message #${room?.name ?? '...'}`} />
        </>
      )}
    </div>
  );
}

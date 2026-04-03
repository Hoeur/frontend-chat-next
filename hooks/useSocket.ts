'use client';

import { useEffect } from 'react';
import { useAuthStore } from '@/store/auth.store';
import { useChatStore } from '@/store/chat.store';
import { connectSocket, getSocket } from '@/lib/socket';
import { useQueryClient } from '@tanstack/react-query';
import type { Message, DirectMessage } from '@/types/api.types';

export function useSocket() {
  const accessToken = useAuthStore((s) => s.accessToken);
  const user = useAuthStore((s) => s.user);
  const queryClient = useQueryClient();

  useEffect(() => {
    if (!accessToken || !user) return;

    const socket = connectSocket(accessToken);

    const onNewMessage = ({ message }: { message: Message }) => {
      // Update message cache for the room the user is currently viewing
      queryClient.setQueryData<{
        pages: { messages: Message[]; nextCursor: string | null }[];
        pageParams: unknown[];
      }>(['messages', message.roomId], (old) => {
        if (!old) return old;
        const allMessages = old.pages.flatMap((p) => p.messages);
        if (allMessages.some((m) => m.id === message.id)) return old;
        const pages = old.pages.map((page, i) =>
          i === old.pages.length - 1
            ? { ...page, messages: [...page.messages, message] }
            : page,
        );
        return { ...old, pages };
      });
    };

    const onRoomActivity = ({ message }: { message: Message }) => {
      // Fired for ALL connected clients — used for sidebar unread badge
      const currentUser = useAuthStore.getState().user;
      const { incrementUnread } = useChatStore.getState();
      if (currentUser && message.authorId !== currentUser.id) {
        incrementUnread(message.roomId);
      }
    };

    const onNewDm = ({ dm }: { dm: DirectMessage }) => {
      const currentUser = useAuthStore.getState().user;
      if (!currentUser) return;
      const partnerId = dm.senderId === currentUser.id ? dm.receiverId : dm.senderId;
      queryClient.invalidateQueries({ queryKey: ['dm', partnerId] });
      queryClient.invalidateQueries({ queryKey: ['dm-conversations'] });
    };

    const onTyping = ({
      userId, username, roomId, isTyping,
    }: { userId: string; username: string; roomId: string; isTyping: boolean }) => {
      const currentUser = useAuthStore.getState().user;
      const { setTyping } = useChatStore.getState();
      if (currentUser && userId !== currentUser.id) setTyping(roomId, { userId, username }, isTyping);
    };

    const onUserOffline = ({ userId }: { userId: string }) => {
      useChatStore.getState().removeOnlineUser(userId);
    };

    socket.on('new_message', onNewMessage);
    socket.on('room_activity', onRoomActivity);
    socket.on('new_dm', onNewDm);
    socket.on('typing', onTyping);
    socket.on('user_offline', onUserOffline);

    return () => {
      socket.off('new_message', onNewMessage);
      socket.off('room_activity', onRoomActivity);
      socket.off('new_dm', onNewDm);
      socket.off('typing', onTyping);
      socket.off('user_offline', onUserOffline);
    };
  }, [accessToken, user?.id]);

  return getSocket();
}

'use client';

import { create } from 'zustand';

interface TypingUser {
  userId: string;
  username: string;
}

interface ChatState {
  activeRoomId: string | null;
  activeDmUserId: string | null;
  typingUsers: Record<string, TypingUser[]>;
  onlineUserIds: Set<string>;
  unreadCounts: Record<string, number>; // roomId -> unseen count

  setActiveRoom: (roomId: string | null) => void;
  setActiveDmUser: (userId: string | null) => void;
  setTyping: (roomId: string, user: TypingUser, isTyping: boolean) => void;
  addOnlineUser: (userId: string) => void;
  removeOnlineUser: (userId: string) => void;
  incrementUnread: (roomId: string) => void;
  clearUnread: (roomId: string) => void;
}

export const useChatStore = create<ChatState>((set, get) => ({
  activeRoomId: null,
  activeDmUserId: null,
  typingUsers: {},
  onlineUserIds: new Set(),
  unreadCounts: {},

  setActiveRoom: (roomId) => {
    set({ activeRoomId: roomId, activeDmUserId: null });
    if (roomId) {
      set((s) => ({ unreadCounts: { ...s.unreadCounts, [roomId]: 0 } }));
    }
  },

  setActiveDmUser: (userId) => set({ activeDmUserId: userId, activeRoomId: null }),

  setTyping: (roomId, user, isTyping) =>
    set((state) => {
      const current = state.typingUsers[roomId] || [];
      const updated = isTyping
        ? current.some((u) => u.userId === user.userId)
          ? current
          : [...current, user]
        : current.filter((u) => u.userId !== user.userId);
      return { typingUsers: { ...state.typingUsers, [roomId]: updated } };
    }),

  addOnlineUser: (userId) =>
    set((state) => ({ onlineUserIds: new Set([...state.onlineUserIds, userId]) })),

  removeOnlineUser: (userId) =>
    set((state) => {
      const next = new Set(state.onlineUserIds);
      next.delete(userId);
      return { onlineUserIds: next };
    }),

  incrementUnread: (roomId) =>
    set((state) => {
      // Don't count if user is currently viewing this room
      if (state.activeRoomId === roomId) return state;
      return {
        unreadCounts: {
          ...state.unreadCounts,
          [roomId]: (state.unreadCounts[roomId] ?? 0) + 1,
        },
      };
    }),

  clearUnread: (roomId) =>
    set((state) => ({ unreadCounts: { ...state.unreadCounts, [roomId]: 0 } })),
}));

import { Message, DirectMessage } from './api.types';

export interface ServerToClientEvents {
  new_message: (data: { message: Message }) => void;
  room_activity: (data: { message: Message }) => void;
  new_dm: (data: { dm: DirectMessage }) => void;
  user_joined: (data: { userId: string; username: string; roomId: string }) => void;
  user_left: (data: { userId: string; username: string; roomId: string }) => void;
  user_offline: (data: { userId: string }) => void;
  typing: (data: { userId: string; username: string; roomId: string; isTyping: boolean }) => void;
  error: (data: { message: string }) => void;
}

export interface ClientToServerEvents {
  join_room: (data: { roomId: string }) => void;
  leave_room: (data: { roomId: string }) => void;
  join_dm: (data: { userId: string }) => void;
  send_message: (data: { roomId: string; content: string }) => void;
  send_dm: (data: { receiverId: string; content: string }) => void;
  typing_start: (data: { roomId: string }) => void;
  typing_stop: (data: { roomId: string }) => void;
}

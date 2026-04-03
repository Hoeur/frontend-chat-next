export interface User {
  id: string;
  email: string;
  username: string;
  avatarUrl?: string;
  createdAt: string;
  updatedAt: string;
}

export interface Room {
  id: string;
  name: string;
  description?: string;
  isPrivate: boolean;
  ownerId: string;
  owner: Pick<User, 'id' | 'username' | 'avatarUrl'>;
  createdAt: string;
  updatedAt: string;
  members?: RoomMember[];
  _count?: { members: number };
}

export interface RoomMember {
  userId: string;
  roomId: string;
  role: 'OWNER' | 'ADMIN' | 'MEMBER';
  joinedAt: string;
  user: Pick<User, 'id' | 'username' | 'avatarUrl'>;
}

export interface Message {
  id: string;
  content: string;
  authorId: string;
  roomId: string;
  edited: boolean;
  createdAt: string;
  updatedAt: string;
  author: Pick<User, 'id' | 'username' | 'avatarUrl'>;
}

export interface DirectMessage {
  id: string;
  content: string;
  senderId: string;
  receiverId: string;
  read: boolean;
  createdAt: string;
  sender: Pick<User, 'id' | 'username' | 'avatarUrl'>;
  receiver: Pick<User, 'id' | 'username' | 'avatarUrl'>;
}

export interface PaginatedMessages {
  messages: Message[];
  nextCursor: string | null;
}

export interface AuthResponse {
  user: Pick<User, 'id' | 'email' | 'username'>;
  accessToken: string;
}

'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useQuery } from '@tanstack/react-query';
import { useAuth } from '@/hooks/useAuth';
import { useChatStore } from '@/store/chat.store';
import { Room, DirectMessage } from '@/types/api.types';
import api from '@/lib/axios';
import { Hash, MessageSquare, LogOut, Plus } from 'lucide-react';
import { useState } from 'react';
import { CreateRoomModal } from '@/components/rooms/CreateRoomModal';
import { clsx } from 'clsx';

function Avatar({ name, size = 'sm' }: { name: string; size?: 'sm' | 'md' }) {
  const colors = [
    'from-violet-500 to-indigo-600',
    'from-indigo-500 to-blue-600',
    'from-pink-500 to-rose-600',
    'from-emerald-500 to-teal-600',
    'from-orange-500 to-amber-600',
  ];
  const color = colors[name.charCodeAt(0) % colors.length];
  const sz = size === 'md' ? 'w-9 h-9 text-sm' : 'w-7 h-7 text-xs';
  return (
    <div className={clsx('rounded-full bg-gradient-to-br flex items-center justify-center font-bold flex-shrink-0', color, sz)}>
      {name[0].toUpperCase()}
    </div>
  );
}

function UnreadBadge({ count }: { count: number }) {
  if (count === 0) return null;
  return (
    <span className="ml-auto flex-shrink-0 min-w-[18px] h-[18px] px-1 rounded-full bg-indigo-500 text-white text-[10px] font-bold flex items-center justify-center leading-none shadow-sm shadow-indigo-500/40">
      {count > 99 ? '99+' : count}
    </span>
  );
}

function RoomNavItem({ href, label, active, unread, onClick }: { href: string; label: string; active: boolean; unread: number; onClick?: () => void }) {
  return (
    <Link
      href={href}
      onClick={onClick}
      className={clsx(
        'group flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-sm transition-all duration-100 active:scale-[0.98]',
        active
          ? 'bg-indigo-600/20 text-indigo-300 border border-indigo-500/20 font-medium'
          : unread > 0
          ? 'text-zinc-100 font-semibold hover:bg-white/5'
          : 'text-zinc-400 font-medium hover:text-zinc-100 hover:bg-white/5',
      )}
    >
      <span className={clsx('flex-shrink-0 transition-colors', active ? 'text-indigo-400' : unread > 0 ? 'text-zinc-300' : 'text-zinc-500 group-hover:text-zinc-300')}>
        <Hash size={15} />
      </span>
      <span className="truncate flex-1">{label}</span>
      <UnreadBadge count={unread} />
    </Link>
  );
}

function DmNavItem({ href, label, active, unread, onClick }: { href: string; label: string; active: boolean; unread: number; onClick?: () => void }) {
  return (
    <Link
      href={href}
      onClick={onClick}
      className={clsx(
        'group flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-sm transition-all duration-100 active:scale-[0.98]',
        active
          ? 'bg-indigo-600/20 text-indigo-300 border border-indigo-500/20 font-medium'
          : unread > 0
          ? 'text-zinc-100 font-semibold hover:bg-white/5'
          : 'text-zinc-400 font-medium hover:text-zinc-100 hover:bg-white/5',
      )}
    >
      <span className={clsx('flex-shrink-0 transition-colors', active ? 'text-indigo-400' : unread > 0 ? 'text-zinc-300' : 'text-zinc-500 group-hover:text-zinc-300')}>
        <MessageSquare size={15} />
      </span>
      <span className="truncate flex-1">{label}</span>
      <UnreadBadge count={unread} />
    </Link>
  );
}

export function Sidebar({ onNavigate }: { onNavigate?: () => void }) {
  const pathname = usePathname();
  const { user, logout } = useAuth();
  const [showCreateRoom, setShowCreateRoom] = useState(false);
  const unreadCounts = useChatStore((s) => s.unreadCounts);

  const { data: rooms } = useQuery<Room[]>({
    queryKey: ['rooms'],
    queryFn: () => api.get('/rooms').then((r) => r.data),
  });

  const { data: dmConversations } = useQuery<DirectMessage[]>({
    queryKey: ['dm-conversations'],
    queryFn: () => api.get('/dm').then((r) => r.data),
  });

  const totalUnread = Object.values(unreadCounts).reduce((sum, n) => sum + n, 0);

  return (
    <>
      <aside className="flex w-full md:w-64 flex-col h-full bg-[#111113] border-r border-white/[0.06] select-none overflow-hidden">

        {/* Brand header */}
        <div className="flex items-center gap-3 px-4 h-14 border-b border-white/[0.06] flex-shrink-0">
          <div className="relative">
            <div className="w-8 h-8 rounded-lg bg-indigo-600 flex items-center justify-center shadow-lg shadow-indigo-500/30">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>
              </svg>
            </div>
            {totalUnread > 0 && (
              <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-red-500 text-white text-[9px] font-bold flex items-center justify-center">
                {totalUnread > 9 ? '9+' : totalUnread}
              </span>
            )}
          </div>
          <span className="font-bold text-sm tracking-wide">ChatApp</span>
        </div>

        {/* Scrollable nav */}
        <div className="flex-1 overflow-y-auto py-3 px-2 space-y-5">

          {/* Rooms */}
          <section>
            <div className="flex items-center justify-between px-2 mb-2">
              <span className="text-[10px] font-bold uppercase tracking-widest text-zinc-500">Rooms</span>
              <button
                onClick={() => setShowCreateRoom(true)}
                className="w-6 h-6 rounded-lg flex items-center justify-center text-zinc-500 hover:text-zinc-300 hover:bg-white/5 transition-all active:scale-90"
                title="Create room"
              >
                <Plus size={14} />
              </button>
            </div>
            <div className="space-y-0.5">
              {rooms?.map((room) => (
                <RoomNavItem
                  key={room.id}
                  href={`/chat/rooms/${room.id}`}
                  label={room.name}
                  active={pathname === `/chat/rooms/${room.id}`}
                  unread={unreadCounts[room.id] ?? 0}
                  onClick={onNavigate}
                />
              ))}
              {!rooms?.length && (
                <p className="text-xs text-zinc-600 px-3 py-2">No rooms yet — create one!</p>
              )}
            </div>
          </section>

          {/* DMs */}
          {dmConversations && dmConversations.length > 0 && (
            <section>
              <div className="px-2 mb-2">
                <span className="text-[10px] font-bold uppercase tracking-widest text-zinc-500">Direct Messages</span>
              </div>
              <div className="space-y-0.5">
                {dmConversations.map((dm) => {
                  const partner = dm.senderId === user?.id ? dm.receiver : dm.sender;
                  return (
                    <DmNavItem
                      key={partner.id}
                      href={`/chat/dm/${partner.id}`}
                      label={partner.username}
                      active={pathname === `/chat/dm/${partner.id}`}
                      unread={0}
                      onClick={onNavigate}
                    />
                  );
                })}
              </div>
            </section>
          )}
        </div>

        {/* User footer */}
        <div className="flex items-center gap-2 px-3 py-3 border-t border-white/[0.06] bg-[#0d0d0f] flex-shrink-0">
          {user && <Avatar name={user.username} size="md" />}
          <div className="flex-1 min-w-0">
            <p className="text-sm font-semibold truncate">{user?.username}</p>
            <p className="text-[11px] text-zinc-500 truncate">{user?.email}</p>
          </div>
          <button
            onClick={logout}
            className="p-2 rounded-xl text-zinc-500 hover:text-red-400 hover:bg-red-500/10 transition-all active:scale-90"
            title="Sign out"
          >
            <LogOut size={15} />
          </button>
        </div>
      </aside>

      {showCreateRoom && <CreateRoomModal onClose={() => setShowCreateRoom(false)} />}
    </>
  );
}

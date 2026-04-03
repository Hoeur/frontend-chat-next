import { Message } from '@/types/api.types';
import { format, isToday, isYesterday } from 'date-fns';
import { clsx } from 'clsx';

interface Props {
  message: Message;
  isOwn: boolean;
  showAvatar: boolean; // false when same author as previous message
}

function Avatar({ name }: { name: string }) {
  const colors = [
    'from-violet-500 to-indigo-600',
    'from-indigo-500 to-blue-600',
    'from-pink-500 to-rose-600',
    'from-emerald-500 to-teal-600',
    'from-orange-500 to-amber-600',
  ];
  const color = colors[name.charCodeAt(0) % colors.length];
  return (
    <div className={clsx('w-8 h-8 rounded-full bg-gradient-to-br flex items-center justify-center text-xs font-bold flex-shrink-0', color)}>
      {name[0].toUpperCase()}
    </div>
  );
}

function formatTime(date: string) {
  const d = new Date(date);
  if (isToday(d)) return format(d, 'HH:mm');
  if (isYesterday(d)) return `Yesterday ${format(d, 'HH:mm')}`;
  return format(d, 'MMM d, HH:mm');
}

export function MessageItem({ message, isOwn, showAvatar }: Props) {
  if (isOwn) {
    return (
      <div className={clsx('flex justify-end px-3 sm:px-4 msg-enter', showAvatar ? 'mt-3' : 'mt-0.5')}>
        <div className="max-w-[85%] sm:max-w-[72%] flex flex-col items-end">
          {showAvatar && (
            <span className="text-[11px] text-zinc-500 mb-1 mr-1">{formatTime(message.createdAt)}</span>
          )}
          <div className="relative group">
            <div className="bg-indigo-600 text-white px-3.5 py-2.5 rounded-2xl rounded-br-sm text-sm leading-relaxed shadow-lg shadow-indigo-500/10 break-words">
              {message.content}
              {message.edited && <span className="text-indigo-300 text-[10px] ml-2">(edited)</span>}
            </div>
            {!showAvatar && (
              <span className="absolute right-0 -top-4 text-[10px] text-zinc-600 opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap">
                {formatTime(message.createdAt)}
              </span>
            )}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={clsx('flex gap-2.5 px-3 sm:px-4 msg-enter', showAvatar ? 'mt-3' : 'mt-0.5')}>
      <div className="w-8 flex-shrink-0 flex items-end">
        {showAvatar ? <Avatar name={message.author.username} /> : <div className="w-8" />}
      </div>
      <div className="max-w-[85%] sm:max-w-[72%] flex flex-col">
        {showAvatar && (
          <div className="flex items-baseline gap-2 mb-1">
            <span className="text-sm font-semibold text-zinc-200">{message.author.username}</span>
            <span className="text-[11px] text-zinc-500">{formatTime(message.createdAt)}</span>
          </div>
        )}
        <div className="relative group">
          <div className="bg-zinc-800/80 border border-white/[0.04] text-zinc-100 px-3.5 py-2.5 rounded-2xl rounded-bl-sm text-sm leading-relaxed break-words">
            {message.content}
            {message.edited && <span className="text-zinc-500 text-[10px] ml-2">(edited)</span>}
          </div>
          {!showAvatar && (
            <span className="absolute left-0 -top-4 text-[10px] text-zinc-600 opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap">
              {formatTime(message.createdAt)}
            </span>
          )}
        </div>
      </div>
    </div>
  );
}

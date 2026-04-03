'use client';

import { useState } from 'react';
import { usePathname } from 'next/navigation';
import { useSocket } from '@/hooks/useSocket';
import { Sidebar } from '@/components/layout/Sidebar';

export default function ChatLayout({ children }: { children: React.ReactNode }) {
  useSocket();
  const pathname = usePathname();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  // On mobile: show sidebar if no chat is selected, or if sidebar is toggled open
  const inChat = pathname !== '/chat';

  return (
    <div className="flex h-full bg-[#0f0f10] overflow-hidden">
      {/* Sidebar — always visible on desktop, slide-in on mobile */}
      <div
        className={[
          'fixed inset-0 z-40 transition-transform duration-300 ease-in-out md:relative md:translate-x-0 md:flex md:w-64 md:flex-shrink-0',
          sidebarOpen || !inChat ? 'translate-x-0' : '-translate-x-full',
        ].join(' ')}
      >
        <Sidebar onNavigate={() => setSidebarOpen(false)} />
      </div>

      {/* Backdrop on mobile when sidebar open over chat */}
      {sidebarOpen && inChat && (
        <div
          className="fixed inset-0 z-30 bg-black/60 backdrop-blur-sm md:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Main content */}
      <main className="flex flex-1 flex-col overflow-hidden bg-[#131315] min-w-0">
        {/* Mobile top bar — only shown inside a chat */}
        {inChat && (
          <div className="flex items-center gap-3 px-4 h-12 border-b border-white/[0.06] bg-[#111113] flex-shrink-0 md:hidden">
            <button
              onClick={() => setSidebarOpen(true)}
              className="p-1.5 rounded-lg text-zinc-400 hover:text-zinc-100 hover:bg-white/5 transition-all"
              aria-label="Open sidebar"
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <line x1="3" y1="6" x2="21" y2="6"/>
                <line x1="3" y1="12" x2="21" y2="12"/>
                <line x1="3" y1="18" x2="21" y2="18"/>
              </svg>
            </button>
          </div>
        )}
        {children}
      </main>
    </div>
  );
}

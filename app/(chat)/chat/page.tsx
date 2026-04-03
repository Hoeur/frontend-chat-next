export default function ChatIndexPage() {
  return (
    <div className="flex flex-1 h-full items-center justify-center">
      <div className="text-center space-y-3">
        <div className="w-16 h-16 rounded-2xl bg-indigo-600/20 border border-indigo-500/20 flex items-center justify-center mx-auto">
          <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#818cf8" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
            <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>
          </svg>
        </div>
        <div>
          <h2 className="text-lg font-semibold text-zinc-200">No chat selected</h2>
          <p className="text-sm text-zinc-500 mt-1">Pick a room or start a direct message</p>
        </div>
      </div>
    </div>
  );
}

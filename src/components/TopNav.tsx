import { Volume2, VolumeX } from 'lucide-react';
import { GameView } from '../types/quiz';
import { soundEngine } from '../utils/sound';

interface TopNavProps {
  currentView: GameView;
  onNavigate: (view: GameView) => void;
  mistakeCount: number;
  muted: boolean;
  onToggleMute: () => void;
}

export function TopNav({
  currentView,
  onNavigate,
  mistakeCount,
  muted,
  onToggleMute,
}: TopNavProps) {
  const navItems: { id: GameView; label: string }[] = [
    { id: 'home', label: 'Đấu trường' },
    { id: 'flashcards', label: 'Thẻ ghi nhớ' },
    { id: 'mistakes', label: mistakeCount > 0 ? `Sổ tay sai (${mistakeCount})` : 'Sổ tay sai' },
    { id: 'import', label: 'Tạo đề mới' },
  ];

  return (
    <header className="sticky top-0 z-40 border-b border-slate-800/90 bg-[#0B1120]/95 backdrop-blur-md">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3 sm:gap-8 sm:px-6">
        {/* Zone 1: Brand Wordmark */}
        <button
          type="button"
          onClick={() => {
            soundEngine.playClick();
            onNavigate('home');
          }}
          className="font-display shrink-0 whitespace-nowrap text-xl font-extrabold tracking-tight text-slate-50 transition-colors hover:text-sky-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400 rounded-md px-1"
        >
          StudyArena
        </button>

        {/* Zone 2: Single-line Nav Links */}
        <nav
          aria-label="Điều hướng chính"
          className="hidden md:flex items-center gap-6 text-sm font-medium"
        >
          {navItems.map((item) => {
            const active =
              currentView === item.id ||
              (item.id === 'home' && (currentView === 'battle' || currentView === 'summary'));
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  onNavigate(item.id);
                }}
                className={`relative shrink-0 whitespace-nowrap py-1.5 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400 rounded ${
                  active
                    ? 'text-sky-300 font-semibold'
                    : 'text-slate-400 hover:text-slate-100'
                }`}
              >
                {item.label}
                {active && (
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-0 -bottom-3 h-0.5 bg-sky-400"
                  />
                )}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Primary Utility Action */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={onToggleMute}
            aria-label={muted ? 'Bật âm thanh' : 'Tắt âm thanh'}
            className="inline-flex items-center gap-2 whitespace-nowrap shrink-0 rounded-xl border border-slate-700/80 border-b-[3px] border-b-slate-950 bg-[#131C31] px-3.5 py-2 text-xs font-semibold text-slate-200 transition-all hover:bg-[#192540] active:translate-y-[1px] active:border-b-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400"
          >
            {muted ? (
              <>
                <VolumeX className="h-4 w-4 text-slate-400" />
                <span>Tắt tiếng</span>
              </>
            ) : (
              <>
                <Volume2 className="h-4 w-4 text-sky-400" />
                <span>Âm thanh</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Compact Mobile Nav Strip (under 15% viewport height) */}
      <nav
        aria-label="Điều hướng di động"
        className="flex md:hidden items-center justify-between gap-1 border-t border-slate-800/70 px-3 py-1.5 overflow-x-auto"
      >
        {navItems.map((item) => {
          const active =
            currentView === item.id ||
            (item.id === 'home' && (currentView === 'battle' || currentView === 'summary'));
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                soundEngine.playClick();
                onNavigate(item.id);
              }}
              className={`shrink-0 whitespace-nowrap rounded-lg px-2.5 py-1.5 text-xs font-semibold transition-colors ${
                active
                  ? 'bg-sky-500/15 text-sky-300'
                  : 'text-slate-400 hover:text-slate-100'
              }`}
            >
              {item.label}
            </button>
          );
        })}
      </nav>
    </header>
  );
}

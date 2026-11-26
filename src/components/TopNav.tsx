import { useState } from 'react';
import { LogOut, Volume2, VolumeX } from 'lucide-react';
import { AuthUser } from '../config/auth';
import { GameView } from '../types/quiz';
import { soundEngine } from '../utils/sound';

interface TopNavProps {
  user: AuthUser;
  currentView: GameView;
  onNavigate: (view: GameView) => void;
  mistakeCount: number;
  muted: boolean;
  onToggleMute: () => void;
  onLogout: () => void;
}

export function TopNav({
  user,
  currentView,
  onNavigate,
  mistakeCount,
  muted,
  onToggleMute,
  onLogout,
}: TopNavProps) {
  const [avatarFailed, setAvatarFailed] = useState(false);

  const navItems: { id: GameView; label: string }[] = [
    { id: 'home', label: 'Đấu trường' },
    { id: 'flashcards', label: 'Thẻ ghi nhớ' },
    { id: 'mistakes', label: mistakeCount > 0 ? `Sổ tay sai (${mistakeCount})` : 'Sổ tay sai' },
    { id: 'import', label: 'Tạo đề mới' },
  ];

  const initials = (user.name || user.email).slice(0, 2).toUpperCase();

  return (
    <header className="sticky top-0 z-40 border-b border-slate-800/90 bg-[#0B1120]/95 backdrop-blur-md">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3 sm:gap-6 sm:px-6">
        {/* Zone 1: Brand Wordmark */}
        <button
          type="button"
          onClick={() => {
            soundEngine.playClick();
            onNavigate('home');
          }}
          className="font-display shrink-0 whitespace-nowrap rounded-md px-1 text-xl font-extrabold tracking-tight text-slate-50 transition-colors hover:text-sky-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400"
        >
          StudyArena
        </button>

        {/* Zone 2: Single-line Nav Links */}
        <nav
          aria-label="Điều hướng chính"
          className="hidden lg:flex items-center gap-6 text-sm font-medium"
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
                className={`relative shrink-0 whitespace-nowrap rounded py-1.5 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400 ${
                  active
                    ? 'font-semibold text-sky-300'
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

        {/* Zone 3: User Info + Sound + Logout */}
        <div className="flex items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={onToggleMute}
            aria-label={muted ? 'Bật âm thanh' : 'Tắt âm thanh'}
            title={muted ? 'Bật âm thanh' : 'Tắt âm thanh'}
            className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-slate-700/80 border-b-[3px] border-b-slate-950 bg-[#131C31] text-slate-200 transition-all hover:bg-[#192540] active:translate-y-[1px] active:border-b-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400"
          >
            {muted ? (
              <VolumeX className="h-4 w-4 text-slate-400" />
            ) : (
              <Volume2 className="h-4 w-4 text-sky-400" />
            )}
          </button>

          {/* Signed-in Google Profile Strip */}
          <div className="flex items-center gap-2.5 rounded-xl border border-slate-800 bg-[#131C31] py-1 pl-1.5 pr-2">
            {user.picture && !avatarFailed ? (
              <img
                src={user.picture}
                alt={user.name}
                referrerPolicy="no-referrer"
                onError={() => setAvatarFailed(true)}
                className="h-7 w-7 shrink-0 rounded-lg object-cover"
              />
            ) : (
              <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-sky-500/20 font-mono text-xs font-bold text-sky-300">
                {initials}
              </div>
            )}

            <div className="hidden sm:block max-w-[160px] leading-tight">
              <p className="truncate text-xs font-bold text-slate-100">{user.name}</p>
              <p className="truncate text-[11px] text-slate-400">{user.email}</p>
            </div>

            <button
              type="button"
              onClick={() => {
                soundEngine.playClick();
                onLogout();
              }}
              className="inline-flex items-center gap-1 whitespace-nowrap shrink-0 rounded-lg border border-slate-700/70 bg-[#1B2742] px-2.5 py-1.5 text-xs font-semibold text-slate-200 transition-colors hover:border-rose-500/50 hover:bg-rose-500/15 hover:text-rose-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-400"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span>Đăng xuất</span>
            </button>
          </div>
        </div>
      </div>

      {/* Compact Mobile / Tablet Nav Strip */}
      <nav
        aria-label="Điều hướng di động"
        className="flex lg:hidden items-center justify-between gap-1 overflow-x-auto border-t border-slate-800/70 px-3 py-1.5"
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

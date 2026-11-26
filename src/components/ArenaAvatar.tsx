import { useState } from 'react';
import { Shield, Skull } from 'lucide-react';

interface ArenaAvatarProps {
  role: 'player' | 'boss';
  alt: string;
  sizeClass?: string;
  hurt?: boolean;
}

export function ArenaAvatar({ role, alt, sizeClass = 'w-16 h-16', hurt = false }: ArenaAvatarProps) {
  const [failed, setFailed] = useState(false);

  const src =
    role === 'player'
      ? '/src/assets/images/arena_scholar_avatar_1795679008364.jpg'
      : '/src/assets/images/arena_boss_guardian_1795679010132.jpg';

  const borderClass =
    role === 'player'
      ? 'border-sky-400/50 bg-[#131C31]'
      : 'border-amber-400/50 bg-[#131C31]';

  return (
    <div
      className={`relative shrink-0 overflow-hidden rounded-xl border-2 transition-transform duration-200 ${borderClass} ${sizeClass} ${
        hurt ? 'scale-95 ring-2 ring-rose-500/80' : ''
      }`}
    >
      {!failed ? (
        <img
          src={src}
          alt={alt}
          referrerPolicy="no-referrer"
          onError={() => setFailed(true)}
          className="h-full w-full object-cover"
        />
      ) : (
        <div
          className={`flex h-full w-full items-center justify-center ${
            role === 'player'
              ? 'bg-gradient-to-br from-sky-900/80 to-slate-900 text-sky-300'
              : 'bg-gradient-to-br from-amber-900/80 to-slate-900 text-amber-300'
          }`}
        >
          {role === 'player' ? <Shield className="h-7 w-7" /> : <Skull className="h-7 w-7" />}
        </div>
      )}
    </div>
  );
}

import { Palette, Volume2, VolumeX } from 'lucide-react';
import { ThemeId } from '../types/fitness';

interface HeaderProps {
  theme: ThemeId;
  soundEnabled: boolean;
  onCycleTheme: () => void;
  onToggleSound: () => void;
  onGoHome: () => void;
}

const THEME_LABELS: Record<ThemeId, string> = {
  forest: 'Forest',
  burgundy: 'Burgundy',
  violet: 'Violet',
  bw: 'B&W',
};

export function Header({
  theme,
  soundEnabled,
  onCycleTheme,
  onToggleSound,
  onGoHome,
}: HeaderProps) {
  return (
    <header className="sticky top-0 z-30 h-14 bg-[var(--bg)]/95 backdrop-blur-md border-b border-[var(--border)]">
      <div className="h-full px-4 flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={onGoHome}
          className="font-display text-xl font-bold tracking-tight text-[var(--text-primary)] whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] rounded"
        >
          Ballistic
        </button>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onCycleTheme}
            aria-label={`Switch theme, current ${THEME_LABELS[theme]}`}
            className="btn-outline-neutral min-h-[38px] px-3 rounded-xl text-xs font-semibold flex items-center gap-1.5 whitespace-nowrap"
          >
            <Palette className="w-3.5 h-3.5 text-[var(--accent)]" />
            <span>{THEME_LABELS[theme]}</span>
          </button>

          <button
            type="button"
            onClick={onToggleSound}
            aria-label={soundEnabled ? 'Mute timer chimes' : 'Enable timer chimes'}
            className="btn-outline-neutral min-h-[38px] min-w-[38px] flex items-center justify-center rounded-xl"
          >
            {soundEnabled ? (
              <Volume2 className="w-4 h-4 text-[var(--accent)]" />
            ) : (
              <VolumeX className="w-4 h-4 text-[var(--text-muted)]" />
            )}
          </button>
        </div>
      </div>
    </header>
  );
}

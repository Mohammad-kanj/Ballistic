import { BallisticLogo } from './BallisticLogo';

interface HeaderProps {
  onGoHome: () => void;
}

export function Header({ onGoHome }: HeaderProps) {
  return (
    <header className="sticky top-0 z-30 h-14 bg-[var(--bg)]/90 backdrop-blur-md border-b border-[var(--border)]">
      <div className="h-full px-4 flex items-center justify-center">
        <button
          type="button"
          onClick={onGoHome}
          aria-label="Ballistic home"
          className="inline-flex items-center gap-2.5 px-2 py-1 rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] active:scale-95 transition-transform"
        >
          <BallisticLogo size={32} />
          <span className="font-display text-lg font-bold tracking-wider uppercase text-[var(--text-primary)]">
            Ballistic
          </span>
        </button>
      </div>
    </header>
  );
}

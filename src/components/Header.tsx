import { Moon, Sun } from 'lucide-react';
import { NavTab } from '../types/fitness';

interface HeaderProps {
  activeTab: NavTab;
  onSelectTab: (tab: NavTab) => void;
  theme: 'light' | 'dark';
  onToggleTheme: () => void;
  onStartPrimaryAction: () => void;
  primaryActionLabel: string;
}

const NAV_ITEMS: { id: NavTab; label: string }[] = [
  { id: 'today', label: 'Today' },
  { id: 'stretch', label: 'Stretch' },
  { id: 'library', label: 'Library' },
  { id: 'progress', label: 'Progress' },
  { id: 'body', label: 'Body' },
];

export function Header({
  activeTab,
  onSelectTab,
  theme,
  onToggleTheme,
  onStartPrimaryAction,
  primaryActionLabel,
}: HeaderProps) {
  return (
    <header className="sticky top-0 z-30 h-14 bg-white/90 dark:bg-slate-950/90 backdrop-blur-md border-b border-slate-200/80 dark:border-slate-800/80">
      <div className="max-w-7xl mx-auto h-full px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-8">
        {/* Zone 1: Single text wordmark */}
        <button
          type="button"
          onClick={() => onSelectTab('today')}
          className="font-display text-xl font-bold tracking-tight text-slate-900 dark:text-slate-100 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-500 rounded-md"
        >
          Barline
        </button>

        {/* Zone 2: Desktop single-line text links */}
        <nav
          aria-label="Primary navigation"
          className="hidden lg:flex items-center gap-7 text-sm font-medium"
        >
          {NAV_ITEMS.map((item) => {
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectTab(item.id)}
                className={`relative py-1 whitespace-nowrap shrink-0 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-500 rounded ${
                  isActive
                    ? 'text-slate-900 dark:text-white font-semibold'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
                }`}
              >
                {item.label}
                {isActive && (
                  <span className="absolute left-0 right-0 -bottom-[17px] h-0.5 bg-orange-600 dark:bg-orange-500" />
                )}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Single primary action (desktop) or compact theme toggle (mobile) */}
        <div className="flex items-center shrink-0">
          <button
            type="button"
            onClick={onStartPrimaryAction}
            className="hidden lg:inline-flex items-center justify-center px-4 py-2 text-xs font-semibold text-white bg-orange-600 hover:bg-orange-700 active:scale-[0.98] rounded-xl transition-all whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-500 focus-visible:ring-offset-2 dark:focus-visible:ring-offset-slate-950"
          >
            {primaryActionLabel}
          </button>

          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
            className="lg:hidden min-h-[44px] min-w-[44px] flex items-center justify-center text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white rounded-xl transition-colors"
          >
            {theme === 'dark' ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
          </button>
        </div>
      </div>
    </header>
  );
}

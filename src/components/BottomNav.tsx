import {
  BookOpen,
  Dumbbell,
  HeartPulse,
  SlidersHorizontal,
  TrendingUp,
} from 'lucide-react';
import { NavTab } from '../types/fitness';

interface BottomNavProps {
  activeTab: NavTab;
  onSelectTab: (tab: NavTab) => void;
}

const TABS: { id: NavTab; label: string; icon: typeof Dumbbell }[] = [
  { id: 'today', label: 'Today', icon: Dumbbell },
  { id: 'stretch', label: 'Stretch', icon: HeartPulse },
  { id: 'library', label: 'Library', icon: BookOpen },
  { id: 'progress', label: 'Progress', icon: TrendingUp },
  { id: 'settings', label: 'Settings', icon: SlidersHorizontal },
];

export function BottomNav({ activeTab, onSelectTab }: BottomNavProps) {
  return (
    <nav
      aria-label="Mobile navigation"
      className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-[430px] z-40 bg-[var(--bg)]/95 backdrop-blur-md border-t border-[var(--border)] pb-safe"
    >
      <div className="grid grid-cols-5 items-center h-16 px-1.5 gap-1">
        {TABS.map(({ id, label, icon: Icon }) => {
          const isActive = activeTab === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => onSelectTab(id)}
              className={`min-h-[48px] flex flex-col items-center justify-center gap-0.5 rounded-xl transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] ${
                isActive
                  ? 'border border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)]'
                  : 'border border-transparent text-[var(--text-muted)] hover:text-[var(--text-primary)]'
              }`}
            >
              <Icon className="w-[20px] h-[20px]" strokeWidth={isActive ? 2.3 : 1.8} />
              <span className="text-[10px] font-semibold tracking-tight whitespace-nowrap">
                {label}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}

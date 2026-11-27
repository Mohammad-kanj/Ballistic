import {
  Check,
  Download,
  Palette,
  RotateCcw,
  Ruler,
  Scale,
  Smartphone,
  Trash2,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { OVERLOAD_GUIDE_TIPS } from '../data/workouts';
import { usePWAInstall } from '../hooks/usePWAInstall';
import { BodyProfile, ThemeId, WeightEntry } from '../types/fitness';
import {
  cmToFeetInches,
  feetInchesToCm,
  formatShortDate,
  kgToLbs,
  lbsToKg,
} from '../utils/format';

interface SettingsViewProps {
  theme: ThemeId;
  profile: BodyProfile;
  weightHistory: WeightEntry[];
  onSelectTheme: (theme: ThemeId) => void;
  onUpdateProfile: (updates: Partial<BodyProfile>) => void;
  onLogWeight: (weightKg: number, note?: string) => void;
  onDeleteWeightEntry: (id: string) => void;
  onResetTemplates: () => void;
}

const THEME_OPTIONS: {
  id: ThemeId;
  name: string;
  swatchBg: string;
  swatchAccent: string;
}[] = [
  { id: 'forest', name: 'Forest Green', swatchBg: '#0A110D', swatchAccent: '#34D399' },
  { id: 'burgundy', name: 'Burgundy', swatchBg: '#13090D', swatchAccent: '#FB7185' },
  { id: 'violet', name: 'Violet', swatchBg: '#0D0A16', swatchAccent: '#A78BFA' },
  { id: 'bw', name: 'Black & White', swatchBg: '#000000', swatchAccent: '#FFFFFF' },
];

export function SettingsView({
  theme,
  profile,
  weightHistory,
  onSelectTheme,
  onUpdateProfile,
  onLogWeight,
  onDeleteWeightEntry,
  onResetTemplates,
}: SettingsViewProps) {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const isImperial = profile.unitSystem === 'imperial';

  const [heightCmInput, setHeightCmInput] = useState(String(profile.heightCm));
  const [feetInput, setFeetInput] = useState(String(cmToFeetInches(profile.heightCm).feet));
  const [inchesInput, setInchesInput] = useState(String(cmToFeetInches(profile.heightCm).inches));
  const [weightInput, setWeightInput] = useState(
    String(isImperial ? kgToLbs(profile.weightKg) : profile.weightKg)
  );
  const [notice, setNotice] = useState<string | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);

  useEffect(() => {
    setHeightCmInput(String(profile.heightCm));
    const fi = cmToFeetInches(profile.heightCm);
    setFeetInput(String(fi.feet));
    setInchesInput(String(fi.inches));
    setWeightInput(
      String(profile.unitSystem === 'imperial' ? kgToLbs(profile.weightKg) : profile.weightKg)
    );
  }, [profile.heightCm, profile.weightKg, profile.unitSystem]);

  const showNotice = (msg: string) => {
    setNotice(msg);
    window.setTimeout(() => setNotice(null), 2400);
  };

  const handleSaveHeight = () => {
    const cm = isImperial
      ? feetInchesToCm(Number(feetInput) || 5, Number(inchesInput) || 8)
      : Math.max(120, Math.min(230, Math.round(Number(heightCmInput) || 175)));
    onUpdateProfile({ heightCm: cm });
    showNotice('Height updated');
  };

  const handleLogWeight = (e: React.FormEvent) => {
    e.preventDefault();
    const num = parseFloat(weightInput);
    if (!num || num <= 0) return;
    const kg = isImperial ? lbsToKg(num) : num;
    onLogWeight(Math.max(30, Math.min(250, kg)));
    showNotice('Bodyweight logged');
  };

  return (
    <div className="space-y-4 pb-6">
      <div>
        <p className="text-xs font-medium text-[var(--text-muted)]">
          Themes · Overload Guide · Mobile Install
        </p>
        <h1 className="font-display text-2xl font-bold text-[var(--text-primary)] mt-0.5">
          Ballistic Settings
        </h1>
      </div>

      {notice && (
        <div className="rounded-xl border border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)] px-4 py-3 text-xs font-semibold flex items-center gap-2">
          <Check className="w-4 h-4" />
          <span>{notice}</span>
        </div>
      )}

      {/* 4 Custom Themes Selector */}
      <section className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4">
        <div className="flex items-center gap-2 mb-3">
          <Palette className="w-4 h-4 text-[var(--accent)]" />
          <h2 className="font-display text-base font-bold text-[var(--text-primary)]">
            App Theme
          </h2>
        </div>

        <div className="grid grid-cols-2 gap-2.5">
          {THEME_OPTIONS.map((opt) => {
            const active = theme === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                onClick={() => onSelectTheme(opt.id)}
                className={`min-h-[52px] px-3 rounded-xl flex items-center justify-between gap-2 text-xs font-semibold ${
                  active ? 'btn-outline-solid' : 'btn-outline-neutral'
                }`}
              >
                <span className="flex items-center gap-2">
                  <span
                    className="w-4 h-4 rounded-full border shrink-0"
                    style={{
                      backgroundColor: opt.swatchBg,
                      borderColor: opt.swatchAccent,
                      borderWidth: '2px',
                    }}
                  />
                  <span>{opt.name}</span>
                </span>
                {active && <Check className="w-3.5 h-3.5 shrink-0" />}
              </button>
            );
          })}
        </div>
      </section>

      {/* Mobile App Installation & Android APK Packaging */}
      <section className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4 space-y-3">
        <div className="flex items-center gap-2">
          <Smartphone className="w-4 h-4 text-[var(--accent)]" />
          <h2 className="font-display text-base font-bold text-[var(--text-primary)]">
            Install on Android / Phone
          </h2>
        </div>

        {isInstalled ? (
          <p className="text-xs text-[var(--accent)] font-semibold">
            Ballistic is running as an installed standalone mobile app.
          </p>
        ) : isInstallable ? (
          <button
            type="button"
            onClick={install}
            className="btn-outline-solid w-full min-h-[46px] rounded-xl text-xs font-semibold flex items-center justify-center gap-2"
          >
            <Download className="w-4 h-4" />
            Install Ballistic to Home Screen
          </button>
        ) : isIOS ? (
          <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
            In Safari, tap <strong className="text-[var(--text-primary)]">Share</strong> then{' '}
            <strong className="text-[var(--text-primary)]">Add to Home Screen</strong> to run
            Ballistic full-screen offline.
          </p>
        ) : (
          <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
            Open this URL in Android Chrome and tap{' '}
            <strong className="text-[var(--text-primary)]">Menu → Install App</strong> for a
            full-screen offline mobile app. To build a standalone{' '}
            <span className="font-mono text-[var(--text-primary)]">.apk</span> file after
            exporting the project, wrap the built <span className="font-mono">dist/</span> folder
            with Capacitor (<span className="font-mono">npx cap add android</span>).
          </p>
        )}
      </section>

      {/* Pull-Up Bar + Resistance Band Overload Guide */}
      <section className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4">
        <h2 className="font-display text-base font-bold text-[var(--text-primary)]">
          Home Overload Guide
        </h2>
        <p className="text-xs text-[var(--text-muted)] mt-0.5 mb-3">
          Simple progression with just a pull-up bar and resistance bands
        </p>

        <div className="space-y-2.5">
          {OVERLOAD_GUIDE_TIPS.map((tip) => (
            <div
              key={tip.title}
              className="rounded-xl border border-[var(--border)] bg-[var(--bg)]/60 p-3.5"
            >
              <h3 className="font-display text-sm font-bold text-[var(--text-primary)]">
                {tip.title}
              </h3>
              <p className="text-xs text-[var(--text-secondary)] mt-1 leading-relaxed">
                {tip.body}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Optional Bodyweight & Height Log (No Hydration/Nutrition) */}
      <section className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4 space-y-4">
        <div className="flex items-center justify-between gap-2">
          <h2 className="font-display text-base font-bold text-[var(--text-primary)]">
            Bodyweight &amp; Height
          </h2>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => onUpdateProfile({ unitSystem: 'metric' })}
              className={`min-h-[34px] px-2.5 rounded-lg text-[11px] font-semibold ${
                !isImperial ? 'btn-outline-solid' : 'btn-outline-neutral'
              }`}
            >
              kg / cm
            </button>
            <button
              type="button"
              onClick={() => onUpdateProfile({ unitSystem: 'imperial' })}
              className={`min-h-[34px] px-2.5 rounded-lg text-[11px] font-semibold ${
                isImperial ? 'btn-outline-solid' : 'btn-outline-neutral'
              }`}
            >
              lb / ft
            </button>
          </div>
        </div>

        {/* Height */}
        <div className="space-y-1.5">
          <label className="text-xs font-semibold text-[var(--text-secondary)] flex items-center gap-1.5">
            <Ruler className="w-3.5 h-3.5 text-[var(--accent)]" />
            Height
          </label>
          <div className="flex items-center gap-2">
            {!isImperial ? (
              <input
                type="number"
                min={120}
                max={230}
                value={heightCmInput}
                onChange={(e) => setHeightCmInput(e.target.value)}
                aria-label="Height cm"
                className="flex-1 min-h-[42px] px-3 rounded-xl bg-[var(--bg)] border border-[var(--border-strong)] font-mono text-sm text-[var(--text-primary)]"
              />
            ) : (
              <div className="flex-1 grid grid-cols-2 gap-2">
                <input
                  type="number"
                  min={4}
                  max={7}
                  value={feetInput}
                  onChange={(e) => setFeetInput(e.target.value)}
                  aria-label="Height feet"
                  className="min-h-[42px] px-3 rounded-xl bg-[var(--bg)] border border-[var(--border-strong)] font-mono text-sm text-[var(--text-primary)]"
                />
                <input
                  type="number"
                  min={0}
                  max={11}
                  value={inchesInput}
                  onChange={(e) => setInchesInput(e.target.value)}
                  aria-label="Height inches"
                  className="min-h-[42px] px-3 rounded-xl bg-[var(--bg)] border border-[var(--border-strong)] font-mono text-sm text-[var(--text-primary)]"
                />
              </div>
            )}
            <button
              type="button"
              onClick={handleSaveHeight}
              className="btn-outline-accent min-h-[42px] px-3.5 rounded-xl text-xs font-semibold whitespace-nowrap"
            >
              Save
            </button>
          </div>
        </div>

        {/* Bodyweight */}
        <form onSubmit={handleLogWeight} className="space-y-1.5">
          <label className="text-xs font-semibold text-[var(--text-secondary)] flex items-center gap-1.5">
            <Scale className="w-3.5 h-3.5 text-[var(--accent)]" />
            Bodyweight ({isImperial ? 'lbs' : 'kg'})
          </label>
          <div className="flex items-center gap-2">
            <input
              type="number"
              step="0.1"
              value={weightInput}
              onChange={(e) => setWeightInput(e.target.value)}
              aria-label="Bodyweight"
              className="flex-1 min-h-[42px] px-3 rounded-xl bg-[var(--bg)] border border-[var(--border-strong)] font-mono text-sm text-[var(--text-primary)]"
            />
            <button
              type="submit"
              className="btn-outline-accent min-h-[42px] px-3.5 rounded-xl text-xs font-semibold whitespace-nowrap"
            >
              Log
            </button>
          </div>
        </form>

        {weightHistory.length > 0 && (
          <div className="pt-2 border-t border-[var(--border)] divide-y divide-[var(--border)] max-h-36 overflow-y-auto">
            {weightHistory.slice(0, 6).map((entry) => (
              <div
                key={entry.id}
                className="py-2 flex items-center justify-between text-xs"
              >
                <div>
                  <span className="font-mono tabular-nums font-semibold text-[var(--text-primary)]">
                    {isImperial ? `${kgToLbs(entry.weightKg)} lbs` : `${entry.weightKg} kg`}
                  </span>
                  <span className="text-[var(--text-muted)] ml-2">
                    {formatShortDate(entry.dateISO)}
                  </span>
                </div>
                {weightHistory.length > 1 && (
                  <button
                    type="button"
                    onClick={() => onDeleteWeightEntry(entry.id)}
                    aria-label="Delete weight entry"
                    className="min-h-[32px] min-w-[32px] flex items-center justify-center text-[var(--text-muted)] hover:text-[var(--danger)]"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Restore Baseline */}
      <section className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4">
        {!confirmReset ? (
          <button
            type="button"
            onClick={() => setConfirmReset(true)}
            className="btn-outline-neutral w-full min-h-[44px] rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Restore Default Split Templates
          </button>
        ) : (
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => setConfirmReset(false)}
              className="btn-outline-neutral min-h-[44px] rounded-xl text-xs font-semibold"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={() => {
                onResetTemplates();
                setConfirmReset(false);
                showNotice('Templates restored to baseline');
              }}
              className="btn-outline-danger min-h-[44px] rounded-xl text-xs font-semibold"
            >
              Confirm Restore
            </button>
          </div>
        )}
      </section>
    </div>
  );
}

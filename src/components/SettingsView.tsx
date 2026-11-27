import { User } from 'firebase/auth';
import {
  Activity,
  Calendar,
  Check,
  Cloud,
  LogIn,
  LogOut,
  Palette,
  RotateCcw,
  Ruler,
  Scale,
  Trash2,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { BodyProfile, ThemeId, WeightEntry } from '../types/fitness';
import {
  calculateBMI,
  cmToFeetInches,
  feetInchesToCm,
  formatShortDate,
  getBMICategory,
  kgToLbs,
  lbsToKg,
} from '../utils/format';

interface SettingsViewProps {
  theme: ThemeId;
  profile: BodyProfile;
  weightHistory: WeightEntry[];
  user: User | null;
  authLoading: boolean;
  authError: string | null;
  onSignIn: () => void;
  onSignOut: () => void;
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
  swatchPrimary: string;
  swatchSecondary?: string;
}[] = [
  {
    id: 'lime',
    name: 'Lime & Black',
    swatchBg: '#050505',
    swatchPrimary: '#A3E635',
  },
  {
    id: 'bluegreen',
    name: 'Blue & Green',
    swatchBg: '#04090F',
    swatchPrimary: '#38BDF8',
    swatchSecondary: '#22C55E',
  },
  {
    id: 'silver',
    name: 'Silver & Black',
    swatchBg: '#060709',
    swatchPrimary: '#D4DCE8',
  },
  {
    id: 'bw',
    name: 'Black & White',
    swatchBg: '#000000',
    swatchPrimary: '#FFFFFF',
  },
];

export function SettingsView({
  theme,
  profile,
  weightHistory,
  user,
  authLoading,
  authError,
  onSignIn,
  onSignOut,
  onSelectTheme,
  onUpdateProfile,
  onLogWeight,
  onDeleteWeightEntry,
  onResetTemplates,
}: SettingsViewProps) {
  const isImperial = profile.unitSystem === 'imperial';

  const [ageInput, setAgeInput] = useState(String(profile.age));
  const [heightCmInput, setHeightCmInput] = useState(String(profile.heightCm));
  const [feetInput, setFeetInput] = useState(String(cmToFeetInches(profile.heightCm).feet));
  const [inchesInput, setInchesInput] = useState(String(cmToFeetInches(profile.heightCm).inches));
  const [weightInput, setWeightInput] = useState(
    String(isImperial ? kgToLbs(profile.weightKg) : profile.weightKg)
  );
  const [notice, setNotice] = useState<string | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);

  useEffect(() => {
    setAgeInput(String(profile.age));
    setHeightCmInput(String(profile.heightCm));
    const fi = cmToFeetInches(profile.heightCm);
    setFeetInput(String(fi.feet));
    setInchesInput(String(fi.inches));
    setWeightInput(
      String(profile.unitSystem === 'imperial' ? kgToLbs(profile.weightKg) : profile.weightKg)
    );
  }, [profile.age, profile.heightCm, profile.weightKg, profile.unitSystem]);

  const bmi = calculateBMI(profile.weightKg, profile.heightCm);
  const bmiCategory = getBMICategory(bmi);

  const showNotice = (msg: string) => {
    setNotice(msg);
    window.setTimeout(() => setNotice(null), 2400);
  };

  const handleSaveAge = () => {
    const parsed = Math.max(10, Math.min(110, Math.round(Number(ageInput) || profile.age)));
    onUpdateProfile({ age: parsed });
    showNotice('Age saved');
  };

  const handleSaveHeight = () => {
    const cm = isImperial
      ? Math.max(100, Math.min(250, feetInchesToCm(Number(feetInput) || 5, Number(inchesInput) || 8)))
      : Math.max(100, Math.min(250, Math.round(Number(heightCmInput) || 175)));
    onUpdateProfile({ heightCm: cm });
    showNotice('Height saved');
  };

  const handleLogWeight = (e: React.FormEvent) => {
    e.preventDefault();
    const num = parseFloat(weightInput);
    if (!num || num <= 0) return;
    const kg = isImperial ? lbsToKg(num) : num;
    onLogWeight(Math.max(25, Math.min(300, kg)));
    showNotice(user ? 'Weight & BMI synced to your Google account' : 'Weight & BMI logged');
  };

  return (
    <div className="space-y-4 pb-6">
      <div>
        <p className="text-xs font-medium text-[var(--text-muted)]">
          Google Account · Body Metrics &amp; BMI · Themes
        </p>
        <h1 className="font-display text-2xl font-bold text-[var(--text-primary)] mt-0.5">
          Settings
        </h1>
      </div>

      {notice && (
        <div className="rounded-xl border border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)] px-4 py-3 text-xs font-semibold flex items-center gap-2">
          <Check className="w-4 h-4 shrink-0" />
          <span>{notice}</span>
        </div>
      )}

      {authError && (
        <div className="rounded-xl border border-[var(--danger)] bg-[var(--danger-soft)] text-[var(--danger)] px-4 py-3 text-xs font-semibold">
          {authError}
        </div>
      )}

      {/* 1. Google Account Login & Cloud Sync */}
      <section className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] backdrop-blur-sm p-4 space-y-3">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Cloud className="w-4 h-4 text-[var(--accent)]" />
            <h2 className="font-display text-base font-bold text-[var(--text-primary)]">
              Google Account
            </h2>
          </div>
          {user && (
            <span className="text-[11px] font-semibold text-[var(--accent)]">Synced</span>
          )}
        </div>

        {authLoading ? (
          <p className="text-xs text-[var(--text-muted)]">Checking account status...</p>
        ) : user ? (
          <div className="space-y-3">
            <div className="flex items-center gap-3 rounded-xl border border-[var(--border)] bg-black/45 p-3">
              {user.photoURL ? (
                <img
                  src={user.photoURL}
                  alt={user.displayName ?? 'Google profile'}
                  referrerPolicy="no-referrer"
                  className="w-10 h-10 rounded-full border border-[var(--accent)] object-cover shrink-0"
                />
              ) : (
                <div className="w-10 h-10 rounded-full border border-[var(--accent)] bg-[var(--accent-soft)] flex items-center justify-center font-display font-bold text-sm text-[var(--accent)] shrink-0">
                  {(user.displayName ?? user.email ?? 'B').slice(0, 1).toUpperCase()}
                </div>
              )}
              <div className="min-w-0">
                <p className="text-sm font-bold text-[var(--text-primary)] truncate">
                  {user.displayName ?? 'Google Athlete'}
                </p>
                <p className="text-xs text-[var(--text-muted)] truncate">{user.email}</p>
              </div>
            </div>

            <button
              type="button"
              onClick={onSignOut}
              className="btn-outline-neutral w-full min-h-[42px] rounded-xl text-xs font-semibold flex items-center justify-center gap-2"
            >
              <LogOut className="w-4 h-4" />
              Sign Out
            </button>
          </div>
        ) : (
          <div className="space-y-3">
            <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
              Sign in with Google to save and sync your age, height, weight history, and BMI
              across sessions.
            </p>
            <button
              type="button"
              onClick={onSignIn}
              className="btn-outline-solid w-full min-h-[46px] rounded-xl text-xs font-semibold flex items-center justify-center gap-2"
            >
              <LogIn className="w-4 h-4" />
              Sign in with Google
            </button>
          </div>
        )}
      </section>

      {/* 2. Age, Height, Weight & Live BMI Tracker */}
      <section className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] backdrop-blur-sm p-4 space-y-4">
        <div className="flex items-center justify-between gap-2">
          <h2 className="font-display text-base font-bold text-[var(--text-primary)]">
            Age, Weight &amp; BMI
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

        {/* Live BMI Summary Card */}
        <div className="rounded-xl border border-[var(--border-strong)] bg-black/50 p-3.5 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl border border-[var(--accent)] bg-[var(--accent-soft)] flex items-center justify-center shrink-0">
              <Activity className="w-4 h-4 text-[var(--accent)]" />
            </div>
            <div>
              <p className="text-[11px] uppercase tracking-wider text-[var(--text-muted)] font-semibold">
                Body Mass Index
              </p>
              <p className="text-xs text-[var(--text-secondary)] mt-0.5">
                Age <span className="font-mono text-[var(--text-primary)]">{profile.age}</span> ·{' '}
                <span className="font-semibold text-[var(--accent)]">{bmiCategory}</span>
              </p>
            </div>
          </div>
          <p className="font-mono tabular-nums text-2xl font-bold text-[var(--text-primary)]">
            {bmi > 0 ? bmi.toFixed(1) : '—'}
          </p>
        </div>

        {/* Age */}
        <div className="space-y-1.5">
          <label className="text-xs font-semibold text-[var(--text-secondary)] flex items-center gap-1.5">
            <Calendar className="w-3.5 h-3.5 text-[var(--accent)]" />
            Age (years)
          </label>
          <div className="flex items-center gap-2">
            <input
              type="number"
              min={10}
              max={110}
              value={ageInput}
              onChange={(e) => setAgeInput(e.target.value)}
              aria-label="Age in years"
              className="flex-1 min-h-[42px] px-3 rounded-xl bg-black/50 border border-[var(--border-strong)] font-mono text-sm text-[var(--text-primary)] focus:outline-none focus:border-[var(--accent)]"
            />
            <button
              type="button"
              onClick={handleSaveAge}
              className="btn-outline-accent min-h-[42px] px-3.5 rounded-xl text-xs font-semibold whitespace-nowrap"
            >
              Save
            </button>
          </div>
        </div>

        {/* Height */}
        <div className="space-y-1.5">
          <label className="text-xs font-semibold text-[var(--text-secondary)] flex items-center gap-1.5">
            <Ruler className="w-3.5 h-3.5 text-[var(--accent)]" />
            Height ({isImperial ? 'ft / in' : 'cm'})
          </label>
          <div className="flex items-center gap-2">
            {!isImperial ? (
              <input
                type="number"
                min={100}
                max={250}
                value={heightCmInput}
                onChange={(e) => setHeightCmInput(e.target.value)}
                aria-label="Height cm"
                className="flex-1 min-h-[42px] px-3 rounded-xl bg-black/50 border border-[var(--border-strong)] font-mono text-sm text-[var(--text-primary)] focus:outline-none focus:border-[var(--accent)]"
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
                  className="min-h-[42px] px-3 rounded-xl bg-black/50 border border-[var(--border-strong)] font-mono text-sm text-[var(--text-primary)] focus:outline-none focus:border-[var(--accent)]"
                />
                <input
                  type="number"
                  min={0}
                  max={11}
                  value={inchesInput}
                  onChange={(e) => setInchesInput(e.target.value)}
                  aria-label="Height inches"
                  className="min-h-[42px] px-3 rounded-xl bg-black/50 border border-[var(--border-strong)] font-mono text-sm text-[var(--text-primary)] focus:outline-none focus:border-[var(--accent)]"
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
              className="flex-1 min-h-[42px] px-3 rounded-xl bg-black/50 border border-[var(--border-strong)] font-mono text-sm text-[var(--text-primary)] focus:outline-none focus:border-[var(--accent)]"
            />
            <button
              type="submit"
              className="btn-outline-accent min-h-[42px] px-3.5 rounded-xl text-xs font-semibold whitespace-nowrap"
            >
              Log
            </button>
          </div>
        </form>

        {/* Weight & BMI History */}
        {weightHistory.length > 0 && (
          <div className="pt-2 border-t border-[var(--border)] divide-y divide-[var(--border)] max-h-40 overflow-y-auto">
            {weightHistory.slice(0, 8).map((entry) => {
              const entryBmi =
                entry.bmi ?? calculateBMI(entry.weightKg, profile.heightCm);
              return (
                <div
                  key={entry.id}
                  className="py-2 flex items-center justify-between text-xs gap-2"
                >
                  <div className="min-w-0">
                    <span className="font-mono tabular-nums font-semibold text-[var(--text-primary)]">
                      {isImperial ? `${kgToLbs(entry.weightKg)} lbs` : `${entry.weightKg} kg`}
                    </span>
                    <span className="font-mono tabular-nums text-[var(--accent)] ml-2">
                      BMI {entryBmi.toFixed(1)}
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
                      className="min-h-[32px] min-w-[32px] flex items-center justify-center text-[var(--text-muted)] hover:text-[var(--danger)] shrink-0"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* 3. 4 Restrained Sleek Themes Selector */}
      <section className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] backdrop-blur-sm p-4">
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
                <span className="flex items-center gap-2 min-w-0">
                  <span
                    className="w-4 h-4 rounded-full shrink-0"
                    style={{
                      background: opt.swatchSecondary
                        ? `linear-gradient(135deg, ${opt.swatchPrimary} 50%, ${opt.swatchSecondary} 50%)`
                        : opt.swatchBg,
                      border: `2px solid ${opt.swatchPrimary}`,
                    }}
                  />
                  <span className="truncate">{opt.name}</span>
                </span>
                {active && <Check className="w-3.5 h-3.5 shrink-0" />}
              </button>
            );
          })}
        </div>
      </section>

      {/* 4. Restore Baseline Templates */}
      <section className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] backdrop-blur-sm p-4">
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

import { User } from 'firebase/auth';
import {
  Activity,
  BarChart3,
  Calendar,
  Check,
  Cloud,
  LogIn,
  LogOut,
  Palette,
  Ruler,
  Scale,
  Trash2,
} from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { BodyProfile, ThemeId, WeightEntry } from '../types/fitness';
import {
  calculateBMI,
  cmToFeetInches,
  feetInchesToCm,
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
}

type WeightChartRange = 'weeks' | 'months' | 'years';

interface WeightBarBucket {
  key: string;
  label: string;
  weightKg: number | null;
  count: number;
}

const THEME_OPTIONS: {
  id: ThemeId;
  name: string;
  swatchBg: string;
  swatchRing: string;
}[] = [
  {
    id: 'lime',
    name: 'Lime & Black',
    swatchBg: '#050505',
    swatchRing: '#A3E635',
  },
  {
    id: 'bluegreen',
    name: 'Blue & Black',
    swatchBg: '#04090F',
    swatchRing: '#38BDF8',
  },
  {
    id: 'silver',
    name: 'Silver & Black',
    swatchBg: '#060709',
    swatchRing: '#D4DCE8',
  },
  {
    id: 'bw',
    name: 'Black & White',
    swatchBg: '#000000',
    swatchRing: '#FFFFFF',
  },
];

const SHORT_MONTHS = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'May',
  'Jun',
  'Jul',
  'Aug',
  'Sep',
  'Oct',
  'Nov',
  'Dec',
];

function parseDateISO(dateISO: string): Date {
  const [y, m, d] = dateISO.split('-').map(Number);
  return new Date(y || 2026, (m || 1) - 1, d || 1);
}

function getMondayStart(d: Date): Date {
  const copy = new Date(d.getFullYear(), d.getMonth(), d.getDate());
  const day = copy.getDay();
  const diff = day === 0 ? -6 : 1 - day;
  copy.setDate(copy.getDate() + diff);
  return copy;
}

function toISODate(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

function buildWeightBuckets(
  entries: WeightEntry[],
  range: WeightChartRange
): WeightBarBucket[] {
  const now = new Date();
  // Entries are newest-first; sort oldest-first so the latest entry in a bucket wins cleanly
  const chronological = [...entries].sort(
    (a, b) => a.dateISO.localeCompare(b.dateISO) || a.id.localeCompare(b.id)
  );

  if (range === 'weeks') {
    const currentMonday = getMondayStart(now);
    const buckets: WeightBarBucket[] = [];
    for (let i = 5; i >= 0; i--) {
      const start = new Date(currentMonday);
      start.setDate(currentMonday.getDate() - i * 7);
      const end = new Date(start);
      end.setDate(start.getDate() + 6);
      const startISO = toISODate(start);
      const endISO = toISODate(end);

      const inBucket = chronological.filter(
        (e) => e.dateISO >= startISO && e.dateISO <= endISO
      );
      const avgWeight =
        inBucket.length > 0
          ? Math.round(
              (inBucket.reduce((sum, e) => sum + e.weightKg, 0) / inBucket.length) * 10
            ) / 10
          : null;

      buckets.push({
        key: startISO,
        label: i === 0 ? 'Now' : `${SHORT_MONTHS[start.getMonth()]} ${start.getDate()}`,
        weightKg: avgWeight,
        count: inBucket.length,
      });
    }
    return buckets;
  }

  if (range === 'months') {
    const buckets: WeightBarBucket[] = [];
    for (let i = 5; i >= 0; i--) {
      const target = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const prefix = `${target.getFullYear()}-${String(target.getMonth() + 1).padStart(2, '0')}`;
      const inBucket = chronological.filter((e) => e.dateISO.startsWith(prefix));
      const avgWeight =
        inBucket.length > 0
          ? Math.round(
              (inBucket.reduce((sum, e) => sum + e.weightKg, 0) / inBucket.length) * 10
            ) / 10
          : null;

      buckets.push({
        key: prefix,
        label: SHORT_MONTHS[target.getMonth()],
        weightKg: avgWeight,
        count: inBucket.length,
      });
    }
    return buckets;
  }

  // Years (last 5 years ending with current year)
  const currentYear = now.getFullYear();
  const buckets: WeightBarBucket[] = [];
  for (let i = 4; i >= 0; i--) {
    const year = currentYear - i;
    const prefix = `${year}-`;
    const inBucket = chronological.filter((e) => e.dateISO.startsWith(prefix));
    const avgWeight =
      inBucket.length > 0
        ? Math.round(
            (inBucket.reduce((sum, e) => sum + e.weightKg, 0) / inBucket.length) * 10
          ) / 10
        : null;

    buckets.push({
      key: String(year),
      label: String(year),
      weightKg: avgWeight,
      count: inBucket.length,
    });
  }
  return buckets;
}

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
}: SettingsViewProps) {
  const isImperial = profile.unitSystem === 'imperial';

  const [ageInput, setAgeInput] = useState(String(profile.age));
  const [heightCmInput, setHeightCmInput] = useState(String(profile.heightCm));
  const [feetInput, setFeetInput] = useState(String(cmToFeetInches(profile.heightCm).feet));
  const [inchesInput, setInchesInput] = useState(String(cmToFeetInches(profile.heightCm).inches));
  const [weightInput, setWeightInput] = useState(
    String(isImperial ? kgToLbs(profile.weightKg) : profile.weightKg)
  );
  const [chartRange, setChartRange] = useState<WeightChartRange>('weeks');
  const [notice, setNotice] = useState<string | null>(null);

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
      ? Math.max(
          100,
          Math.min(250, feetInchesToCm(Number(feetInput) || 5, Number(inchesInput) || 8))
        )
      : Math.max(100, Math.min(250, Math.round(Number(heightCmInput) || 175)));
    onUpdateProfile({ heightCm: cm });
    showNotice('Height saved');
  };

  const handleLogWeight = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = weightInput.replace(',', '.').trim();
    const num = parseFloat(cleaned);
    if (!Number.isFinite(num) || num <= 0) return;
    const kg = isImperial ? lbsToKg(num) : num;
    onLogWeight(Math.max(25, Math.min(300, kg)));
    showNotice(user ? 'Weight & BMI synced to your Google account' : 'Weight logged');
  };

  // Weight progression chart calculations
  const chartData = useMemo(() => {
    const buckets = buildWeightBuckets(weightHistory, chartRange);
    const populated = buckets
      .map((b) => b.weightKg)
      .filter((v): v is number => v !== null);

    const minKg = populated.length > 0 ? Math.min(...populated) : profile.weightKg;
    const maxKg = populated.length > 0 ? Math.max(...populated) : profile.weightKg;
    const spread = Math.max(2, maxKg - minKg);
    const floorKg = Math.max(0, minKg - spread * 0.45);
    const ceilKg = maxKg + spread * 0.25;

    const sortedHistory = [...weightHistory].sort(
      (a, b) =>
        parseDateISO(a.dateISO).getTime() - parseDateISO(b.dateISO).getTime() ||
        a.id.localeCompare(b.id)
    );
    const firstKg = sortedHistory[0]?.weightKg ?? profile.weightKg;
    const latestKg = sortedHistory[sortedHistory.length - 1]?.weightKg ?? profile.weightKg;
    const deltaKg = Math.round((latestKg - firstKg) * 10) / 10;

    return {
      buckets,
      minKg,
      maxKg,
      floorKg,
      ceilKg,
      deltaKg,
    };
  }, [weightHistory, chartRange, profile.weightKg]);

  const formatWeightVal = (kg: number) =>
    isImperial ? `${kgToLbs(kg)}` : `${Math.round(kg * 10) / 10}`;

  const formatSignedDelta = (deltaKg: number) => {
    const val = isImperial
      ? Math.round((deltaKg * 2.20462) * 10) / 10
      : Math.round(deltaKg * 10) / 10;
    const unit = isImperial ? 'lbs' : 'kg';
    if (val === 0) return `0.0 ${unit}`;
    return `${val > 0 ? '+' : ''}${val.toFixed(1)} ${unit}`;
  };

  const unitLabel = isImperial ? 'lbs' : 'kg';
  const latestEntry = weightHistory[0];

  return (
    <div className="space-y-4 pb-6">
      <div>
        <p className="text-xs font-medium text-[var(--text-muted)]">
          Google Sync · Body Metrics · Themes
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

      {/* 1. Google Account Login & Full Cloud Sync */}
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

            <p className="text-[11px] text-[var(--text-muted)] leading-relaxed">
              Your workout progression, customized splits, body metrics, and theme sync automatically.
            </p>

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
              Sign in with Google to save and sync your workout progression, customized splits,
              body metrics, and settings across sessions.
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

      {/* 2. Age, Height, Weight & Progression Diagram */}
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

        {/* Age (Plain text input, no incremental arrows) */}
        <div className="space-y-1.5">
          <label className="text-xs font-semibold text-[var(--text-secondary)] flex items-center gap-1.5">
            <Calendar className="w-3.5 h-3.5 text-[var(--accent)]" />
            Age (years)
          </label>
          <div className="flex items-center gap-2">
            <input
              type="text"
              inputMode="numeric"
              value={ageInput}
              onChange={(e) => setAgeInput(e.target.value.replace(/[^\d]/g, '').slice(0, 3))}
              placeholder="24"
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

        {/* Height (Plain text input, no incremental arrows) */}
        <div className="space-y-1.5">
          <label className="text-xs font-semibold text-[var(--text-secondary)] flex items-center gap-1.5">
            <Ruler className="w-3.5 h-3.5 text-[var(--accent)]" />
            Height ({isImperial ? 'ft / in' : 'cm'})
          </label>
          <div className="flex items-center gap-2">
            {!isImperial ? (
              <input
                type="text"
                inputMode="numeric"
                value={heightCmInput}
                onChange={(e) =>
                  setHeightCmInput(e.target.value.replace(/[^\d]/g, '').slice(0, 3))
                }
                placeholder="176"
                aria-label="Height cm"
                className="flex-1 min-h-[42px] px-3 rounded-xl bg-black/50 border border-[var(--border-strong)] font-mono text-sm text-[var(--text-primary)] focus:outline-none focus:border-[var(--accent)]"
              />
            ) : (
              <div className="flex-1 grid grid-cols-2 gap-2">
                <input
                  type="text"
                  inputMode="numeric"
                  value={feetInput}
                  onChange={(e) =>
                    setFeetInput(e.target.value.replace(/[^\d]/g, '').slice(0, 1))
                  }
                  placeholder="5"
                  aria-label="Height feet"
                  className="min-h-[42px] px-3 rounded-xl bg-black/50 border border-[var(--border-strong)] font-mono text-sm text-[var(--text-primary)] focus:outline-none focus:border-[var(--accent)]"
                />
                <input
                  type="text"
                  inputMode="numeric"
                  value={inchesInput}
                  onChange={(e) =>
                    setInchesInput(e.target.value.replace(/[^\d]/g, '').slice(0, 2))
                  }
                  placeholder="9"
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

        {/* Bodyweight (Plain typed input, no incremental counter) */}
        <form onSubmit={handleLogWeight} className="space-y-1.5">
          <label className="text-xs font-semibold text-[var(--text-secondary)] flex items-center gap-1.5">
            <Scale className="w-3.5 h-3.5 text-[var(--accent)]" />
            Bodyweight ({unitLabel})
          </label>
          <div className="flex items-center gap-2">
            <input
              type="text"
              inputMode="decimal"
              value={weightInput}
              onChange={(e) => {
                const v = e.target.value.replace(/[^0-9.]/g, '');
                const parts = v.split('.');
                const sanitized =
                  parts.length > 2 ? `${parts[0]}.${parts.slice(1).join('')}` : v;
                setWeightInput(sanitized.slice(0, 6));
              }}
              placeholder={isImperial ? '158.5' : '72.0'}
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

        {/* Weight Progression Bar Chart (Weeks / Months / Years) */}
        <div className="pt-3 border-t border-[var(--border)] space-y-3">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-1.5">
              <BarChart3 className="w-4 h-4 text-[var(--accent)]" />
              <p className="text-xs font-bold text-[var(--text-primary)]">
                Weight Progression
              </p>
            </div>

            <div className="grid grid-cols-3 gap-1">
              {(['weeks', 'months', 'years'] as WeightChartRange[]).map((range) => {
                const active = chartRange === range;
                return (
                  <button
                    key={range}
                    type="button"
                    onClick={() => setChartRange(range)}
                    className={`min-h-[30px] px-2.5 rounded-lg text-[11px] font-semibold capitalize ${
                      active ? 'btn-outline-solid' : 'btn-outline-neutral'
                    }`}
                  >
                    {range}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Summary Row */}
          <div className="grid grid-cols-3 gap-2">
            <div className="rounded-xl border border-[var(--border)] bg-black/45 px-2.5 py-2">
              <p className="text-[10px] uppercase tracking-wider text-[var(--text-muted)]">
                Current
              </p>
              <p className="font-mono tabular-nums text-xs font-bold text-[var(--text-primary)] mt-0.5">
                {formatWeightVal(profile.weightKg)} {unitLabel}
              </p>
            </div>
            <div className="rounded-xl border border-[var(--border)] bg-black/45 px-2.5 py-2">
              <p className="text-[10px] uppercase tracking-wider text-[var(--text-muted)]">
                Change
              </p>
              <p className="font-mono tabular-nums text-xs font-bold text-[var(--accent)] mt-0.5">
                {formatSignedDelta(chartData.deltaKg)}
              </p>
            </div>
            <div className="rounded-xl border border-[var(--border)] bg-black/45 px-2.5 py-2">
              <p className="text-[10px] uppercase tracking-wider text-[var(--text-muted)]">
                Range
              </p>
              <p className="font-mono tabular-nums text-xs font-bold text-[var(--text-primary)] mt-0.5">
                {formatWeightVal(chartData.minKg)}–{formatWeightVal(chartData.maxKg)}
              </p>
            </div>
          </div>

          {/* Bar Chart Diagram */}
          <div className="rounded-xl border border-[var(--border)] bg-black/55 p-3">
            <div className="h-36 flex items-end justify-between gap-2 pt-4">
              {chartData.buckets.map((bucket) => {
                const hasValue = bucket.weightKg !== null;
                const pct = hasValue
                  ? Math.max(
                      18,
                      Math.min(
                        100,
                        Math.round(
                          ((bucket.weightKg! - chartData.floorKg) /
                            Math.max(0.5, chartData.ceilKg - chartData.floorKg)) *
                            100
                        )
                      )
                    )
                  : 8;

                return (
                  <div
                    key={bucket.key}
                    className="flex-1 h-full flex flex-col items-center justify-end gap-1.5 min-w-0"
                  >
                    <span
                      className={`font-mono tabular-nums text-[10px] font-semibold leading-none ${
                        hasValue ? 'text-[var(--text-primary)]' : 'text-[var(--text-muted)] opacity-40'
                      }`}
                    >
                      {hasValue ? formatWeightVal(bucket.weightKg!) : '—'}
                    </span>

                    <div className="w-full flex-1 flex items-end justify-center">
                      <div
                        className={`w-full max-w-[30px] rounded-t-lg transition-all duration-300 ${
                          hasValue
                            ? 'border border-[var(--accent)]'
                            : 'border border-[var(--border)] bg-white/[0.03]'
                        }`}
                        style={{
                          height: `${pct}%`,
                          background: hasValue
                            ? 'linear-gradient(180deg, var(--accent) 0%, var(--accent-soft) 100%)'
                            : undefined,
                        }}
                      />
                    </div>

                    <span className="text-[10px] font-medium text-[var(--text-muted)] truncate max-w-full">
                      {bucket.label}
                    </span>
                  </div>
                );
              })}
            </div>

            {weightHistory.length > 1 && latestEntry && (
              <div className="mt-2.5 pt-2 border-t border-[var(--border)] flex items-center justify-between text-[11px] text-[var(--text-muted)]">
                <span>
                  {weightHistory.length} weigh-ins logged ({unitLabel})
                </span>
                <button
                  type="button"
                  onClick={() => onDeleteWeightEntry(latestEntry.id)}
                  className="inline-flex items-center gap-1 text-[var(--text-muted)] hover:text-[var(--danger)] font-medium"
                >
                  <Trash2 className="w-3 h-3" />
                  <span>Undo last</span>
                </button>
              </div>
            )}
          </div>
        </div>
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
                      backgroundColor: opt.swatchBg,
                      border: `2px solid ${opt.swatchRing}`,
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
    </div>
  );
}

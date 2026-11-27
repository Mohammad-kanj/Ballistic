import {
  Check,
  Droplets,
  Minus,
  Moon,
  Plus,
  RotateCcw,
  Ruler,
  Scale,
  Sun,
  Trash2,
} from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { ROUTINE_COACHING_TIPS } from '../data/workouts';
import { BodyProfile, WeightEntry } from '../types/fitness';
import {
  calculateBMI,
  cmToFeetInches,
  feetInchesToCm,
  formatShortDate,
  formatWeekdayShort,
  getBMICategory,
  getLastNDatesISO,
  getRecommendedWaterMl,
  getTodayISO,
  kgToLbs,
  lbsToKg,
  mlToOz,
} from '../utils/format';

interface BodyViewProps {
  profile: BodyProfile;
  weightHistory: WeightEntry[];
  waterByDate: Record<string, number>;
  theme: 'light' | 'dark';
  onToggleTheme: () => void;
  onAddWater: (deltaMl: number) => void;
  onUpdateProfile: (updates: Partial<BodyProfile>) => void;
  onLogWeight: (weightKg: number, note?: string) => void;
  onDeleteWeightEntry: (id: string) => void;
  onResetTemplates: () => void;
}

export function BodyView({
  profile,
  weightHistory,
  waterByDate,
  theme,
  onToggleTheme,
  onAddWater,
  onUpdateProfile,
  onLogWeight,
  onDeleteWeightEntry,
  onResetTemplates,
}: BodyViewProps) {
  const today = getTodayISO();
  const todayWaterMl = waterByDate[today] ?? 0;
  const waterPct = Math.min(
    100,
    Math.round((todayWaterMl / Math.max(1, profile.dailyWaterGoalMl)) * 100)
  );

  // Local editable fields for height, weight, water goal
  const isImperial = profile.unitSystem === 'imperial';
  const [heightCmInput, setHeightCmInput] = useState(String(profile.heightCm));
  const [feetInput, setFeetInput] = useState(String(cmToFeetInches(profile.heightCm).feet));
  const [inchesInput, setInchesInput] = useState(String(cmToFeetInches(profile.heightCm).inches));

  const [weightInput, setWeightInput] = useState(
    String(isImperial ? kgToLbs(profile.weightKg) : profile.weightKg)
  );
  const [weightNote, setWeightNote] = useState('');
  const [savedBanner, setSavedBanner] = useState<string | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);

  useEffect(() => {
    setHeightCmInput(String(profile.heightCm));
    const fi = cmToFeetInches(profile.heightCm);
    setFeetInput(String(fi.feet));
    setInchesInput(String(fi.inches));
    setWeightInput(String(profile.unitSystem === 'imperial' ? kgToLbs(profile.weightKg) : profile.weightKg));
  }, [profile.heightCm, profile.weightKg, profile.unitSystem]);

  const bmi = calculateBMI(profile.weightKg, profile.heightCm);
  const bmiLabel = getBMICategory(bmi);
  const recommendedWaterMl = getRecommendedWaterMl(profile.weightKg);

  const last7Days = useMemo(() => {
    return getLastNDatesISO(7).map((dateISO) => ({
      dateISO,
      label: formatWeekdayShort(dateISO),
      ml: waterByDate[dateISO] ?? 0,
    }));
  }, [waterByDate]);

  // Weight chart coordinates (oldest to newest)
  const chartPoints = useMemo(() => {
    const ordered = [...weightHistory].reverse().slice(-14);
    if (ordered.length === 0) return { ordered: [], min: 60, max: 80 };
    const values = ordered.map((e) => (isImperial ? kgToLbs(e.weightKg) : e.weightKg));
    const minVal = Math.min(...values);
    const maxVal = Math.max(...values);
    const pad = Math.max(1.5, (maxVal - minVal) * 0.25);
    return {
      ordered: ordered.map((e, i) => ({
        ...e,
        displayVal: values[i],
      })),
      min: minVal - pad,
      max: maxVal + pad,
    };
  }, [weightHistory, isImperial]);

  const showNotice = (msg: string) => {
    setSavedBanner(msg);
    window.setTimeout(() => setSavedBanner(null), 2400);
  };

  const handleSaveHeight = () => {
    const cm = isImperial
      ? feetInchesToCm(Number(feetInput) || 5, Number(inchesInput) || 8)
      : Math.max(120, Math.min(230, Math.round(Number(heightCmInput) || 175)));
    onUpdateProfile({ heightCm: cm });
    showNotice('Height updated');
  };

  const handleLogWeightSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const numeric = parseFloat(weightInput);
    if (!numeric || numeric <= 0) return;
    const kg = isImperial ? lbsToKg(numeric) : numeric;
    const clampedKg = Math.max(30, Math.min(250, kg));
    onLogWeight(clampedKg, weightNote);
    setWeightNote('');
    showNotice('Weight entry logged');
  };

  const ringRadius = 62;
  const ringCircumference = 2 * Math.PI * ringRadius;
  const ringOffset = ringCircumference * (1 - waterPct / 100);

  return (
    <div className="space-y-6 pb-10">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Hydration · Body Metrics · Calisthenics Coaching
          </p>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white mt-1">
            Body &amp; Hydration
          </h1>
        </div>

        {/* Unit System Segmented Switch */}
        <div className="inline-flex items-center p-1 rounded-xl bg-slate-200/70 dark:bg-slate-800 self-start sm:self-end">
          <button
            type="button"
            onClick={() => onUpdateProfile({ unitSystem: 'metric' })}
            className={`min-h-[36px] px-3.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${
              !isImperial
                ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-sm'
                : 'text-slate-600 dark:text-slate-400'
            }`}
          >
            Metric (kg / cm)
          </button>
          <button
            type="button"
            onClick={() => onUpdateProfile({ unitSystem: 'imperial' })}
            className={`min-h-[36px] px-3.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${
              isImperial
                ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-sm'
                : 'text-slate-600 dark:text-slate-400'
            }`}
          >
            Imperial (lbs / ft)
          </button>
        </div>
      </div>

      {savedBanner && (
        <div className="rounded-xl bg-emerald-600 text-white px-4 py-3 text-sm font-medium flex items-center gap-2">
          <Check className="w-4 h-4" />
          <span>{savedBanner}</span>
        </div>
      )}

      {/* Top 2-Column Grid: Daily Water Tracker + Height & Weight */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Hydration Tracker */}
        <section className="lg:col-span-6 bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-6">
          <div className="flex items-start justify-between gap-4">
            <div>
              <div className="flex items-center gap-2 text-xs font-semibold text-sky-600 dark:text-sky-400">
                <Droplets className="w-4 h-4" />
                <span>Daily Water Intake</span>
              </div>
              <h2 className="font-display text-xl font-bold text-slate-900 dark:text-white mt-1">
                Stay Hydrated
              </h2>
            </div>

            {/* Water Goal Stepper */}
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() =>
                  onUpdateProfile({
                    dailyWaterGoalMl: Math.max(1200, profile.dailyWaterGoalMl - 200),
                  })
                }
                aria-label="Decrease daily water goal"
                className="min-h-[36px] min-w-[36px] flex items-center justify-center rounded-lg border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300"
              >
                <Minus className="w-3.5 h-3.5" />
              </button>
              <span className="font-mono tabular-nums text-xs font-semibold text-slate-700 dark:text-slate-300 px-1.5">
                Goal {isImperial ? `${mlToOz(profile.dailyWaterGoalMl)}oz` : `${(profile.dailyWaterGoalMl / 1000).toFixed(1)}L`}
              </span>
              <button
                type="button"
                onClick={() =>
                  onUpdateProfile({
                    dailyWaterGoalMl: Math.min(5000, profile.dailyWaterGoalMl + 200),
                  })
                }
                aria-label="Increase daily water goal"
                className="min-h-[36px] min-w-[36px] flex items-center justify-center rounded-lg border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300"
              >
                <Plus className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {/* Ring & Quick Controls */}
          <div className="mt-6 flex flex-col sm:flex-row items-center gap-6">
            <div className="relative w-36 h-36 flex items-center justify-center shrink-0">
              <svg className="w-full h-full -rotate-90" viewBox="0 0 144 144">
                <circle
                  cx="72"
                  cy="72"
                  r={ringRadius}
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="10"
                  className="text-slate-100 dark:text-slate-800"
                />
                <circle
                  cx="72"
                  cy="72"
                  r={ringRadius}
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="10"
                  strokeLinecap="round"
                  strokeDasharray={ringCircumference}
                  strokeDashoffset={ringOffset}
                  className="text-sky-600 dark:text-sky-500 transition-all duration-300"
                />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                <span className="font-mono tabular-nums text-2xl font-bold text-slate-900 dark:text-white">
                  {waterPct}%
                </span>
                <span className="font-mono tabular-nums text-[11px] text-slate-500 dark:text-slate-400">
                  {isImperial
                    ? `${mlToOz(todayWaterMl)} oz`
                    : `${todayWaterMl} ml`}
                </span>
              </div>
            </div>

            <div className="flex-1 w-full space-y-2.5">
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => onAddWater(250)}
                  className="min-h-[46px] rounded-xl bg-sky-50 dark:bg-sky-950/40 border border-sky-200 dark:border-sky-900 text-sky-800 dark:text-sky-300 hover:bg-sky-100 dark:hover:bg-sky-950/70 font-mono tabular-nums text-xs font-semibold"
                >
                  +250 ml (Glass)
                </button>
                <button
                  type="button"
                  onClick={() => onAddWater(500)}
                  className="min-h-[46px] rounded-xl bg-sky-600 hover:bg-sky-700 text-white font-mono tabular-nums text-xs font-semibold"
                >
                  +500 ml (Bottle)
                </button>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => onAddWater(750)}
                  className="min-h-[42px] rounded-xl border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 font-mono tabular-nums text-xs font-semibold"
                >
                  +750 ml
                </button>
                <button
                  type="button"
                  onClick={() => onAddWater(-250)}
                  disabled={todayWaterMl === 0}
                  className="min-h-[42px] rounded-xl border border-slate-200 dark:border-slate-700 text-slate-500 dark:text-slate-400 disabled:opacity-40 hover:bg-slate-50 dark:hover:bg-slate-800 font-mono tabular-nums text-xs font-semibold"
                >
                  -250 ml
                </button>
              </div>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 pt-1">
                Suggested for your weight:{' '}
                <button
                  type="button"
                  onClick={() => {
                    onUpdateProfile({ dailyWaterGoalMl: recommendedWaterMl });
                    showNotice('Daily water goal updated to weight recommendation');
                  }}
                  className="font-semibold text-sky-700 dark:text-sky-400 hover:underline font-mono tabular-nums"
                >
                  {isImperial
                    ? `${mlToOz(recommendedWaterMl)} oz`
                    : `${(recommendedWaterMl / 1000).toFixed(1)} L`}
                </button>
              </p>
            </div>
          </div>

          {/* 7-Day Hydration Consistency Bars */}
          <div className="mt-6 pt-5 border-t border-slate-100 dark:border-slate-800">
            <p className="text-xs font-semibold text-slate-600 dark:text-slate-300 mb-3">
              Last 7 Days Hydration
            </p>
            <div className="grid grid-cols-7 gap-2 items-end h-24">
              {last7Days.map((day) => {
                const hPct = Math.max(
                  6,
                  Math.min(100, Math.round((day.ml / Math.max(1, profile.dailyWaterGoalMl)) * 100))
                );
                const hitGoal = day.ml >= profile.dailyWaterGoalMl;
                return (
                  <div key={day.dateISO} className="flex flex-col items-center h-full justify-end">
                    <div className="w-full flex-1 flex items-end justify-center">
                      <div
                        title={`${formatShortDate(day.dateISO)}: ${day.ml} ml`}
                        className={`w-full max-w-[28px] rounded-t-lg transition-all ${
                          hitGoal
                            ? 'bg-emerald-500'
                            : day.ml > 0
                            ? 'bg-sky-500'
                            : 'bg-slate-100 dark:bg-slate-800'
                        }`}
                        style={{ height: `${hPct}%` }}
                      />
                    </div>
                    <span className="text-[10px] font-medium text-slate-500 dark:text-slate-400 mt-1.5">
                      {day.label}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* Height, Weight & BMI Panel */}
        <section className="lg:col-span-6 bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-6 space-y-6">
          {/* Quick Body Stats Summary */}
          <div className="grid grid-cols-3 gap-3 pb-5 border-b border-slate-100 dark:border-slate-800">
            <div>
              <p className="text-xs text-slate-500 dark:text-slate-400">Height</p>
              <p className="font-mono tabular-nums text-lg sm:text-xl font-bold text-slate-900 dark:text-white mt-0.5">
                {isImperial
                  ? `${cmToFeetInches(profile.heightCm).feet}'${cmToFeetInches(profile.heightCm).inches}"`
                  : `${profile.heightCm} cm`}
              </p>
            </div>
            <div>
              <p className="text-xs text-slate-500 dark:text-slate-400">Weight</p>
              <p className="font-mono tabular-nums text-lg sm:text-xl font-bold text-slate-900 dark:text-white mt-0.5">
                {isImperial ? `${kgToLbs(profile.weightKg)} lb` : `${profile.weightKg} kg`}
              </p>
            </div>
            <div>
              <p className="text-xs text-slate-500 dark:text-slate-400">BMI</p>
              <p className="font-mono tabular-nums text-lg sm:text-xl font-bold text-slate-900 dark:text-white mt-0.5">
                {bmi}
              </p>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">{bmiLabel}</p>
            </div>
          </div>

          {/* Update Height */}
          <div className="space-y-2.5">
            <div className="flex items-center gap-2 text-xs font-semibold text-slate-700 dark:text-slate-300">
              <Ruler className="w-4 h-4 text-slate-500" />
              <span>Update Height</span>
            </div>
            <div className="flex items-center gap-2">
              {!isImperial ? (
                <div className="relative flex-1">
                  <input
                    type="number"
                    min={120}
                    max={230}
                    value={heightCmInput}
                    onChange={(e) => setHeightCmInput(e.target.value)}
                    aria-label="Height in centimeters"
                    className="w-full min-h-[44px] px-3.5 pr-12 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 font-mono tabular-nums text-sm text-slate-900 dark:text-white"
                  />
                  <span className="absolute right-3.5 top-1/2 -translate-y-1/2 text-xs text-slate-400">
                    cm
                  </span>
                </div>
              ) : (
                <div className="flex-1 grid grid-cols-2 gap-2">
                  <div className="relative">
                    <input
                      type="number"
                      min={4}
                      max={7}
                      value={feetInput}
                      onChange={(e) => setFeetInput(e.target.value)}
                      aria-label="Height feet"
                      className="w-full min-h-[44px] px-3.5 pr-9 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 font-mono tabular-nums text-sm text-slate-900 dark:text-white"
                    />
                    <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-slate-400">
                      ft
                    </span>
                  </div>
                  <div className="relative">
                    <input
                      type="number"
                      min={0}
                      max={11}
                      value={inchesInput}
                      onChange={(e) => setInchesInput(e.target.value)}
                      aria-label="Height inches"
                      className="w-full min-h-[44px] px-3.5 pr-9 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 font-mono tabular-nums text-sm text-slate-900 dark:text-white"
                    />
                    <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-slate-400">
                      in
                    </span>
                  </div>
                </div>
              )}
              <button
                type="button"
                onClick={handleSaveHeight}
                className="min-h-[44px] px-4 rounded-xl bg-slate-900 dark:bg-white text-white dark:text-slate-900 text-xs font-semibold whitespace-nowrap"
              >
                Save Height
              </button>
            </div>
          </div>

          {/* Log Weight Form */}
          <form onSubmit={handleLogWeightSubmit} className="space-y-2.5">
            <div className="flex items-center gap-2 text-xs font-semibold text-slate-700 dark:text-slate-300">
              <Scale className="w-4 h-4 text-slate-500" />
              <span>Log Body Weight</span>
            </div>
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
              <div className="relative sm:w-36">
                <input
                  type="number"
                  step="0.1"
                  value={weightInput}
                  onChange={(e) => setWeightInput(e.target.value)}
                  aria-label="Body weight"
                  className="w-full min-h-[44px] px-3.5 pr-12 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 font-mono tabular-nums text-sm text-slate-900 dark:text-white"
                />
                <span className="absolute right-3.5 top-1/2 -translate-y-1/2 text-xs text-slate-400">
                  {isImperial ? 'lbs' : 'kg'}
                </span>
              </div>
              <input
                type="text"
                value={weightNote}
                onChange={(e) => setWeightNote(e.target.value)}
                placeholder="Optional note (morning weigh-in)"
                className="flex-1 min-h-[44px] px-3.5 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-sm text-slate-900 dark:text-white placeholder:text-slate-400"
              />
              <button
                type="submit"
                className="min-h-[44px] px-4 rounded-xl bg-orange-600 hover:bg-orange-700 text-white text-xs font-semibold whitespace-nowrap"
              >
                Log Weight
              </button>
            </div>
          </form>

          {/* Weight Trend SVG + Recent Entries */}
          {chartPoints.ordered.length > 0 && (
            <div className="pt-4 border-t border-slate-100 dark:border-slate-800">
              <p className="text-xs font-semibold text-slate-600 dark:text-slate-300 mb-3">
                Weight History
              </p>

              {chartPoints.ordered.length >= 2 && (
                <div className="mb-4 rounded-2xl bg-slate-50 dark:bg-slate-950/60 p-3">
                  <svg viewBox="0 0 320 90" className="w-full h-24 overflow-visible">
                    <polyline
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2.5"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      className="text-orange-600 dark:text-orange-500"
                      points={chartPoints.ordered
                        .map((pt, idx) => {
                          const x =
                            (idx / Math.max(1, chartPoints.ordered.length - 1)) * 300 + 10;
                          const norm =
                            (pt.displayVal - chartPoints.min) /
                            Math.max(0.1, chartPoints.max - chartPoints.min);
                          const y = 78 - norm * 64;
                          return `${x},${y}`;
                        })
                        .join(' ')}
                    />
                    {chartPoints.ordered.map((pt, idx) => {
                      const x =
                        (idx / Math.max(1, chartPoints.ordered.length - 1)) * 300 + 10;
                      const norm =
                        (pt.displayVal - chartPoints.min) /
                        Math.max(0.1, chartPoints.max - chartPoints.min);
                      const y = 78 - norm * 64;
                      return (
                        <circle
                          key={pt.id}
                          cx={x}
                          cy={y}
                          r="3.5"
                          className="fill-orange-600 dark:fill-orange-400"
                        />
                      );
                    })}
                  </svg>
                </div>
              )}

              <div className="divide-y divide-slate-100 dark:divide-slate-800 max-h-44 overflow-y-auto">
                {weightHistory.slice(0, 8).map((entry) => (
                  <div
                    key={entry.id}
                    className="py-2.5 flex items-center justify-between gap-3 text-xs"
                  >
                    <div>
                      <span className="font-mono tabular-nums font-semibold text-slate-900 dark:text-white">
                        {isImperial
                          ? `${kgToLbs(entry.weightKg)} lbs`
                          : `${entry.weightKg} kg`}
                      </span>
                      <span className="text-slate-500 dark:text-slate-400 ml-2">
                        {formatShortDate(entry.dateISO)}
                        {entry.note ? ` · ${entry.note}` : ''}
                      </span>
                    </div>
                    {weightHistory.length > 1 && (
                      <button
                        type="button"
                        onClick={() => onDeleteWeightEntry(entry.id)}
                        aria-label="Delete weight entry"
                        className="min-h-[32px] min-w-[32px] flex items-center justify-center text-slate-400 hover:text-rose-600"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}
        </section>
      </div>

      {/* Routine Coaching Suggestions (Directly Answering User's Split Question) */}
      <section className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-6">
        <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
          Home Calisthenics Programming Notes
        </h2>
        <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
          Tailored for your Push / Pull / Legs / Upper split with a pull-up bar and daily abs
        </p>

        <div className="mt-5 grid grid-cols-1 md:grid-cols-2 gap-4">
          {ROUTINE_COACHING_TIPS.map((tip) => (
            <div
              key={tip.title}
              className="rounded-2xl bg-slate-50/80 dark:bg-slate-950/50 border border-slate-200/70 dark:border-slate-800 p-4"
            >
              <h3 className="font-display text-sm font-bold text-slate-900 dark:text-white">
                {tip.title}
              </h3>
              <p className="text-xs text-slate-600 dark:text-slate-300 mt-1.5 leading-relaxed">
                {tip.body}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Preferences & Baseline Reset */}
      <section className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onToggleTheme}
            className="min-h-[44px] px-4 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-800 dark:text-slate-200 flex items-center gap-2 hover:bg-slate-50 dark:hover:bg-slate-800"
          >
            {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            {theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
          </button>
        </div>

        <div>
          {!confirmReset ? (
            <button
              type="button"
              onClick={() => setConfirmReset(true)}
              className="min-h-[44px] px-4 rounded-xl text-xs font-medium text-slate-500 hover:text-rose-600 flex items-center gap-1.5"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Restore Default Workout Templates
            </button>
          ) : (
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setConfirmReset(false)}
                className="min-h-[40px] px-3 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-600 dark:text-slate-300"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  onResetTemplates();
                  setConfirmReset(false);
                  showNotice('Workout templates restored to baseline');
                }}
                className="min-h-[40px] px-3.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-semibold"
              >
                Confirm Restore
              </button>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}

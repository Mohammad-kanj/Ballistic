import {
  ArrowLeftRight,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Clock,
  Droplets,
  HeartPulse,
  Lock,
  Play,
  Plus,
  RotateCcw,
  ShieldCheck,
  SlidersHorizontal,
  Timer,
} from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { getExerciseById } from '../data/exercises';
import { SPLIT_ORDER } from '../data/workouts';
import { getResolvedPlannedExercise } from '../hooks/useFitnessStore';
import {
  ActiveSessionState,
  CompletedWorkout,
  Exercise,
  PlannedExercise,
  SplitId,
  WorkoutTemplate,
} from '../types/fitness';
import { playChime } from '../utils/audio';
import {
  formatSecondsClock,
  formatTargetLabel,
  getStartOfWeekISO,
  mlToOz,
} from '../utils/format';
import { EditExerciseSheet } from './EditExerciseSheet';
import { HoldTimerModal } from './HoldTimerModal';
import { SwapExerciseSheet } from './SwapExerciseSheet';

interface WorkoutViewProps {
  selectedSplit: SplitId;
  onSelectSplit: (split: SplitId) => void;
  templates: Record<SplitId, WorkoutTemplate>;
  absFinisher: PlannedExercise[];
  activeSession: ActiveSessionState | null;
  history: CompletedWorkout[];
  todayWaterMl: number;
  dailyWaterGoalMl: number;
  unitSystem: 'metric' | 'imperial';
  soundEnabled: boolean;
  onToggleIncludeAbs: (splitId: SplitId) => void;
  onMarkWarmupDone: (splitId: SplitId, done: boolean) => void;
  onToggleSet: (
    splitId: SplitId,
    uid: string,
    setIndex: number,
    totalSets: number,
    target: number,
    forceComplete?: boolean
  ) => void;
  onEditExercise: (
    splitId: SplitId,
    uid: string,
    isAbsItem: boolean,
    updates: { sets: number; target: number; restSeconds: number },
    scope: 'session' | 'template'
  ) => void;
  onSwapExercise: (
    splitId: SplitId,
    uid: string,
    isAbsItem: boolean,
    newExerciseId: string,
    scope: 'session' | 'template'
  ) => void;
  onRemoveExercise: (splitId: SplitId, uid: string, isAbsItem: boolean) => void;
  onFinishWorkout: (splitId: SplitId) => CompletedWorkout | null;
  onAddWater: (deltaMl: number) => void;
  onLaunchStretch: (routineId: string) => void;
  onGoToLibrary: () => void;
}

export function WorkoutView({
  selectedSplit,
  onSelectSplit,
  templates,
  absFinisher,
  activeSession,
  history,
  todayWaterMl,
  dailyWaterGoalMl,
  unitSystem,
  soundEnabled,
  onToggleIncludeAbs,
  onMarkWarmupDone,
  onToggleSet,
  onEditExercise,
  onSwapExercise,
  onRemoveExercise,
  onFinishWorkout,
  onAddWater,
  onLaunchStretch,
  onGoToLibrary,
}: WorkoutViewProps) {
  const template = templates[selectedSplit];
  const session =
    activeSession && activeSession.splitId === selectedSplit ? activeSession : null;
  const includeAbs = session ? session.includeAbs : true;
  const warmupDone = session?.warmupDone ?? false;

  const [expandedCueUid, setExpandedCueUid] = useState<string | null>(null);
  const [heroImgFailed, setHeroImgFailed] = useState(false);

  // Modals / Sheets
  const [editingTarget, setEditingTarget] = useState<{
    planned: PlannedExercise;
    exercise: Exercise;
    isAbs: boolean;
  } | null>(null);
  const [swappingTarget, setSwappingTarget] = useState<{
    uid: string;
    exercise: Exercise;
    isAbs: boolean;
  } | null>(null);
  const [holdTimerTarget, setHoldTimerTarget] = useState<{
    uid: string;
    exerciseName: string;
    setIndex: number;
    totalSets: number;
    targetSeconds: number;
    restSeconds: number;
  } | null>(null);

  // Rest Timer
  const [restSecondsLeft, setRestSecondsLeft] = useState<number>(0);
  const [restRunning, setRestRunning] = useState(false);

  // Post-completion banner
  const [justFinished, setJustFinished] = useState<CompletedWorkout | null>(null);

  useEffect(() => {
    setHeroImgFailed(false);
  }, [selectedSplit]);

  useEffect(() => {
    if (!restRunning) return;
    const id = window.setInterval(() => {
      setRestSecondsLeft((prev) => {
        if (prev <= 1) {
          playChime('complete', soundEnabled);
          setRestRunning(false);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [restRunning, soundEnabled]);

  const startRest = (seconds: number) => {
    setRestSecondsLeft(seconds);
    setRestRunning(true);
  };

  // Which splits have been completed this calendar week
  const completedThisWeek = useMemo(() => {
    const weekStart = getStartOfWeekISO();
    const set = new Set<SplitId>();
    for (const h of history) {
      if (h.dateISO >= weekStart) {
        set.add(h.splitId);
      }
    }
    return set;
  }, [history]);

  // Compute total sets & completed sets for currently viewed workout
  const workoutStats = useMemo(() => {
    const allItems = [
      ...template.exercises,
      ...(includeAbs ? absFinisher : []),
    ];
    let totalSets = 0;
    let doneSets = 0;
    for (const raw of allItems) {
      const resolved = getResolvedPlannedExercise(raw, session);
      totalSets += resolved.sets;
      const progress = session?.setsProgress[raw.uid] ?? [];
      doneSets += progress.filter((s) => s.completed).length;
    }
    return { totalSets, doneSets };
  }, [template.exercises, absFinisher, includeAbs, session]);

  const waterPct = Math.min(100, Math.round((todayWaterMl / Math.max(1, dailyWaterGoalMl)) * 100));

  const handleSetTap = (
    uid: string,
    setIndex: number,
    totalSets: number,
    target: number,
    restSeconds: number,
    currentlyDone: boolean
  ) => {
    onToggleSet(selectedSplit, uid, setIndex, totalSets, target);
    if (!currentlyDone) {
      playChime('tick', soundEnabled);
      startRest(restSeconds);
    }
  };

  const handleFinish = () => {
    const logged = onFinishWorkout(selectedSplit);
    if (logged) {
      playChime('complete', soundEnabled);
      setRestRunning(false);
      setRestSecondsLeft(0);
      setJustFinished(logged);
    }
  };

  const renderExerciseCard = (rawItem: PlannedExercise, index: number, isAbsItem: boolean) => {
    const resolved = getResolvedPlannedExercise(rawItem, session);
    const ex = getExerciseById(resolved.exerciseId);
    const isSwapped = Boolean(session?.overrides?.[rawItem.uid]?.exerciseId);
    const isTimed = ex.trackingType === 'seconds';
    const progressArr = session?.setsProgress[rawItem.uid] ?? [];
    const completedCount = progressArr.filter((s) => s.completed).length;
    const allDone = completedCount >= resolved.sets;
    const isCuesOpen = expandedCueUid === rawItem.uid;

    return (
      <article
        key={rawItem.uid}
        className={`rounded-2xl border bg-white dark:bg-slate-900 p-4 sm:p-5 transition-colors ${
          allDone
            ? 'border-emerald-300 dark:border-emerald-800/80'
            : 'border-slate-200 dark:border-slate-800'
        }`}
      >
        {/* Top Row: Title + Deliberate Swap & Edit Actions */}
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
              <span className="font-mono tabular-nums font-medium">
                {String(index + 1).padStart(2, '0')}
              </span>
              <span aria-hidden="true">·</span>
              <span>{ex.equipment}</span>
              <span aria-hidden="true">·</span>
              <span className="truncate">{ex.primaryMuscles.join(', ')}</span>
              {isSwapped && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="text-orange-600 dark:text-orange-400 font-medium">Swapped</span>
                </>
              )}
            </div>
            <h3 className="font-display text-lg font-bold text-slate-900 dark:text-white mt-0.5 leading-snug">
              {ex.name}
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 font-mono tabular-nums">
              {resolved.sets} sets × {formatTargetLabel(resolved.target, ex.trackingType)} · Rest{' '}
              {resolved.restSeconds}s
            </p>
          </div>

          {/* Deliberate Action Buttons (Swap + Locked Edit) */}
          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() =>
                setSwappingTarget({ uid: rawItem.uid, exercise: ex, isAbs: isAbsItem })
              }
              title="Swap with a substitute targeting the same muscles"
              className="min-h-[40px] px-2.5 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 text-xs font-semibold flex items-center gap-1.5 transition-colors whitespace-nowrap"
            >
              <ArrowLeftRight className="w-3.5 h-3.5" />
              <span>Swap</span>
            </button>

            <button
              type="button"
              onClick={() =>
                setEditingTarget({ planned: resolved, exercise: ex, isAbs: isAbsItem })
              }
              title="Unlock to edit sets, reps, or rest"
              className="min-h-[40px] px-2.5 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 text-xs font-semibold flex items-center gap-1.5 transition-colors whitespace-nowrap"
            >
              <SlidersHorizontal className="w-3.5 h-3.5" />
              <span>Edit</span>
            </button>
          </div>
        </div>

        {/* Locked, Accident-Proof Set Checklist */}
        <div className="mt-4 space-y-2">
          {Array.from({ length: resolved.sets }, (_, setIdx) => {
            const setState = progressArr[setIdx];
            const isDone = Boolean(setState?.completed);

            return (
              <div
                key={setIdx}
                className={`min-h-[52px] rounded-xl px-3.5 py-2 flex items-center justify-between gap-3 border transition-colors ${
                  isDone
                    ? 'bg-emerald-50/70 dark:bg-emerald-950/30 border-emerald-200 dark:border-emerald-900/70'
                    : 'bg-slate-50/80 dark:bg-slate-950/60 border-slate-200/70 dark:border-slate-800'
                }`}
              >
                <div className="flex items-center gap-3">
                  <span
                    className={`font-mono tabular-nums text-xs font-semibold w-12 ${
                      isDone
                        ? 'text-emerald-700 dark:text-emerald-400'
                        : 'text-slate-500 dark:text-slate-400'
                    }`}
                  >
                    Set {setIdx + 1}
                  </span>
                  <span
                    className={`font-mono tabular-nums text-sm font-semibold ${
                      isDone
                        ? 'text-emerald-900 dark:text-emerald-200 line-through decoration-emerald-500/50'
                        : 'text-slate-900 dark:text-white'
                    }`}
                  >
                    {formatTargetLabel(resolved.target, ex.trackingType)}
                  </span>
                </div>

                <div className="flex items-center gap-2">
                  {isTimed && !isDone && (
                    <button
                      type="button"
                      onClick={() =>
                        setHoldTimerTarget({
                          uid: rawItem.uid,
                          exerciseName: ex.name,
                          setIndex: setIdx,
                          totalSets: resolved.sets,
                          targetSeconds: resolved.target,
                          restSeconds: resolved.restSeconds,
                        })
                      }
                      className="min-h-[40px] px-3 rounded-lg bg-slate-900 dark:bg-white text-white dark:text-slate-900 text-xs font-semibold flex items-center gap-1.5 hover:opacity-90 transition-opacity whitespace-nowrap"
                    >
                      <Play className="w-3.5 h-3.5 fill-current" />
                      Timer
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={() =>
                      handleSetTap(
                        rawItem.uid,
                        setIdx,
                        resolved.sets,
                        resolved.target,
                        resolved.restSeconds,
                        isDone
                      )
                    }
                    aria-label={
                      isDone
                        ? `Undo set ${setIdx + 1} of ${ex.name}`
                        : `Complete set ${setIdx + 1} of ${ex.name}`
                    }
                    className={`min-h-[40px] min-w-[84px] px-3 rounded-lg text-xs font-semibold flex items-center justify-center gap-1.5 transition-all active:scale-[0.97] whitespace-nowrap ${
                      isDone
                        ? 'bg-emerald-600 text-white hover:bg-emerald-700'
                        : 'bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 text-slate-800 dark:text-slate-100 hover:border-orange-500 hover:text-orange-600 dark:hover:text-orange-400'
                    }`}
                  >
                    <Check className="w-4 h-4" />
                    <span>{isDone ? 'Done' : 'Complete'}</span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        {/* Collapsible Form & Safety Drawer */}
        <div className="mt-3 pt-2.5 border-t border-slate-100 dark:border-slate-800/80">
          <button
            type="button"
            onClick={() => setExpandedCueUid(isCuesOpen ? null : rawItem.uid)}
            className="min-h-[36px] text-xs font-medium text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200 flex items-center gap-1"
          >
            {isCuesOpen ? (
              <>
                Hide Form &amp; Safety <ChevronUp className="w-3.5 h-3.5" />
              </>
            ) : (
              <>
                Form Cues &amp; Joint Safety <ChevronDown className="w-3.5 h-3.5" />
              </>
            )}
          </button>

          {isCuesOpen && (
            <div className="mt-2.5 space-y-2 text-xs text-slate-600 dark:text-slate-300">
              <ul className="list-disc pl-4 space-y-1">
                {ex.formCues.map((c, idx) => (
                  <li key={idx}>{c}</li>
                ))}
              </ul>
              <p className="rounded-xl bg-emerald-50/70 dark:bg-emerald-950/30 border border-emerald-200/70 dark:border-emerald-900/60 p-2.5 text-emerald-900 dark:text-emerald-200">
                <strong className="font-semibold">Safety:</strong> {ex.safetyNote}
              </p>
            </div>
          )}
        </div>
      </article>
    );
  };

  return (
    <div className="space-y-6 pb-10">
      {/* Split Selector Strip (Weekly Push / Pull / Legs / Upper / Power) */}
      <div className="flex items-center justify-between gap-4">
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar py-0.5 flex-1">
          {SPLIT_ORDER.map((id) => {
            const tpl = templates[id];
            const isSelected = id === selectedSplit;
            const isDoneWeek = completedThisWeek.has(id);

            return (
              <button
                key={id}
                type="button"
                onClick={() => {
                  onSelectSplit(id);
                  setJustFinished(null);
                }}
                className={`min-h-[44px] px-4 rounded-xl text-xs font-semibold flex items-center gap-2 transition-colors whitespace-nowrap shrink-0 ${
                  isSelected
                    ? 'bg-slate-900 dark:bg-white text-white dark:text-slate-900'
                    : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:border-slate-300 dark:hover:border-slate-700'
                }`}
              >
                <span>{tpl.shortName}</span>
                {isDoneWeek && (
                  <CheckCircle2
                    className={`w-3.5 h-3.5 ${
                      isSelected
                        ? 'text-emerald-400 dark:text-emerald-600'
                        : 'text-emerald-600 dark:text-emerald-400'
                    }`}
                  />
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Just Finished Celebration Banner */}
      {justFinished && (
        <section className="rounded-3xl bg-emerald-600 text-white p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <p className="text-xs font-medium text-emerald-100">
              Workout Logged · {justFinished.durationMinutes} min
            </p>
            <h2 className="font-display text-2xl font-bold mt-0.5">
              {justFinished.splitName} Complete
            </h2>
            <p className="text-sm text-emerald-50 mt-1 font-mono tabular-nums">
              {justFinished.totalSets} sets · {justFinished.totalReps} reps
              {justFinished.totalHoldSeconds > 0
                ? ` · ${justFinished.totalHoldSeconds}s holds`
                : ''}
            </p>
          </div>
          <div className="flex items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => onLaunchStretch(template.recommendedStretchId)}
              className="min-h-[44px] px-4 rounded-xl bg-white text-emerald-800 font-semibold text-xs flex items-center gap-1.5 hover:bg-emerald-50 transition-colors whitespace-nowrap"
            >
              <HeartPulse className="w-4 h-4" />
              Cool-Down Stretch
            </button>
            <button
              type="button"
              onClick={() => setJustFinished(null)}
              className="min-h-[44px] px-3 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-medium"
            >
              Dismiss
            </button>
          </div>
        </section>
      )}

      {/* Main Responsive 2-Column Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Primary Workout Column */}
        <div className="lg:col-span-8 space-y-5">
          {/* Editorial Split Hero Card */}
          <section className="relative overflow-hidden rounded-3xl border border-slate-200 dark:border-slate-800 bg-slate-900 min-h-[195px] sm:min-h-[225px] flex items-end">
            {!heroImgFailed ? (
              <img
                src={template.heroImage}
                alt={`${template.name} home calisthenics environment`}
                referrerPolicy="no-referrer"
                onError={() => setHeroImgFailed(true)}
                className="absolute inset-0 w-full h-full object-cover"
              />
            ) : (
              <div className="absolute inset-0 bg-gradient-to-br from-slate-900 via-slate-800 to-orange-950" />
            )}
            <div className="absolute inset-0 bg-gradient-to-t from-slate-950/92 via-slate-950/50 to-slate-950/20" />

            <div className="relative z-10 w-full p-5 sm:p-7 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
              <div>
                <p className="text-xs font-medium text-orange-300">
                  {template.focusAreas} · ~{template.estimatedMinutes} min
                </p>
                <h1 className="font-display text-2xl sm:text-3xl font-bold text-white mt-1">
                  {template.name}
                </h1>
                <p className="text-sm text-slate-200 mt-1 max-w-lg">{template.subtitle}</p>
              </div>

              <div className="flex sm:flex-col items-center sm:items-end justify-between gap-2 shrink-0">
                <div className="text-right">
                  <p className="font-mono tabular-nums text-2xl font-bold text-white leading-none">
                    {workoutStats.doneSets}
                    <span className="text-slate-400 text-base">/{workoutStats.totalSets}</span>
                  </p>
                  <p className="text-xs text-slate-300 mt-1">Sets Completed</p>
                </div>
                <span className="inline-flex items-center gap-1.5 text-[11px] font-medium text-slate-200 bg-white/10 backdrop-blur-md px-2.5 py-1 rounded-lg">
                  <Lock className="w-3 h-3" />
                  Targets Locked
                </span>
              </div>
            </div>
          </section>

          {/* Compact Mobile Rest Timer Bar (Visible only when rest timer active on < lg) */}
          {restSecondsLeft > 0 && (
            <div className="lg:hidden rounded-2xl bg-slate-900 dark:bg-slate-800 text-white px-4 py-3 flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <Timer className="w-5 h-5 text-orange-400 shrink-0" />
                <div>
                  <p className="text-[11px] text-slate-300">Rest Timer</p>
                  <p className="font-mono tabular-nums text-lg font-bold leading-tight">
                    {formatSecondsClock(restSecondsLeft)}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setRestSecondsLeft((s) => s + 15)}
                  className="min-h-[40px] px-3 rounded-xl bg-white/10 hover:bg-white/20 text-xs font-semibold"
                >
                  +15s
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setRestRunning(false);
                    setRestSecondsLeft(0);
                  }}
                  className="min-h-[40px] px-3 rounded-xl bg-orange-600 hover:bg-orange-700 text-xs font-semibold"
                >
                  Skip
                </button>
              </div>
            </div>
          )}

          {/* Safety Warm-Up Row */}
          <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-start gap-3">
              <div
                className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
                  warmupDone
                    ? 'bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-400'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300'
                }`}
              >
                <ShieldCheck className="w-5 h-5" />
              </div>
              <div>
                <p className="text-sm font-semibold text-slate-900 dark:text-white">
                  Pre-Workout Joint Warm-up (5 min)
                </p>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  Wrists, shoulders, scapulae &amp; hips before your first working set.
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => onLaunchStretch('pre-warmup')}
                className="min-h-[40px] px-3.5 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-900 dark:text-white text-xs font-semibold whitespace-nowrap"
              >
                Guided Timer
              </button>
              <button
                type="button"
                onClick={() => onMarkWarmupDone(selectedSplit, !warmupDone)}
                className={`min-h-[40px] px-3.5 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-colors whitespace-nowrap ${
                  warmupDone
                    ? 'bg-emerald-600 text-white'
                    : 'border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200'
                }`}
              >
                <Check className="w-3.5 h-3.5" />
                {warmupDone ? 'Done' : 'Mark Done'}
              </button>
            </div>
          </div>

          {/* Main Split Exercises */}
          <div className="space-y-3.5">
            <div className="flex items-center justify-between px-1">
              <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
                Working Exercises
              </h2>
              <button
                type="button"
                onClick={onGoToLibrary}
                className="text-xs font-semibold text-orange-600 dark:text-orange-400 hover:underline flex items-center gap-1"
              >
                <Plus className="w-3.5 h-3.5" />
                Add from Library
              </button>
            </div>

            {template.exercises.map((item, idx) => renderExerciseCard(item, idx, false))}
          </div>

          {/* Attached Abs Finisher */}
          <div className="pt-2 space-y-3.5">
            <div className="flex items-center justify-between gap-3 px-1">
              <div>
                <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
                  Abs Finisher
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Attached to every workout · Tap Swap to rotate in Hanging Knee Raises
                </p>
              </div>
              <button
                type="button"
                onClick={() => onToggleIncludeAbs(selectedSplit)}
                className={`min-h-[40px] px-3.5 rounded-xl text-xs font-semibold transition-colors whitespace-nowrap ${
                  includeAbs
                    ? 'bg-slate-900 dark:bg-white text-white dark:text-slate-900'
                    : 'border border-slate-300 dark:border-slate-700 text-slate-600 dark:text-slate-300'
                }`}
              >
                {includeAbs ? 'Included' : 'Skipped Today'}
              </button>
            </div>

            {includeAbs && (
              <div className="space-y-3.5">
                {absFinisher.map((item, idx) =>
                  renderExerciseCard(item, template.exercises.length + idx, true)
                )}
              </div>
            )}
          </div>

          {/* Cool-Down Prompt & Primary Finish Action */}
          <section className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 sm:p-6 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                  Finish &amp; Recovery
                </p>
                <h3 className="font-display text-lg font-bold text-slate-900 dark:text-white mt-0.5">
                  {workoutStats.doneSets === 0
                    ? 'Check off sets as you train'
                    : `${workoutStats.doneSets} of ${workoutStats.totalSets} sets completed`}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => onLaunchStretch(template.recommendedStretchId)}
                className="min-h-[44px] px-4 rounded-xl border border-emerald-300 dark:border-emerald-800 text-emerald-800 dark:text-emerald-300 hover:bg-emerald-50 dark:hover:bg-emerald-950/40 text-xs font-semibold flex items-center justify-center gap-2 transition-colors whitespace-nowrap"
              >
                <HeartPulse className="w-4 h-4" />
                Open Post-{template.shortName} Stretch
              </button>
            </div>

            <button
              type="button"
              onClick={handleFinish}
              disabled={workoutStats.doneSets === 0}
              className="w-full min-h-[52px] rounded-2xl bg-orange-600 hover:bg-orange-700 disabled:bg-slate-200 dark:disabled:bg-slate-800 disabled:text-slate-400 dark:disabled:text-slate-500 text-white font-semibold text-sm flex items-center justify-center gap-2 transition-colors active:scale-[0.99]"
            >
              <CheckCircle2 className="w-4 h-4" />
              {workoutStats.doneSets === 0
                ? 'Complete at least 1 set to log workout'
                : `Finish & Log ${template.name}`}
            </button>
          </section>
        </div>

        {/* Right Sticky Companion Column (Rest Timer, Hydration Quick-Log, Split Tip) */}
        <aside className="lg:col-span-4 space-y-4 lg:sticky lg:top-20">
          {/* Rest Timer Card */}
          <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Clock className="w-4 h-4 text-orange-600 dark:text-orange-400" />
                <h2 className="font-display text-base font-bold text-slate-900 dark:text-white">
                  Rest Timer
                </h2>
              </div>
              {restSecondsLeft > 0 && (
                <button
                  type="button"
                  onClick={() => {
                    setRestRunning(false);
                    setRestSecondsLeft(0);
                  }}
                  className="text-xs font-medium text-slate-500 hover:text-slate-900 dark:hover:text-white flex items-center gap-1"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  Reset
                </button>
              )}
            </div>

            <div className="my-4 text-center">
              <p className="font-mono tabular-nums text-4xl font-bold text-slate-900 dark:text-white">
                {formatSecondsClock(restSecondsLeft)}
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                {restRunning
                  ? 'Resting between sets'
                  : 'Auto-starts when you check off a set'}
              </p>
            </div>

            <div className="grid grid-cols-3 gap-2">
              {[60, 90, 120].map((sec) => (
                <button
                  key={sec}
                  type="button"
                  onClick={() => startRest(sec)}
                  className="min-h-[42px] rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 font-mono tabular-nums text-xs font-semibold transition-colors"
                >
                  {sec}s
                </button>
              ))}
            </div>

            {restSecondsLeft > 0 && (
              <div className="mt-2.5 flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setRestRunning((r) => !r)}
                  className="flex-1 min-h-[42px] rounded-xl bg-slate-900 dark:bg-white text-white dark:text-slate-900 text-xs font-semibold"
                >
                  {restRunning ? 'Pause' : 'Resume'}
                </button>
                <button
                  type="button"
                  onClick={() => setRestSecondsLeft((s) => s + 15)}
                  className="min-h-[42px] px-3.5 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200"
                >
                  +15s
                </button>
              </div>
            )}
          </div>

          {/* Quick Daily Water Tracker */}
          <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Droplets className="w-4 h-4 text-sky-600 dark:text-sky-400" />
                <h2 className="font-display text-base font-bold text-slate-900 dark:text-white">
                  Today’s Water
                </h2>
              </div>
              <span className="font-mono tabular-nums text-xs font-semibold text-sky-700 dark:text-sky-400">
                {waterPct}%
              </span>
            </div>

            <div className="mt-3">
              <p className="font-mono tabular-nums text-2xl font-bold text-slate-900 dark:text-white">
                {unitSystem === 'imperial'
                  ? `${mlToOz(todayWaterMl)} oz`
                  : `${(todayWaterMl / 1000).toFixed(2)} L`}
                <span className="text-xs font-normal text-slate-500 dark:text-slate-400 ml-1.5">
                  /{' '}
                  {unitSystem === 'imperial'
                    ? `${mlToOz(dailyWaterGoalMl)} oz`
                    : `${(dailyWaterGoalMl / 1000).toFixed(1)} L`}
                </span>
              </p>

              <div className="mt-2.5 h-2.5 w-full rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                <div
                  className="h-full rounded-full bg-sky-600 dark:bg-sky-500 transition-all duration-300"
                  style={{ width: `${waterPct}%` }}
                />
              </div>
            </div>

            <div className="mt-4 grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => onAddWater(250)}
                className="min-h-[44px] rounded-xl bg-sky-50 dark:bg-sky-950/40 border border-sky-200 dark:border-sky-900 text-sky-800 dark:text-sky-300 hover:bg-sky-100 dark:hover:bg-sky-950/70 font-mono tabular-nums text-xs font-semibold transition-colors"
              >
                +250 ml
              </button>
              <button
                type="button"
                onClick={() => onAddWater(500)}
                className="min-h-[44px] rounded-xl bg-sky-600 hover:bg-sky-700 text-white font-mono tabular-nums text-xs font-semibold transition-colors"
              >
                +500 ml
              </button>
            </div>
          </div>

          {/* Tailored Coaching Tip for Selected Split */}
          <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-5">
            <p className="text-xs font-semibold text-orange-600 dark:text-orange-400">
              {template.shortName} Day Strategy
            </p>
            <p className="text-sm text-slate-700 dark:text-slate-300 mt-1.5 leading-relaxed">
              {template.coachingTip}
            </p>
          </div>
        </aside>
      </div>

      {/* Deliberate Edit Sheet */}
      <EditExerciseSheet
        open={Boolean(editingTarget)}
        planned={editingTarget?.planned ?? null}
        exercise={editingTarget?.exercise ?? null}
        onClose={() => setEditingTarget(null)}
        onSave={(updates, scope) => {
          if (!editingTarget) return;
          onEditExercise(
            selectedSplit,
            editingTarget.planned.uid,
            editingTarget.isAbs,
            updates,
            scope
          );
        }}
        onRemove={
          editingTarget
            ? () =>
                onRemoveExercise(
                  selectedSplit,
                  editingTarget.planned.uid,
                  editingTarget.isAbs
                )
            : undefined
        }
      />

      {/* Substitute Exercise Sheet */}
      <SwapExerciseSheet
        open={Boolean(swappingTarget)}
        currentExercise={swappingTarget?.exercise ?? null}
        onClose={() => setSwappingTarget(null)}
        onSelectSubstitute={(newExId, scope) => {
          if (!swappingTarget) return;
          onSwapExercise(
            selectedSplit,
            swappingTarget.uid,
            swappingTarget.isAbs,
            newExId,
            scope
          );
        }}
      />

      {/* Timed Hold Modal */}
      <HoldTimerModal
        open={Boolean(holdTimerTarget)}
        exerciseName={holdTimerTarget?.exerciseName ?? ''}
        setNumber={(holdTimerTarget?.setIndex ?? 0) + 1}
        targetSeconds={holdTimerTarget?.targetSeconds ?? 30}
        soundEnabled={soundEnabled}
        onClose={() => setHoldTimerTarget(null)}
        onCompleteSet={() => {
          if (!holdTimerTarget) return;
          onToggleSet(
            selectedSplit,
            holdTimerTarget.uid,
            holdTimerTarget.setIndex,
            holdTimerTarget.totalSets,
            holdTimerTarget.targetSeconds,
            true
          );
          startRest(holdTimerTarget.restSeconds);
        }}
      />
    </div>
  );
}

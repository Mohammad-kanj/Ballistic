import {
  ArrowLeftRight,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  HeartPulse,
  Lock,
  Play,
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
} from '../utils/format';
import { EditExerciseSheet } from './EditExerciseSheet';
import { HoldTimerModal } from './HoldTimerModal';
import { MuscleDiagram } from './MuscleDiagram';
import { SwapExerciseSheet } from './SwapExerciseSheet';

const MAX_REST_SECONDS = 180;

interface WorkoutViewProps {
  selectedSplit: SplitId;
  onSelectSplit: (split: SplitId) => void;
  templates: Record<SplitId, WorkoutTemplate>;
  absFinisher: PlannedExercise[];
  activeSession: ActiveSessionState | null;
  history: CompletedWorkout[];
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
    updates: {
      sets: number;
      target: number;
      restSeconds: number;
      bandTension?: string;
    },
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
  onLaunchStretch: (routineId: string) => void;
}

export function WorkoutView({
  selectedSplit,
  onSelectSplit,
  templates,
  absFinisher,
  activeSession,
  history,
  onToggleIncludeAbs,
  onMarkWarmupDone,
  onToggleSet,
  onEditExercise,
  onSwapExercise,
  onRemoveExercise,
  onFinishWorkout,
  onLaunchStretch,
}: WorkoutViewProps) {
  const template = templates[selectedSplit];
  const session =
    activeSession && activeSession.splitId === selectedSplit ? activeSession : null;
  const includeAbs = session ? session.includeAbs : true;
  const warmupDone = session?.warmupDone ?? false;

  // Stacked accordion: exercises start collapsed underneath each other; press an exercise to open its sets
  const [openExerciseUid, setOpenExerciseUid] = useState<string | null>(null);
  const [expandedCueUid, setExpandedCueUid] = useState<string | null>(null);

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

  // Rest timer (capped strictly at 180s)
  const [restSecondsLeft, setRestSecondsLeft] = useState<number>(0);
  const [restRunning, setRestRunning] = useState(false);

  // Completion banner
  const [justFinished, setJustFinished] = useState<CompletedWorkout | null>(null);

  useEffect(() => {
    if (!restRunning) return;
    const id = window.setInterval(() => {
      setRestSecondsLeft((prev) => {
        if (prev <= 1) {
          playChime('complete', true);
          setRestRunning(false);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [restRunning]);

  const startRest = (seconds: number) => {
    setRestSecondsLeft(Math.min(MAX_REST_SECONDS, Math.max(15, seconds)));
    setRestRunning(true);
  };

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

  const bestByExercise = useMemo(() => {
    const map: Record<string, number> = {};
    for (const wk of history) {
      for (const ex of wk.exercises) {
        map[ex.exerciseId] = Math.max(map[ex.exerciseId] ?? 0, ex.bestSet);
      }
    }
    return map;
  }, [history]);

  const workoutStats = useMemo(() => {
    const allItems = [...template.exercises, ...(includeAbs ? absFinisher : [])];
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
      playChime('tick', true);
      startRest(restSeconds);
    }
  };

  const handleFinish = () => {
    const logged = onFinishWorkout(selectedSplit);
    if (logged) {
      playChime('complete', true);
      setRestRunning(false);
      setRestSecondsLeft(0);
      setOpenExerciseUid(null);
      setJustFinished(logged);
    }
  };

  const renderExerciseRow = (rawItem: PlannedExercise, index: number, isAbsItem: boolean) => {
    const resolved = getResolvedPlannedExercise(rawItem, session);
    const ex = getExerciseById(resolved.exerciseId);
    const isSwapped = Boolean(session?.overrides?.[rawItem.uid]?.exerciseId);
    const isTimed = ex.trackingType === 'seconds';
    const progressArr = session?.setsProgress[rawItem.uid] ?? [];
    const completedCount = progressArr.filter((s) => s.completed).length;
    const allDone = completedCount >= resolved.sets;
    const isOpen = openExerciseUid === rawItem.uid;
    const isDetailsOpen = expandedCueUid === rawItem.uid;
    const prevBest = bestByExercise[ex.id];

    return (
      <article
        key={rawItem.uid}
        className={`rounded-2xl border transition-colors backdrop-blur-sm ${
          allDone
            ? 'border-[var(--accent)] bg-[var(--surface)]'
            : isOpen
            ? 'border-[var(--border-strong)] bg-[var(--surface)]'
            : 'border-[var(--border)] bg-[var(--surface)]'
        }`}
      >
        {/* Compact Stacked Exercise Row — Tap to Reveal Sets */}
        <button
          type="button"
          onClick={() => {
            setOpenExerciseUid(isOpen ? null : rawItem.uid);
            if (isOpen && expandedCueUid === rawItem.uid) {
              setExpandedCueUid(null);
            }
          }}
          aria-expanded={isOpen}
          className="w-full text-left px-4 py-3.5 flex items-center justify-between gap-3 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] rounded-2xl"
        >
          <div className="flex items-center gap-3 min-w-0">
            <span
              className={`w-8 h-8 rounded-xl border flex items-center justify-center font-mono tabular-nums text-xs font-bold shrink-0 ${
                allDone
                  ? 'border-[var(--accent)] bg-[var(--accent)] text-[var(--on-accent)]'
                  : isOpen
                  ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)]'
                  : 'border-[var(--border-strong)] text-[var(--text-muted)]'
              }`}
            >
              {allDone ? <Check className="w-4 h-4" /> : String(index + 1).padStart(2, '0')}
            </span>

            <div className="min-w-0">
              <h3 className="font-display text-base font-bold text-[var(--text-primary)] leading-snug truncate">
                {ex.name}
              </h3>
              <p className="text-[11px] text-[var(--text-muted)] truncate mt-0.5">
                {ex.primaryMuscles.join(', ')} ·{' '}
                <span className="font-mono tabular-nums text-[var(--text-secondary)]">
                  {resolved.sets}×{formatTargetLabel(resolved.target, ex.trackingType)}
                </span>
                {ex.supportsBand && resolved.bandTension ? ` · ${resolved.bandTension}` : ''}
                {isSwapped ? ' · Swapped' : ''}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <span
              className={`font-mono tabular-nums text-xs font-semibold ${
                allDone ? 'text-[var(--accent)]' : 'text-[var(--text-secondary)]'
              }`}
            >
              {completedCount}/{resolved.sets}
            </span>
            {isOpen ? (
              <ChevronUp className="w-4 h-4 text-[var(--accent)]" />
            ) : (
              <ChevronDown className="w-4 h-4 text-[var(--text-muted)]" />
            )}
          </div>
        </button>

        {/* Expanded Panel: Action Controls + Locked Sets + High-Def Muscle Diagram */}
        {isOpen && (
          <div className="px-4 pb-4 pt-1 border-t border-[var(--border)] space-y-3">
            {/* Sub-header & Swap / Edit Outlined Actions */}
            <div className="flex items-center justify-between gap-2 pt-2">
              <div className="min-w-0">
                <p className="text-[11px] text-[var(--text-muted)]">
                  {ex.equipment} · Rest{' '}
                  <span className="font-mono tabular-nums text-[var(--text-secondary)]">
                    {resolved.restSeconds}s
                  </span>
                </p>
                {prevBest !== undefined && (
                  <p className="text-[11px] text-[var(--accent)] font-medium mt-0.5">
                    Best: {formatTargetLabel(prevBest, ex.trackingType)}
                  </p>
                )}
              </div>

              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  onClick={() =>
                    setSwappingTarget({ uid: rawItem.uid, exercise: ex, isAbs: isAbsItem })
                  }
                  className="btn-outline-neutral min-h-[36px] px-2.5 rounded-xl text-xs font-semibold flex items-center gap-1 whitespace-nowrap"
                >
                  <ArrowLeftRight className="w-3.5 h-3.5" />
                  <span>Swap</span>
                </button>

                <button
                  type="button"
                  onClick={() =>
                    setEditingTarget({ planned: resolved, exercise: ex, isAbs: isAbsItem })
                  }
                  className="btn-outline-neutral min-h-[36px] px-2.5 rounded-xl text-xs font-semibold flex items-center gap-1 whitespace-nowrap"
                >
                  <SlidersHorizontal className="w-3.5 h-3.5" />
                  <span>Edit</span>
                </button>
              </div>
            </div>

            {/* Locked Sets Checklist */}
            <div className="space-y-2">
              {Array.from({ length: resolved.sets }, (_, setIdx) => {
                const setState = progressArr[setIdx];
                const isDone = Boolean(setState?.completed);

                return (
                  <div
                    key={setIdx}
                    className={`min-h-[50px] rounded-xl px-3 py-1.5 flex items-center justify-between gap-2 border transition-colors ${
                      isDone
                        ? 'border-[var(--accent)] bg-[var(--accent-soft)]'
                        : 'border-[var(--border)] bg-black/45'
                    }`}
                  >
                    <div className="flex items-center gap-2.5">
                      <span
                        className={`font-mono tabular-nums text-xs font-semibold w-11 ${
                          isDone ? 'text-[var(--accent)]' : 'text-[var(--text-muted)]'
                        }`}
                      >
                        Set {setIdx + 1}
                      </span>
                      <span
                        className={`font-mono tabular-nums text-sm font-semibold ${
                          isDone
                            ? 'text-[var(--accent)] line-through opacity-85'
                            : 'text-[var(--text-primary)]'
                        }`}
                      >
                        {formatTargetLabel(resolved.target, ex.trackingType)}
                      </span>
                    </div>

                    <div className="flex items-center gap-1.5">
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
                          className="btn-outline-neutral min-h-[38px] px-2.5 rounded-lg text-xs font-semibold flex items-center gap-1 whitespace-nowrap"
                        >
                          <Play className="w-3 h-3 fill-current" />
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
                        aria-label={isDone ? `Undo set ${setIdx + 1}` : `Complete set ${setIdx + 1}`}
                        aria-pressed={isDone}
                        className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 ${
                          isDone ? 'btn-outline-solid' : 'btn-outline-accent'
                        }`}
                      >
                        <Check className="w-4 h-4 stroke-[2.6]" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Muscle Diagram & Form Toggle */}
            <div className="pt-1">
              <button
                type="button"
                onClick={() => setExpandedCueUid(isDetailsOpen ? null : rawItem.uid)}
                className="btn-outline-neutral w-full min-h-[38px] px-3 rounded-xl text-xs font-semibold flex items-center justify-between"
              >
                <span>Muscles Targeted &amp; Correct Form</span>
                {isDetailsOpen ? (
                  <ChevronUp className="w-4 h-4 text-[var(--accent)]" />
                ) : (
                  <ChevronDown className="w-4 h-4 text-[var(--text-muted)]" />
                )}
              </button>

              {isDetailsOpen && (
                <div className="mt-3 space-y-3">
                  <MuscleDiagram
                    primaryMuscles={ex.primaryMuscles}
                    secondaryMuscles={ex.secondaryMuscles}
                  />

                  <div className="space-y-1.5 text-xs">
                    <p className="font-semibold text-[var(--text-primary)]">
                      How to Perform Correctly
                    </p>
                    <ul className="list-disc pl-4 space-y-1 text-[var(--text-secondary)] leading-relaxed">
                      {ex.formCues.map((c, idx) => (
                        <li key={idx}>{c}</li>
                      ))}
                    </ul>
                  </div>

                  <p className="rounded-xl border border-[var(--border)] bg-black/50 p-2.5 text-xs text-[var(--text-secondary)]">
                    <strong className="text-[var(--accent)]">Tip:</strong> {ex.safetyNote}
                  </p>
                </div>
              )}
            </div>
          </div>
        )}
      </article>
    );
  };

  return (
    <div className="space-y-4 pb-6">
      {/* 4-Split Outlined Selector (Push, Pull, Legs, Upper) */}
      <div className="grid grid-cols-4 gap-2">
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
                setOpenExerciseUid(null);
                setExpandedCueUid(null);
                setJustFinished(null);
              }}
              className={`min-h-[44px] px-2 rounded-xl text-xs font-semibold flex items-center justify-center gap-1 whitespace-nowrap ${
                isSelected ? 'btn-outline-solid' : 'btn-outline-neutral'
              }`}
            >
              <span>{tpl.shortName}</span>
              {isDoneWeek && <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />}
            </button>
          );
        })}
      </div>

      {/* Compact Clean Workout Header (No featured image, no estimated duration) */}
      <section className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] backdrop-blur-sm p-4">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-xs font-medium text-[var(--accent)]">
              {template.focusAreas}
            </p>
            <h1 className="font-display text-2xl font-bold text-[var(--text-primary)] mt-0.5">
              {template.name}
            </h1>
            <p className="text-xs text-[var(--text-secondary)] mt-0.5">
              {template.subtitle}
            </p>
          </div>
          <div className="text-right shrink-0">
            <p className="font-mono tabular-nums text-xl font-bold text-[var(--text-primary)] leading-none">
              {workoutStats.doneSets}
              <span className="text-sm text-[var(--text-muted)]">
                /{workoutStats.totalSets}
              </span>
            </p>
            <p className="text-[11px] text-[var(--text-muted)] mt-1 inline-flex items-center gap-1">
              <Lock className="w-3 h-3" />
              Locked
            </p>
          </div>
        </div>

        <p className="mt-3 pt-3 border-t border-[var(--border)] text-xs text-[var(--text-secondary)] leading-relaxed">
          {template.coachingTip}
        </p>
      </section>

      {/* Completion Banner */}
      {justFinished && (
        <section className="rounded-2xl border border-[var(--accent)] bg-[var(--accent-soft)] backdrop-blur-sm p-4 space-y-3">
          <div>
            <p className="text-xs font-semibold text-[var(--accent)]">Session Logged</p>
            <h2 className="font-display text-xl font-bold text-[var(--text-primary)] mt-0.5">
              {justFinished.splitName} Complete
            </h2>
            <p className="text-xs font-mono tabular-nums text-[var(--text-secondary)] mt-1">
              {justFinished.totalSets} sets · {justFinished.totalReps} reps
              {justFinished.totalHoldSeconds > 0
                ? ` · ${justFinished.totalHoldSeconds}s holds`
                : ''}
            </p>
          </div>
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => onLaunchStretch('post-workout')}
              className="btn-outline-solid min-h-[42px] px-3 rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5"
            >
              <HeartPulse className="w-4 h-4" />
              Post-Workout Stretch
            </button>
            <button
              type="button"
              onClick={() => setJustFinished(null)}
              className="btn-outline-neutral min-h-[42px] px-3 rounded-xl text-xs font-semibold"
            >
              Dismiss
            </button>
          </div>
        </section>
      )}

      {/* Compact Rest Timer Bar (Max 180s) */}
      <section className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] backdrop-blur-sm px-3.5 py-3 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <Timer className="w-4 h-4 text-[var(--accent)] shrink-0" />
          <span className="font-mono tabular-nums text-base font-bold text-[var(--text-primary)]">
            {formatSecondsClock(restSecondsLeft)}
          </span>
          <span className="text-[11px] text-[var(--text-muted)] truncate">
            {restRunning ? 'Resting' : 'Rest Timer'}
          </span>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          {restSecondsLeft > 0 ? (
            <>
              <button
                type="button"
                disabled={restSecondsLeft >= MAX_REST_SECONDS}
                onClick={() =>
                  setRestSecondsLeft((s) => Math.min(MAX_REST_SECONDS, s + 15))
                }
                className="btn-outline-neutral min-h-[36px] px-2.5 rounded-lg font-mono text-xs font-semibold disabled:opacity-35"
              >
                +15s
              </button>
              <button
                type="button"
                onClick={() => {
                  setRestRunning(false);
                  setRestSecondsLeft(0);
                }}
                aria-label="Reset rest timer"
                className="btn-outline-accent min-h-[36px] px-2.5 rounded-lg text-xs font-semibold flex items-center gap-1"
              >
                <RotateCcw className="w-3 h-3" />
                Skip
              </button>
            </>
          ) : (
            [60, 90, 120].map((sec) => (
              <button
                key={sec}
                type="button"
                onClick={() => startRest(sec)}
                className="btn-outline-neutral min-h-[36px] px-2.5 rounded-lg font-mono tabular-nums text-xs font-semibold"
              >
                {sec}s
              </button>
            ))
          )}
        </div>
      </section>

      {/* Pre-Workout Joint Warm-up (No duration text) */}
      <section className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] backdrop-blur-sm p-3.5 flex items-center justify-between gap-2.5">
        <div className="flex items-center gap-2.5 min-w-0">
          <ShieldCheck
            className={`w-5 h-5 shrink-0 ${
              warmupDone ? 'text-[var(--accent)]' : 'text-[var(--text-muted)]'
            }`}
          />
          <div className="min-w-0">
            <p className="text-xs font-bold text-[var(--text-primary)] truncate">
              Pre-Workout Joint Warm-up
            </p>
            <p className="text-[11px] text-[var(--text-muted)] truncate">
              Wrists, shoulders &amp; hips safety prep
            </p>
          </div>
        </div>
        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={() => onLaunchStretch('pre-warmup')}
            className="btn-outline-neutral min-h-[38px] px-2.5 rounded-xl text-xs font-semibold"
          >
            Start
          </button>
          <button
            type="button"
            onClick={() => onMarkWarmupDone(selectedSplit, !warmupDone)}
            className={`min-h-[38px] px-2.5 rounded-xl text-xs font-semibold flex items-center gap-1 ${
              warmupDone ? 'btn-outline-solid' : 'btn-outline-accent'
            }`}
          >
            <Check className="w-3.5 h-3.5" />
            {warmupDone ? 'Done' : 'Check'}
          </button>
        </div>
      </section>

      {/* Main Split Exercises — Stacked List (Press to open sets) */}
      <div className="space-y-2.5">
        <div className="flex items-center justify-between px-0.5">
          <h2 className="font-display text-base font-bold text-[var(--text-primary)]">
            Working Exercises
          </h2>
          <span className="text-[11px] text-[var(--text-muted)]">Tap a move to open sets</span>
        </div>

        <div className="space-y-2">
          {template.exercises.map((item, idx) => renderExerciseRow(item, idx, false))}
        </div>
      </div>

      {/* Attached Abs Finisher — Stacked List */}
      <div className="pt-1 space-y-2.5">
        <div className="flex items-center justify-between gap-2 px-0.5">
          <div>
            <h2 className="font-display text-base font-bold text-[var(--text-primary)]">
              Abs Finisher
            </h2>
            <p className="text-[11px] text-[var(--text-muted)]">
              Paired with every workout · Tap to open sets
            </p>
          </div>
          <button
            type="button"
            onClick={() => onToggleIncludeAbs(selectedSplit)}
            className={`min-h-[38px] px-3 rounded-xl text-xs font-semibold whitespace-nowrap ${
              includeAbs ? 'btn-outline-solid' : 'btn-outline-neutral'
            }`}
          >
            {includeAbs ? 'Included' : 'Skipped'}
          </button>
        </div>

        {includeAbs && (
          <div className="space-y-2">
            {absFinisher.map((item, idx) =>
              renderExerciseRow(item, template.exercises.length + idx, true)
            )}
          </div>
        )}
      </div>

      {/* Finish & Post-Workout Stretch Footer */}
      <section className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] backdrop-blur-sm p-4 space-y-2.5">
        <button
          type="button"
          onClick={handleFinish}
          disabled={workoutStats.doneSets === 0}
          className="btn-outline-solid w-full min-h-[50px] rounded-xl font-semibold text-sm flex items-center justify-center gap-2 disabled:opacity-35"
        >
          <CheckCircle2 className="w-4 h-4" />
          {workoutStats.doneSets === 0
            ? 'Complete at least 1 set to log'
            : `Finish & Log ${template.name} (${workoutStats.doneSets}/${workoutStats.totalSets})`}
        </button>

        <button
          type="button"
          onClick={() => onLaunchStretch('post-workout')}
          className="btn-outline-neutral w-full min-h-[44px] rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5"
        >
          <HeartPulse className="w-4 h-4 text-[var(--accent)]" />
          Open Post-Workout Cool-down
        </button>
      </section>

      {/* Modals & Sheets */}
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

      <HoldTimerModal
        open={Boolean(holdTimerTarget)}
        exerciseName={holdTimerTarget?.exerciseName ?? ''}
        setNumber={(holdTimerTarget?.setIndex ?? 0) + 1}
        targetSeconds={holdTimerTarget?.targetSeconds ?? 30}
        soundEnabled={true}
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

import {
  Award,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Dumbbell,
  Flame,
  TrendingUp,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import { getExerciseById } from '../data/exercises';
import { SPLIT_ORDER } from '../data/workouts';
import {
  CompletedWorkout,
  MuscleGroup,
  SplitId,
  WorkoutTemplate,
} from '../types/fitness';
import {
  formatShortDate,
  formatTargetLabel,
  getStartOfWeekISO,
} from '../utils/format';

interface ProgressViewProps {
  history: CompletedWorkout[];
  templates: Record<SplitId, WorkoutTemplate>;
  stretchCompletedDates: string[];
  onStartSplit: (splitId: SplitId) => void;
}

const ALL_MUSCLES: MuscleGroup[] = [
  'Chest',
  'Back',
  'Shoulders',
  'Rear Delts',
  'Biceps',
  'Triceps',
  'Quads',
  'Hamstrings',
  'Glutes',
  'Calves',
  'Core',
  'Forearms',
];

export function ProgressView({
  history,
  templates,
  stretchCompletedDates,
  onStartSplit,
}: ProgressViewProps) {
  const [expandedSessionId, setExpandedSessionId] = useState<string | null>(null);
  const weekStart = getStartOfWeekISO();

  const stats = useMemo(() => {
    const thisWeekWorkouts = history.filter((w) => w.dateISO >= weekStart);
    const completedSplitsThisWeek = new Set<SplitId>(
      thisWeekWorkouts.map((w) => w.splitId)
    );
    const totalReps = history.reduce((sum, w) => sum + w.totalReps, 0);
    const totalHoldSeconds = history.reduce((sum, w) => sum + w.totalHoldSeconds, 0);
    const totalSets = history.reduce((sum, w) => sum + w.totalSets, 0);

    const weeklyMuscleSets: Record<MuscleGroup, number> = Object.fromEntries(
      ALL_MUSCLES.map((m) => [m, 0])
    ) as Record<MuscleGroup, number>;

    for (const wk of thisWeekWorkouts) {
      for (const ex of wk.exercises) {
        for (const m of ex.primaryMuscles) {
          weeklyMuscleSets[m] = (weeklyMuscleSets[m] ?? 0) + ex.setsCompleted;
        }
      }
    }

    const pbMap: Record<
      string,
      {
        exerciseId: string;
        name: string;
        trackingType: 'reps' | 'seconds';
        bestSet: number;
        totalVolume: number;
        sessionsCount: number;
        lastDateISO: string;
        bandTension?: string;
      }
    > = {};

    for (const wk of history) {
      for (const ex of wk.exercises) {
        const current = pbMap[ex.exerciseId];
        if (!current) {
          pbMap[ex.exerciseId] = {
            exerciseId: ex.exerciseId,
            name: ex.exerciseName,
            trackingType: ex.trackingType,
            bestSet: ex.bestSet,
            totalVolume: ex.totalVolume,
            sessionsCount: 1,
            lastDateISO: wk.dateISO,
            bandTension: ex.bandTension,
          };
        } else {
          current.bestSet = Math.max(current.bestSet, ex.bestSet);
          current.totalVolume += ex.totalVolume;
          current.sessionsCount += 1;
          if (wk.dateISO > current.lastDateISO) {
            current.lastDateISO = wk.dateISO;
            current.bandTension = ex.bandTension;
          }
        }
      }
    }

    const personalBests = Object.values(pbMap).sort(
      (a, b) => b.sessionsCount - a.sessionsCount || b.totalVolume - a.totalVolume
    );

    const plannedMuscleCoverage: Record<MuscleGroup, number> = Object.fromEntries(
      ALL_MUSCLES.map((m) => [m, 0])
    ) as Record<MuscleGroup, number>;

    SPLIT_ORDER.forEach((sid) => {
      templates[sid].exercises.forEach((item) => {
        const ex = getExerciseById(item.exerciseId);
        ex.primaryMuscles.forEach((m) => {
          plannedMuscleCoverage[m] = (plannedMuscleCoverage[m] ?? 0) + item.sets;
        });
      });
    });
    plannedMuscleCoverage.Core += 12;

    return {
      thisWeekCount: thisWeekWorkouts.length,
      completedSplitsThisWeek,
      totalReps,
      totalHoldSeconds,
      totalSets,
      weeklyMuscleSets,
      plannedMuscleCoverage,
      personalBests,
    };
  }, [history, weekStart, templates]);

  return (
    <div className="space-y-4 pb-6">
      <div>
        <p className="text-xs font-medium text-[var(--text-muted)]">
          Progressive Overload · Weekly Split Volume
        </p>
        <h1 className="font-display text-2xl font-bold text-[var(--text-primary)] mt-0.5">
          Progression So Far
        </h1>
      </div>

      {/* 2x2 Compact Mobile KPI Grid */}
      <section className="grid grid-cols-2 gap-2.5">
        <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] backdrop-blur-sm p-4">
          <div className="flex items-center gap-1.5 text-xs text-[var(--text-muted)]">
            <Flame className="w-3.5 h-3.5 text-[var(--accent)]" />
            <span>Sessions</span>
          </div>
          <p className="font-mono tabular-nums text-2xl font-bold text-[var(--text-primary)] mt-1.5">
            {history.length}
          </p>
          <p className="text-[11px] text-[var(--text-muted)] mt-0.5">
            {stats.thisWeekCount} this week
          </p>
        </div>

        <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] backdrop-blur-sm p-4">
          <div className="flex items-center gap-1.5 text-xs text-[var(--text-muted)]">
            <Dumbbell className="w-3.5 h-3.5 text-[var(--accent)]" />
            <span>Total Reps</span>
          </div>
          <p className="font-mono tabular-nums text-2xl font-bold text-[var(--text-primary)] mt-1.5">
            {stats.totalReps.toLocaleString()}
          </p>
          <p className="text-[11px] text-[var(--text-muted)] mt-0.5">
            {stats.totalSets} sets logged
          </p>
        </div>

        <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] backdrop-blur-sm p-4">
          <div className="flex items-center gap-1.5 text-xs text-[var(--text-muted)]">
            <TrendingUp className="w-3.5 h-3.5 text-[var(--accent)]" />
            <span>Hold Volume</span>
          </div>
          <p className="font-mono tabular-nums text-2xl font-bold text-[var(--text-primary)] mt-1.5">
            {stats.totalHoldSeconds}s
          </p>
          <p className="text-[11px] text-[var(--text-muted)] mt-0.5">
            Hangs &amp; hollow holds
          </p>
        </div>

        <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] backdrop-blur-sm p-4">
          <div className="flex items-center gap-1.5 text-xs text-[var(--text-muted)]">
            <CheckCircle2 className="w-3.5 h-3.5 text-[var(--accent)]" />
            <span>Mobility</span>
          </div>
          <p className="font-mono tabular-nums text-2xl font-bold text-[var(--text-primary)] mt-1.5">
            {stretchCompletedDates.length}
          </p>
          <p className="text-[11px] text-[var(--text-muted)] mt-0.5">
            Stretch days done
          </p>
        </div>
      </section>

      {/* Weekly 4-Day Split Checklist */}
      <section className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] backdrop-blur-sm p-4">
        <div className="flex items-center justify-between mb-3">
          <h2 className="font-display text-base font-bold text-[var(--text-primary)]">
            This Week’s Split
          </h2>
          <span className="font-mono tabular-nums text-xs font-semibold text-[var(--accent)]">
            {stats.completedSplitsThisWeek.size} / 4
          </span>
        </div>

        <div className="grid grid-cols-2 gap-2">
          {SPLIT_ORDER.map((sid) => {
            const tpl = templates[sid];
            const done = stats.completedSplitsThisWeek.has(sid);
            return (
              <button
                key={sid}
                type="button"
                onClick={() => onStartSplit(sid)}
                className={`min-h-[56px] p-3 rounded-xl text-left flex items-center justify-between ${
                  done ? 'btn-outline-solid' : 'btn-outline-neutral'
                }`}
              >
                <div>
                  <p className="font-display text-sm font-bold">{tpl.shortName}</p>
                  <p className="text-[11px] opacity-80">
                    {done ? 'Completed' : 'Tap to train'}
                  </p>
                </div>
                <CheckCircle2 className="w-4 h-4 shrink-0" />
              </button>
            );
          })}
        </div>
      </section>

      {/* Personal Bests */}
      <section className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] backdrop-blur-sm p-4">
        <div className="flex items-center gap-2 mb-3">
          <Award className="w-4 h-4 text-[var(--accent)]" />
          <h2 className="font-display text-base font-bold text-[var(--text-primary)]">
            Exercise Records
          </h2>
        </div>

        {stats.personalBests.length === 0 ? (
          <div className="rounded-xl border border-dashed border-[var(--border-strong)] p-6 text-center">
            <p className="text-sm font-semibold text-[var(--text-primary)]">
              No completed sets logged yet
            </p>
            <p className="text-xs text-[var(--text-muted)] mt-1">
              Log your first workout to track rep records across every split.
            </p>
            <button
              type="button"
              onClick={() => onStartSplit('push')}
              className="btn-outline-accent mt-3.5 min-h-[42px] px-4 rounded-xl text-xs font-semibold"
            >
              Start Push Day
            </button>
          </div>
        ) : (
          <div className="divide-y divide-[var(--border)]">
            {stats.personalBests.slice(0, 12).map((pb) => {
              const nextTarget =
                pb.trackingType === 'seconds'
                  ? Math.min(180, pb.bestSet + 5)
                  : Math.min(30, pb.bestSet + 1);
              return (
                <div
                  key={pb.exerciseId}
                  className="py-2.5 flex items-center justify-between gap-2 text-xs"
                >
                  <div className="min-w-0">
                    <p className="font-semibold text-[var(--text-primary)] truncate">
                      {pb.name}
                    </p>
                    <p className="text-[11px] text-[var(--text-muted)]">
                      Last {formatShortDate(pb.lastDateISO)}
                      {pb.bandTension ? ` · ${pb.bandTension}` : ''}
                    </p>
                  </div>
                  <div className="text-right shrink-0">
                    <p className="font-mono tabular-nums font-bold text-[var(--accent)]">
                      Best: {formatTargetLabel(pb.bestSet, pb.trackingType)}
                    </p>
                    <p className="font-mono tabular-nums text-[11px] text-[var(--text-muted)]">
                      Next: {formatTargetLabel(nextTarget, pb.trackingType)}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Weekly Muscle Coverage */}
      <section className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] backdrop-blur-sm p-4">
        <h2 className="font-display text-base font-bold text-[var(--text-primary)]">
          Muscle Group Sets This Week
        </h2>
        <p className="text-xs text-[var(--text-muted)] mt-0.5 mb-4">
          Completed sets vs. your Push / Pull / Legs / Upper target
        </p>

        <div className="space-y-2.5">
          {ALL_MUSCLES.map((muscle) => {
            const done = stats.weeklyMuscleSets[muscle] ?? 0;
            const target = Math.max(3, stats.plannedMuscleCoverage[muscle] ?? 6);
            const pct = Math.min(100, Math.round((done / target) * 100));

            return (
              <div key={muscle}>
                <div className="flex items-center justify-between text-xs mb-1">
                  <span className="font-medium text-[var(--text-primary)]">{muscle}</span>
                  <span className="font-mono tabular-nums text-[var(--text-muted)]">
                    {done} / {target} sets
                  </span>
                </div>
                <div className="h-2 rounded-full bg-black/50 border border-[var(--border)] overflow-hidden">
                  <div
                    className="h-full rounded-full transition-all duration-300"
                    style={{
                      width: `${pct}%`,
                      backgroundColor: 'var(--accent)',
                    }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Completed Sessions Log (No duration label) */}
      <section className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] backdrop-blur-sm p-4">
        <h2 className="font-display text-base font-bold text-[var(--text-primary)] mb-2">
          Session History
        </h2>

        {history.length === 0 ? (
          <p className="text-xs text-[var(--text-muted)]">
            Completed workouts will appear here with full set and rep breakdowns.
          </p>
        ) : (
          <div className="divide-y divide-[var(--border)]">
            {history.map((wk) => {
              const open = expandedSessionId === wk.id;
              return (
                <div key={wk.id} className="py-3 first:pt-1 last:pb-0">
                  <button
                    type="button"
                    onClick={() => setExpandedSessionId(open ? null : wk.id)}
                    className="w-full text-left flex items-center justify-between gap-2"
                  >
                    <div>
                      <p className="text-sm font-bold text-[var(--text-primary)]">
                        {wk.splitName}
                      </p>
                      <p className="text-xs text-[var(--text-muted)] font-mono tabular-nums mt-0.5">
                        {formatShortDate(wk.dateISO)} · {wk.totalSets} sets · {wk.totalReps} reps
                      </p>
                    </div>
                    {open ? (
                      <ChevronUp className="w-4 h-4 text-[var(--accent)] shrink-0" />
                    ) : (
                      <ChevronDown className="w-4 h-4 text-[var(--text-muted)] shrink-0" />
                    )}
                  </button>

                  {open && (
                    <div className="mt-2.5 pt-2.5 border-t border-[var(--border)] space-y-1.5">
                      {wk.exercises.map((ex) => (
                        <div
                          key={ex.exerciseId}
                          className="flex items-center justify-between text-xs text-[var(--text-secondary)]"
                        >
                          <span className="truncate pr-2">{ex.exerciseName}</span>
                          <span className="font-mono tabular-nums text-[var(--text-primary)] shrink-0">
                            {ex.setsCompleted}× ·{' '}
                            {ex.trackingType === 'seconds'
                              ? `${ex.totalVolume}s`
                              : `${ex.totalVolume} reps`}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}

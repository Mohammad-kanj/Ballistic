import {
  Award,
  CalendarDays,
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

    // Weekly sets per muscle group (from completed workouts this week)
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

    // Exercise Personal Bests & Total Volume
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
          };
        } else {
          current.bestSet = Math.max(current.bestSet, ex.bestSet);
          current.totalVolume += ex.totalVolume;
          current.sessionsCount += 1;
          if (wk.dateISO > current.lastDateISO) {
            current.lastDateISO = wk.dateISO;
          }
        }
      }
    }

    const personalBests = Object.values(pbMap).sort(
      (a, b) => b.sessionsCount - a.sessionsCount || b.totalVolume - a.totalVolume
    );

    // Planned weekly sets across the core 4 splits (Push, Pull, Legs, Upper) to show full-body coverage
    const plannedMuscleCoverage: Record<MuscleGroup, number> = Object.fromEntries(
      ALL_MUSCLES.map((m) => [m, 0])
    ) as Record<MuscleGroup, number>;

    (['push', 'pull', 'legs', 'upper'] as SplitId[]).forEach((sid) => {
      templates[sid].exercises.forEach((item) => {
        const ex = getExerciseById(item.exerciseId);
        ex.primaryMuscles.forEach((m) => {
          plannedMuscleCoverage[m] = (plannedMuscleCoverage[m] ?? 0) + item.sets;
        });
      });
    });
    // Abs done across 4 workouts (~9 sets × 4 = 36, or 12 working sets per core group)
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
    <div className="space-y-6 pb-10">
      <div>
        <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
          Training Progression &amp; Weekly Split Balance
        </p>
        <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white mt-1">
          Progression So Far
        </h1>
      </div>

      {/* Top 4 KPI Summary Strip */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-4 sm:p-5">
          <div className="flex items-center gap-2 text-xs font-medium text-slate-500 dark:text-slate-400">
            <Flame className="w-4 h-4 text-orange-600 dark:text-orange-400" />
            <span>Workouts Logged</span>
          </div>
          <p className="font-mono tabular-nums text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white mt-2">
            {history.length}
          </p>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            {stats.thisWeekCount} completed this week
          </p>
        </div>

        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-4 sm:p-5">
          <div className="flex items-center gap-2 text-xs font-medium text-slate-500 dark:text-slate-400">
            <Dumbbell className="w-4 h-4 text-slate-700 dark:text-slate-300" />
            <span>Total Reps</span>
          </div>
          <p className="font-mono tabular-nums text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white mt-2">
            {stats.totalReps.toLocaleString()}
          </p>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Across {stats.totalSets} working sets
          </p>
        </div>

        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-4 sm:p-5">
          <div className="flex items-center gap-2 text-xs font-medium text-slate-500 dark:text-slate-400">
            <TrendingUp className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
            <span>Isometric Holds</span>
          </div>
          <p className="font-mono tabular-nums text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white mt-2">
            {stats.totalHoldSeconds}s
          </p>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Dead hangs &amp; hollow holds
          </p>
        </div>

        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-4 sm:p-5">
          <div className="flex items-center gap-2 text-xs font-medium text-slate-500 dark:text-slate-400">
            <CalendarDays className="w-4 h-4 text-sky-600 dark:text-sky-400" />
            <span>Mobility Days</span>
          </div>
          <p className="font-mono tabular-nums text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white mt-2">
            {stretchCompletedDates.length}
          </p>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Warm-up &amp; stretch logs
          </p>
        </div>
      </section>

      {/* Weekly Once-a-Week Split Checklist */}
      <section className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-5 sm:p-6">
        <div className="flex items-center justify-between gap-4">
          <div>
            <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
              This Week’s Split Checklist
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Hit each core split once a week · Tap any workout to launch it now
            </p>
          </div>
          <span className="font-mono tabular-nums text-xs font-semibold text-slate-700 dark:text-slate-300">
            {stats.completedSplitsThisWeek.size} / 4 core days
          </span>
        </div>

        <div className="mt-4 grid grid-cols-2 sm:grid-cols-5 gap-2.5">
          {SPLIT_ORDER.map((sid) => {
            const tpl = templates[sid];
            const done = stats.completedSplitsThisWeek.has(sid);
            return (
              <button
                key={sid}
                type="button"
                onClick={() => onStartSplit(sid)}
                className={`p-3.5 rounded-2xl border text-left transition-colors ${
                  done
                    ? 'bg-emerald-50/70 dark:bg-emerald-950/30 border-emerald-300 dark:border-emerald-800'
                    : 'bg-slate-50/70 dark:bg-slate-950/40 border-slate-200 dark:border-slate-800 hover:border-orange-400 dark:hover:border-orange-500'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="font-display text-sm font-bold text-slate-900 dark:text-white">
                    {tpl.shortName}
                  </span>
                  <CheckCircle2
                    className={`w-4 h-4 ${
                      done
                        ? 'text-emerald-600 dark:text-emerald-400'
                        : 'text-slate-300 dark:text-slate-700'
                    }`}
                  />
                </div>
                <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1 truncate">
                  {done ? 'Completed' : sid === 'conditioning' ? 'Optional bonus' : 'Scheduled'}
                </p>
              </button>
            );
          })}
        </div>
      </section>

      {/* 2-Column Muscle Coverage + Personal Bests */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Muscle Group Balance */}
        <section className="lg:col-span-5 bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-5 sm:p-6">
          <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
            Full-Body Muscle Coverage
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Weekly completed sets vs. your Push/Pull/Legs/Upper target sets
          </p>

          <div className="mt-5 space-y-3">
            {ALL_MUSCLES.map((muscle) => {
              const done = stats.weeklyMuscleSets[muscle] ?? 0;
              const target = Math.max(3, stats.plannedMuscleCoverage[muscle] ?? 6);
              const pct = Math.min(100, Math.round((done / target) * 100));

              return (
                <div key={muscle}>
                  <div className="flex items-center justify-between text-xs mb-1">
                    <span className="font-medium text-slate-800 dark:text-slate-200">
                      {muscle}
                    </span>
                    <span className="font-mono tabular-nums text-slate-500 dark:text-slate-400">
                      {done} / {target} sets
                    </span>
                  </div>
                  <div className="h-2 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-300 ${
                        pct >= 100
                          ? 'bg-emerald-600 dark:bg-emerald-500'
                          : 'bg-orange-600 dark:bg-orange-500'
                      }`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* Personal Bests & Workout History */}
        <div className="lg:col-span-7 space-y-6">
          {/* Exercise Personal Bests */}
          <section className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-5 sm:p-6">
            <div className="flex items-center gap-2">
              <Award className="w-4 h-4 text-orange-600 dark:text-orange-400" />
              <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
                Exercise Personal Bests
              </h2>
            </div>

            {stats.personalBests.length === 0 ? (
              <div className="mt-4 py-8 text-center rounded-2xl bg-slate-50 dark:bg-slate-950/40 border border-dashed border-slate-200 dark:border-slate-800 px-4">
                <p className="text-sm font-semibold text-slate-900 dark:text-white">
                  No completed sets logged yet
                </p>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                  Finish your first workout on the Today tab to start tracking rep and hold personal records.
                </p>
                <button
                  type="button"
                  onClick={() => onStartSplit('push')}
                  className="mt-4 min-h-[42px] px-4 rounded-xl bg-orange-600 hover:bg-orange-700 text-white text-xs font-semibold"
                >
                  Start Push Day
                </button>
              </div>
            ) : (
              <div className="mt-4 overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-slate-200 dark:border-slate-800 text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                      <th className="py-2 pr-3">Exercise</th>
                      <th className="py-2 px-3 text-right">Best Set</th>
                      <th className="py-2 px-3 text-right">Total Logged</th>
                      <th className="py-2 pl-3 text-right">Last Done</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80 text-xs">
                    {stats.personalBests.slice(0, 12).map((pb) => (
                      <tr key={pb.exerciseId}>
                        <td className="py-3 pr-3 font-medium text-slate-900 dark:text-white">
                          {pb.name}
                        </td>
                        <td className="py-3 px-3 text-right font-mono tabular-nums font-semibold text-orange-600 dark:text-orange-400">
                          {formatTargetLabel(pb.bestSet, pb.trackingType)}
                        </td>
                        <td className="py-3 px-3 text-right font-mono tabular-nums text-slate-700 dark:text-slate-300">
                          {pb.trackingType === 'seconds'
                            ? `${pb.totalVolume}s`
                            : `${pb.totalVolume} reps`}
                        </td>
                        <td className="py-3 pl-3 text-right text-slate-500 dark:text-slate-400 whitespace-nowrap">
                          {formatShortDate(pb.lastDateISO)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>

          {/* Session History Log */}
          <section className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-5 sm:p-6">
            <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
              Completed Sessions
            </h2>

            {history.length === 0 ? (
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-2">
                Your completed workouts will appear here with full set and rep breakdowns.
              </p>
            ) : (
              <div className="mt-4 divide-y divide-slate-100 dark:divide-slate-800">
                {history.map((wk) => {
                  const open = expandedSessionId === wk.id;
                  return (
                    <div key={wk.id} className="py-3.5 first:pt-0 last:pb-0">
                      <button
                        type="button"
                        onClick={() => setExpandedSessionId(open ? null : wk.id)}
                        className="w-full text-left flex items-center justify-between gap-3"
                      >
                        <div>
                          <p className="text-sm font-bold text-slate-900 dark:text-white">
                            {wk.splitName}
                          </p>
                          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 font-mono tabular-nums">
                            {formatShortDate(wk.dateISO)} · {wk.durationMinutes} min · {wk.totalSets}{' '}
                            sets · {wk.totalReps} reps
                            {wk.totalHoldSeconds > 0 ? ` · ${wk.totalHoldSeconds}s` : ''}
                          </p>
                        </div>
                        {open ? (
                          <ChevronUp className="w-4 h-4 text-slate-400 shrink-0" />
                        ) : (
                          <ChevronDown className="w-4 h-4 text-slate-400 shrink-0" />
                        )}
                      </button>

                      {open && (
                        <div className="mt-3 pt-3 border-t border-slate-100 dark:border-slate-800 space-y-1.5">
                          {wk.exercises.map((ex) => (
                            <div
                              key={ex.exerciseId}
                              className="flex items-center justify-between text-xs text-slate-600 dark:text-slate-300"
                            >
                              <span>{ex.exerciseName}</span>
                              <span className="font-mono tabular-nums text-slate-800 dark:text-slate-200">
                                {ex.setsCompleted} sets ·{' '}
                                {ex.trackingType === 'seconds'
                                  ? `${ex.totalVolume}s total`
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
      </div>
    </div>
  );
}

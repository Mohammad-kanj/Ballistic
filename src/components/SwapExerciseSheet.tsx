import { ArrowLeftRight, ShieldAlert, X } from 'lucide-react';
import { EXERCISES, getExerciseById } from '../data/exercises';
import { Exercise } from '../types/fitness';
import { formatTargetLabel } from '../utils/format';

interface SwapExerciseSheetProps {
  open: boolean;
  currentExercise: Exercise | null;
  onClose: () => void;
  onSelectSubstitute: (newExerciseId: string, scope: 'session' | 'template') => void;
}

export function SwapExerciseSheet({
  open,
  currentExercise,
  onClose,
  onSelectSubstitute,
}: SwapExerciseSheetProps) {
  if (!open || !currentExercise) return null;

  const curatedSubs = currentExercise.substitutes
    .map((id) => getExerciseById(id))
    .filter((ex) => ex.id !== currentExercise.id);

  // Also include any other exercises sharing the same primary muscle not already listed
  const curatedIds = new Set([currentExercise.id, ...curatedSubs.map((s) => s.id)]);
  const additionalMatches = EXERCISES.filter(
    (ex) =>
      !curatedIds.has(ex.id) &&
      ex.primaryMuscles.some((m) => currentExercise.primaryMuscles.includes(m))
  ).slice(0, 4);

  const allOptions = [...curatedSubs, ...additionalMatches];

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-slate-950/60 backdrop-blur-sm p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label={`Substitutes for ${currentExercise.name}`}
    >
      <div className="w-full sm:max-w-lg bg-white dark:bg-slate-900 rounded-t-3xl sm:rounded-3xl border border-slate-200 dark:border-slate-800 p-6 shadow-2xl max-h-[88vh] flex flex-col">
        <div className="w-10 h-1.5 bg-slate-300 dark:bg-slate-700 rounded-full mx-auto mb-4 sm:hidden shrink-0" />

        <div className="flex items-start justify-between gap-4 shrink-0">
          <div>
            <div className="flex items-center gap-1.5 text-xs font-medium text-orange-600 dark:text-orange-400">
              <ArrowLeftRight className="w-3.5 h-3.5" />
              <span>Targeted Calisthenics Substitutes</span>
            </div>
            <h3 className="font-display text-xl font-bold text-slate-900 dark:text-white mt-1">
              Swap {currentExercise.name}
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Same muscle focus: {currentExercise.primaryMuscles.join(', ')}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close substitutes"
            className="min-h-[44px] min-w-[44px] -mr-2 -mt-2 flex items-center justify-center rounded-xl text-slate-500 hover:text-slate-900 dark:hover:text-white"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="mt-5 overflow-y-auto space-y-3 pr-1">
          {allOptions.map((sub) => (
            <div
              key={sub.id}
              className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-950/50 p-4"
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h4 className="font-display text-base font-semibold text-slate-900 dark:text-white">
                    {sub.name}
                  </h4>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                    {sub.equipment} · {sub.difficulty} · {sub.primaryMuscles.join(', ')}
                  </p>
                </div>
                <span className="font-mono tabular-nums text-xs font-semibold text-slate-700 dark:text-slate-300 shrink-0">
                  {sub.defaultSets}×{formatTargetLabel(sub.defaultTarget, sub.trackingType)}
                </span>
              </div>

              <p className="text-xs text-slate-600 dark:text-slate-300 mt-2.5 leading-relaxed">
                {sub.formCues[0]}
              </p>

              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1.5 flex items-start gap-1.5">
                <ShieldAlert className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                <span>{sub.safetyNote}</span>
              </p>

              <div className="mt-3.5 flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    onSelectSubstitute(sub.id, 'session');
                    onClose();
                  }}
                  className="flex-1 min-h-[44px] px-3 rounded-xl bg-slate-900 dark:bg-white text-white dark:text-slate-900 text-xs font-semibold hover:opacity-90 transition-opacity whitespace-nowrap"
                >
                  Swap Today
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onSelectSubstitute(sub.id, 'template');
                    onClose();
                  }}
                  className="flex-1 min-h-[44px] px-3 rounded-xl border border-slate-300 dark:border-slate-700 text-slate-800 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 text-xs font-semibold transition-colors whitespace-nowrap"
                >
                  Replace in Plan
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

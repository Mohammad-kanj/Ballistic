import { LockOpen, Minus, Plus, Trash2, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Exercise, PlannedExercise } from '../types/fitness';

interface EditExerciseSheetProps {
  open: boolean;
  planned: PlannedExercise | null;
  exercise: Exercise | null;
  onClose: () => void;
  onSave: (
    updates: { sets: number; target: number; restSeconds: number },
    scope: 'session' | 'template'
  ) => void;
  onRemove?: () => void;
}

export function EditExerciseSheet({
  open,
  planned,
  exercise,
  onClose,
  onSave,
  onRemove,
}: EditExerciseSheetProps) {
  const [sets, setSets] = useState(3);
  const [target, setTarget] = useState(10);
  const [restSeconds, setRestSeconds] = useState(90);
  const [confirmRemove, setConfirmRemove] = useState(false);

  useEffect(() => {
    if (open && planned) {
      setSets(planned.sets);
      setTarget(planned.target);
      setRestSeconds(planned.restSeconds);
      setConfirmRemove(false);
    }
  }, [open, planned]);

  if (!open || !planned || !exercise) return null;

  const isTimed = exercise.trackingType === 'seconds';
  const targetStep = isTimed ? 5 : 1;
  const minTarget = isTimed ? 10 : 1;
  const maxTarget = isTimed ? 180 : 100;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-slate-950/60 backdrop-blur-sm p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label={`Edit ${exercise.name} targets`}
    >
      <div className="w-full sm:max-w-md bg-white dark:bg-slate-900 rounded-t-3xl sm:rounded-3xl border border-slate-200 dark:border-slate-800 p-6 shadow-2xl max-h-[90vh] overflow-y-auto">
        <div className="w-10 h-1.5 bg-slate-300 dark:bg-slate-700 rounded-full mx-auto mb-4 sm:hidden" />

        <div className="flex items-start justify-between gap-4">
          <div>
            <div className="flex items-center gap-1.5 text-xs font-medium text-orange-600 dark:text-orange-400">
              <LockOpen className="w-3.5 h-3.5" />
              <span>Unlocked for Editing</span>
            </div>
            <h3 className="font-display text-xl font-bold text-slate-900 dark:text-white mt-1">
              {exercise.name}
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Changes stay locked on the workout screen until you open this panel again.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close editor"
            className="min-h-[44px] min-w-[44px] -mr-2 -mt-2 flex items-center justify-center rounded-xl text-slate-500 hover:text-slate-900 dark:hover:text-white"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="mt-6 space-y-5">
          {/* Sets Stepper */}
          <div className="flex items-center justify-between py-3 border-b border-slate-100 dark:border-slate-800">
            <div>
              <p className="text-sm font-semibold text-slate-900 dark:text-white">Sets</p>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Working sets for this exercise
              </p>
            </div>
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setSets((s) => Math.max(1, s - 1))}
                aria-label="Decrease sets"
                className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 active:scale-95 transition-transform"
              >
                <Minus className="w-4 h-4" />
              </button>
              <span className="font-mono tabular-nums text-lg font-semibold text-slate-900 dark:text-white w-8 text-center">
                {sets}
              </span>
              <button
                type="button"
                onClick={() => setSets((s) => Math.min(8, s + 1))}
                aria-label="Increase sets"
                className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 active:scale-95 transition-transform"
              >
                <Plus className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Reps or Duration Stepper */}
          <div className="flex items-center justify-between py-3 border-b border-slate-100 dark:border-slate-800">
            <div>
              <p className="text-sm font-semibold text-slate-900 dark:text-white">
                {isTimed ? 'Hold Duration' : 'Reps per Set'}
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {isTimed ? 'Target seconds per hold' : 'Target repetitions per set'}
              </p>
            </div>
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setTarget((t) => Math.max(minTarget, t - targetStep))}
                aria-label={isTimed ? 'Decrease hold duration' : 'Decrease reps'}
                className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 active:scale-95 transition-transform"
              >
                <Minus className="w-4 h-4" />
              </button>
              <span className="font-mono tabular-nums text-lg font-semibold text-slate-900 dark:text-white min-w-[3.25rem] text-center">
                {isTimed ? `${target}s` : target}
              </span>
              <button
                type="button"
                onClick={() => setTarget((t) => Math.min(maxTarget, t + targetStep))}
                aria-label={isTimed ? 'Increase hold duration' : 'Increase reps'}
                className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 active:scale-95 transition-transform"
              >
                <Plus className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Rest Timer Stepper */}
          <div className="flex items-center justify-between py-3 border-b border-slate-100 dark:border-slate-800">
            <div>
              <p className="text-sm font-semibold text-slate-900 dark:text-white">Rest Timer</p>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Auto-countdown between sets
              </p>
            </div>
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setRestSeconds((r) => Math.max(30, r - 15))}
                aria-label="Decrease rest time"
                className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 active:scale-95 transition-transform"
              >
                <Minus className="w-4 h-4" />
              </button>
              <span className="font-mono tabular-nums text-lg font-semibold text-slate-900 dark:text-white min-w-[3.25rem] text-center">
                {restSeconds}s
              </span>
              <button
                type="button"
                onClick={() => setRestSeconds((r) => Math.min(240, r + 15))}
                aria-label="Increase rest time"
                className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 active:scale-95 transition-transform"
              >
                <Plus className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>

        {/* Save Scope Buttons */}
        <div className="mt-6 space-y-2.5">
          <button
            type="button"
            onClick={() => {
              onSave({ sets, target, restSeconds }, 'template');
              onClose();
            }}
            className="w-full min-h-[48px] rounded-xl bg-orange-600 hover:bg-orange-700 text-white font-semibold text-sm transition-colors"
          >
            Save to Routine
          </button>
          <button
            type="button"
            onClick={() => {
              onSave({ sets, target, restSeconds }, 'session');
              onClose();
            }}
            className="w-full min-h-[48px] rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/70 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-900 dark:text-slate-100 font-semibold text-sm transition-colors"
          >
            Apply to Today Only
          </button>
        </div>

        {/* Optional Remove */}
        {onRemove && (
          <div className="mt-4 pt-4 border-t border-slate-100 dark:border-slate-800">
            {!confirmRemove ? (
              <button
                type="button"
                onClick={() => setConfirmRemove(true)}
                className="w-full min-h-[44px] flex items-center justify-center gap-2 text-xs font-medium text-rose-600 dark:text-rose-400 hover:text-rose-700 dark:hover:text-rose-300"
              >
                <Trash2 className="w-4 h-4" />
                Remove from Routine
              </button>
            ) : (
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setConfirmRemove(false)}
                  className="flex-1 min-h-[44px] rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-700 dark:text-slate-300"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onRemove();
                    onClose();
                  }}
                  className="flex-1 min-h-[44px] rounded-xl bg-rose-600 hover:bg-rose-700 text-xs font-semibold text-white"
                >
                  Confirm Remove
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

import { LockOpen, Minus, Plus, Trash2, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Exercise, PlannedExercise } from '../types/fitness';

interface EditExerciseSheetProps {
  open: boolean;
  planned: PlannedExercise | null;
  exercise: Exercise | null;
  onClose: () => void;
  onSave: (
    updates: {
      sets: number;
      target: number;
      restSeconds: number;
      bandTension?: string;
    },
    scope: 'session' | 'template'
  ) => void;
  onRemove?: () => void;
}

const BAND_OPTIONS = ['', 'Light Band', 'Medium Band', 'Heavy Band'];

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
  const [bandTension, setBandTension] = useState('');
  const [confirmRemove, setConfirmRemove] = useState(false);

  useEffect(() => {
    if (open && planned) {
      setSets(planned.sets);
      setTarget(planned.target);
      setRestSeconds(planned.restSeconds);
      setBandTension(planned.bandTension ?? '');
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
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/70 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label={`Edit ${exercise.name} targets`}
    >
      <div className="w-full max-w-[430px] bg-[var(--surface)] rounded-t-3xl border-t border-x border-[var(--border-strong)] p-5 pb-7 shadow-2xl max-h-[88dvh] overflow-y-auto">
        <div className="w-10 h-1 bg-[var(--border-strong)] rounded-full mx-auto mb-4" />

        <div className="flex items-start justify-between gap-3">
          <div>
            <div className="flex items-center gap-1.5 text-xs font-semibold text-[var(--accent)]">
              <LockOpen className="w-3.5 h-3.5" />
              <span>Unlocked for Editing</span>
            </div>
            <h3 className="font-display text-xl font-bold text-[var(--text-primary)] mt-0.5">
              {exercise.name}
            </h3>
            <p className="text-xs text-[var(--text-muted)] mt-0.5">
              Adjust sets, reps, rest, or band tension to progressively overload.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close editor"
            className="btn-outline-neutral min-h-[40px] min-w-[40px] flex items-center justify-center rounded-xl"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="mt-5 space-y-4">
          {/* Sets */}
          <div className="flex items-center justify-between py-3 border-b border-[var(--border)]">
            <div>
              <p className="text-sm font-semibold text-[var(--text-primary)]">Sets</p>
              <p className="text-xs text-[var(--text-muted)]">Working sets</p>
            </div>
            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={() => setSets((s) => Math.max(1, s - 1))}
                aria-label="Decrease sets"
                className="btn-outline-neutral min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl"
              >
                <Minus className="w-4 h-4" />
              </button>
              <span className="font-mono tabular-nums text-lg font-semibold text-[var(--text-primary)] w-8 text-center">
                {sets}
              </span>
              <button
                type="button"
                onClick={() => setSets((s) => Math.min(8, s + 1))}
                aria-label="Increase sets"
                className="btn-outline-neutral min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl"
              >
                <Plus className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Reps or Hold Seconds */}
          <div className="flex items-center justify-between py-3 border-b border-[var(--border)]">
            <div>
              <p className="text-sm font-semibold text-[var(--text-primary)]">
                {isTimed ? 'Hold Duration' : 'Reps per Set'}
              </p>
              <p className="text-xs text-[var(--text-muted)]">
                {isTimed ? 'Seconds per hold' : 'Target reps'}
              </p>
            </div>
            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={() => setTarget((t) => Math.max(minTarget, t - targetStep))}
                aria-label={isTimed ? 'Decrease seconds' : 'Decrease reps'}
                className="btn-outline-neutral min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl"
              >
                <Minus className="w-4 h-4" />
              </button>
              <span className="font-mono tabular-nums text-lg font-semibold text-[var(--text-primary)] min-w-[3rem] text-center">
                {isTimed ? `${target}s` : target}
              </span>
              <button
                type="button"
                onClick={() => setTarget((t) => Math.min(maxTarget, t + targetStep))}
                aria-label={isTimed ? 'Increase seconds' : 'Increase reps'}
                className="btn-outline-neutral min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl"
              >
                <Plus className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Rest Timer */}
          <div className="flex items-center justify-between py-3 border-b border-[var(--border)]">
            <div>
              <p className="text-sm font-semibold text-[var(--text-primary)]">Rest Timer</p>
              <p className="text-xs text-[var(--text-muted)]">Seconds between sets</p>
            </div>
            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={() => setRestSeconds((r) => Math.max(30, r - 15))}
                aria-label="Decrease rest"
                className="btn-outline-neutral min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl"
              >
                <Minus className="w-4 h-4" />
              </button>
              <span className="font-mono tabular-nums text-lg font-semibold text-[var(--text-primary)] min-w-[3rem] text-center">
                {restSeconds}s
              </span>
              <button
                type="button"
                onClick={() => setRestSeconds((r) => Math.min(240, r + 15))}
                aria-label="Increase rest"
                className="btn-outline-neutral min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl"
              >
                <Plus className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Resistance Band Tension (Overload / Assistance) */}
          <div className="py-2">
            <p className="text-sm font-semibold text-[var(--text-primary)]">
              Resistance Band (Optional)
            </p>
            <p className="text-xs text-[var(--text-muted)] mt-0.5">
              Track band tension for overload or pull-up assistance
            </p>
            <div className="mt-2.5 grid grid-cols-2 gap-2">
              {BAND_OPTIONS.map((opt) => {
                const active = bandTension === opt;
                return (
                  <button
                    key={opt || 'none'}
                    type="button"
                    onClick={() => setBandTension(opt)}
                    className={`min-h-[40px] px-3 rounded-xl text-xs font-semibold ${
                      active ? 'btn-outline-solid' : 'btn-outline-neutral'
                    }`}
                  >
                    {opt || 'Bodyweight Only'}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        <div className="mt-5 space-y-2.5">
          <button
            type="button"
            onClick={() => {
              onSave(
                {
                  sets,
                  target,
                  restSeconds,
                  bandTension: bandTension || undefined,
                },
                'template'
              );
              onClose();
            }}
            className="btn-outline-solid w-full min-h-[48px] rounded-xl font-semibold text-sm"
          >
            Save to Routine
          </button>
          <button
            type="button"
            onClick={() => {
              onSave(
                {
                  sets,
                  target,
                  restSeconds,
                  bandTension: bandTension || undefined,
                },
                'session'
              );
              onClose();
            }}
            className="btn-outline-accent w-full min-h-[46px] rounded-xl font-semibold text-sm"
          >
            Apply to Today Only
          </button>
        </div>

        {onRemove && (
          <div className="mt-4 pt-4 border-t border-[var(--border)]">
            {!confirmRemove ? (
              <button
                type="button"
                onClick={() => setConfirmRemove(true)}
                className="btn-outline-danger w-full min-h-[44px] rounded-xl flex items-center justify-center gap-2 text-xs font-semibold"
              >
                <Trash2 className="w-4 h-4" />
                Remove from Split
              </button>
            ) : (
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setConfirmRemove(false)}
                  className="btn-outline-neutral min-h-[44px] rounded-xl text-xs font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onRemove();
                    onClose();
                  }}
                  className="btn-outline-danger min-h-[44px] rounded-xl text-xs font-semibold"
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

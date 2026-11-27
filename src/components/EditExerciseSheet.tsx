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

const BAND_OPTIONS = ['Light Band', 'Medium Band', 'Heavy Band'];
const MAX_REPS = 30;
const MAX_HOLD_SECONDS = 180;
const MAX_REST_SECONDS = 180;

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
  const [bandTension, setBandTension] = useState('Medium Band');
  const [confirmRemove, setConfirmRemove] = useState(false);

  useEffect(() => {
    if (open && planned && exercise) {
      const isTimed = exercise.trackingType === 'seconds';
      const maxT = isTimed ? MAX_HOLD_SECONDS : MAX_REPS;
      setSets(Math.max(1, Math.min(8, planned.sets)));
      setTarget(Math.max(isTimed ? 10 : 1, Math.min(maxT, planned.target)));
      setRestSeconds(Math.max(30, Math.min(MAX_REST_SECONDS, planned.restSeconds)));
      setBandTension(planned.bandTension ?? 'Medium Band');
      setConfirmRemove(false);
    }
  }, [open, planned, exercise]);

  if (!open || !planned || !exercise) return null;

  const isTimed = exercise.trackingType === 'seconds';
  const targetStep = isTimed ? 5 : 1;
  const minTarget = isTimed ? 10 : 1;
  const maxTarget = isTimed ? MAX_HOLD_SECONDS : MAX_REPS;
  const showBandSelector = Boolean(exercise.supportsBand);

  const handleSave = (scope: 'session' | 'template') => {
    onSave(
      {
        sets,
        target: Math.min(maxTarget, target),
        restSeconds: Math.min(MAX_REST_SECONDS, restSeconds),
        bandTension: showBandSelector ? bandTension : undefined,
      },
      scope
    );
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/75 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label={`Edit ${exercise.name} targets`}
    >
      <div className="w-full max-w-[430px] bg-[var(--surface-solid)] rounded-t-3xl border-t border-x border-[var(--border-strong)] p-5 pb-7 shadow-2xl max-h-[88dvh] overflow-y-auto">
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
              Adjust sets, {isTimed ? 'hold duration' : 'reps'}, or rest timer.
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
              <p className="text-xs text-[var(--text-muted)]">Working sets (1–8)</p>
            </div>
            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={() => setSets((s) => Math.max(1, s - 1))}
                disabled={sets <= 1}
                aria-label="Decrease sets"
                className="btn-outline-neutral min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl disabled:opacity-35"
              >
                <Minus className="w-4 h-4" />
              </button>
              <span className="font-mono tabular-nums text-lg font-semibold text-[var(--text-primary)] w-8 text-center">
                {sets}
              </span>
              <button
                type="button"
                onClick={() => setSets((s) => Math.min(8, s + 1))}
                disabled={sets >= 8}
                aria-label="Increase sets"
                className="btn-outline-neutral min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl disabled:opacity-35"
              >
                <Plus className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Reps (Max 30) or Hold Seconds (Max 180s) */}
          <div className="flex items-center justify-between py-3 border-b border-[var(--border)]">
            <div>
              <p className="text-sm font-semibold text-[var(--text-primary)]">
                {isTimed ? 'Hold Duration' : 'Reps per Set'}
              </p>
              <p className="text-xs text-[var(--text-muted)]">
                {isTimed ? `Max ${MAX_HOLD_SECONDS}s per hold` : `Max ${MAX_REPS} reps`}
              </p>
            </div>
            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={() => setTarget((t) => Math.max(minTarget, t - targetStep))}
                disabled={target <= minTarget}
                aria-label={isTimed ? 'Decrease seconds' : 'Decrease reps'}
                className="btn-outline-neutral min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl disabled:opacity-35"
              >
                <Minus className="w-4 h-4" />
              </button>
              <span className="font-mono tabular-nums text-lg font-semibold text-[var(--text-primary)] min-w-[3rem] text-center">
                {isTimed ? `${target}s` : target}
              </span>
              <button
                type="button"
                onClick={() => setTarget((t) => Math.min(maxTarget, t + targetStep))}
                disabled={target >= maxTarget}
                aria-label={isTimed ? 'Increase seconds' : 'Increase reps'}
                className="btn-outline-neutral min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl disabled:opacity-35"
              >
                <Plus className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Rest Timer (Max 180s) */}
          <div className="flex items-center justify-between py-3 border-b border-[var(--border)]">
            <div>
              <p className="text-sm font-semibold text-[var(--text-primary)]">Rest Timer</p>
              <p className="text-xs text-[var(--text-muted)]">Max {MAX_REST_SECONDS}s between sets</p>
            </div>
            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={() => setRestSeconds((r) => Math.max(30, r - 15))}
                disabled={restSeconds <= 30}
                aria-label="Decrease rest"
                className="btn-outline-neutral min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl disabled:opacity-35"
              >
                <Minus className="w-4 h-4" />
              </button>
              <span className="font-mono tabular-nums text-lg font-semibold text-[var(--text-primary)] min-w-[3rem] text-center">
                {restSeconds}s
              </span>
              <button
                type="button"
                onClick={() => setRestSeconds((r) => Math.min(MAX_REST_SECONDS, r + 15))}
                disabled={restSeconds >= MAX_REST_SECONDS}
                aria-label="Increase rest"
                className="btn-outline-neutral min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl disabled:opacity-35"
              >
                <Plus className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Resistance Band Tension — ONLY shown for exercises that actually use a band */}
          {showBandSelector && (
            <div className="py-2">
              <p className="text-sm font-semibold text-[var(--text-primary)]">
                Resistance Band Tension
              </p>
              <p className="text-xs text-[var(--text-muted)] mt-0.5">
                Choose band resistance for this movement
              </p>
              <div className="mt-2.5 grid grid-cols-3 gap-2">
                {BAND_OPTIONS.map((opt) => {
                  const active = bandTension === opt;
                  return (
                    <button
                      key={opt}
                      type="button"
                      onClick={() => setBandTension(opt)}
                      className={`min-h-[40px] px-2 rounded-xl text-xs font-semibold ${
                        active ? 'btn-outline-solid' : 'btn-outline-neutral'
                      }`}
                    >
                      {opt.replace(' Band', '')}
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        <div className="mt-5 space-y-2.5">
          <button
            type="button"
            onClick={() => handleSave('template')}
            className="btn-outline-solid w-full min-h-[48px] rounded-xl font-semibold text-sm"
          >
            Save to Routine
          </button>
          <button
            type="button"
            onClick={() => handleSave('session')}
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

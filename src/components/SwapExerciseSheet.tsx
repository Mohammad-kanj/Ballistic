import { ArrowLeftRight, ChevronDown, ChevronUp, Lightbulb, X } from 'lucide-react';
import { useState } from 'react';
import { EXERCISES, getExerciseById } from '../data/exercises';
import { Exercise, MuscleGroup } from '../types/fitness';
import { formatTargetLabel } from '../utils/format';
import { MuscleDiagram } from './MuscleDiagram';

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
  const [expandedDiagramId, setExpandedDiagramId] = useState<string | null>(null);

  if (!open || !currentExercise) return null;

  // Strictly match ONLY exercises with the exact same primary muscle set
  const primaryKey = (muscles: MuscleGroup[]) => [...muscles].sort().join('|');
  const currentPrimaryKey = primaryKey(currentExercise.primaryMuscles);

  const hasExactPrimaryMuscles = (candidate: Exercise) =>
    candidate.id !== currentExercise.id &&
    primaryKey(candidate.primaryMuscles) === currentPrimaryKey;

  const curatedSubs = currentExercise.substitutes
    .map((id) => getExerciseById(id))
    .filter(hasExactPrimaryMuscles);

  const curatedIds = new Set([currentExercise.id, ...curatedSubs.map((s) => s.id)]);
  const additionalMatches = EXERCISES.filter(
    (ex) => !curatedIds.has(ex.id) && hasExactPrimaryMuscles(ex)
  );

  const allOptions = [...curatedSubs, ...additionalMatches];

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/75 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label={`Same-muscle substitutes for ${currentExercise.name}`}
    >
      <div className="w-full max-w-[430px] bg-[var(--surface-solid)] rounded-t-3xl border-t border-x border-[var(--border-strong)] p-5 pb-7 shadow-2xl max-h-[88dvh] flex flex-col">
        <div className="w-10 h-1 bg-[var(--border-strong)] rounded-full mx-auto mb-4 shrink-0" />

        <div className="flex items-start justify-between gap-3 shrink-0">
          <div>
            <div className="flex items-center gap-1.5 text-xs font-semibold text-[var(--accent)]">
              <ArrowLeftRight className="w-3.5 h-3.5" />
              <span>Exact Primary Muscle Match</span>
            </div>
            <h3 className="font-display text-xl font-bold text-[var(--text-primary)] mt-0.5">
              Swap {currentExercise.name}
            </h3>
            <p className="text-xs text-[var(--text-muted)] mt-0.5">
              Primary target: {currentExercise.primaryMuscles.join(', ')}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close substitutes"
            className="btn-outline-neutral min-h-[40px] min-w-[40px] flex items-center justify-center rounded-xl"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="mt-4 overflow-y-auto space-y-3">
          {allOptions.length === 0 ? (
            <p className="text-xs text-[var(--text-muted)] py-6 text-center">
              No additional moves targeting {currentExercise.primaryMuscles.join(', ')}.
            </p>
          ) : (
            allOptions.map((sub) => {
              const showDiagram = expandedDiagramId === sub.id;
              return (
                <div
                  key={sub.id}
                  className="rounded-2xl border border-[var(--border)] bg-black/50 p-4"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h4 className="font-display text-base font-bold text-[var(--text-primary)]">
                        {sub.name}
                      </h4>
                      <p className="text-xs text-[var(--text-muted)] mt-0.5">
                        {sub.equipment} · {sub.difficulty} · {sub.primaryMuscles.join(', ')}
                      </p>
                    </div>
                    <span className="font-mono tabular-nums text-xs font-semibold text-[var(--accent)] shrink-0">
                      {sub.defaultSets}×{formatTargetLabel(sub.defaultTarget, sub.trackingType)}
                    </span>
                  </div>

                  <p className="text-xs text-[var(--text-secondary)] mt-2 leading-relaxed">
                    {sub.formCues[0]}
                  </p>

                  <p className="text-xs text-[var(--text-muted)] mt-1.5 flex items-start gap-1.5">
                    <Lightbulb className="w-3.5 h-3.5 text-[var(--accent)] shrink-0 mt-0.5" />
                    <span>
                      <strong className="text-[var(--text-primary)]">Tip:</strong> {sub.safetyNote}
                    </span>
                  </p>

                  <button
                    type="button"
                    onClick={() => setExpandedDiagramId(showDiagram ? null : sub.id)}
                    className="mt-2.5 text-xs font-semibold text-[var(--accent)] flex items-center gap-1"
                  >
                    {showDiagram ? (
                      <>
                        Hide Muscle Diagram &amp; Form <ChevronUp className="w-3.5 h-3.5" />
                      </>
                    ) : (
                      <>
                        View Muscle Diagram &amp; Form <ChevronDown className="w-3.5 h-3.5" />
                      </>
                    )}
                  </button>

                  {showDiagram && (
                    <div className="mt-3 space-y-2.5">
                      <MuscleDiagram
                        primaryMuscles={sub.primaryMuscles}
                        secondaryMuscles={sub.secondaryMuscles}
                      />
                      <ul className="list-disc pl-4 space-y-1 text-xs text-[var(--text-secondary)]">
                        {sub.formCues.map((c, idx) => (
                          <li key={idx}>{c}</li>
                        ))}
                      </ul>
                    </div>
                  )}

                  <div className="mt-3.5 grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        onSelectSubstitute(sub.id, 'session');
                        onClose();
                      }}
                      className="btn-outline-accent min-h-[42px] px-3 rounded-xl text-xs font-semibold whitespace-nowrap"
                    >
                      Swap Today
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        onSelectSubstitute(sub.id, 'template');
                        onClose();
                      }}
                      className="btn-outline-neutral min-h-[42px] px-3 rounded-xl text-xs font-semibold whitespace-nowrap"
                    >
                      Replace in Split
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}

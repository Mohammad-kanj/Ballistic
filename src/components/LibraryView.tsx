import {
  ArrowRight,
  ChevronDown,
  ChevronUp,
  Lightbulb,
  Search,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import { EXERCISES, getExerciseById } from '../data/exercises';
import { EquipmentType, MuscleGroup } from '../types/fitness';
import { formatTargetLabel } from '../utils/format';
import { MuscleDiagram } from './MuscleDiagram';

const MUSCLE_FILTERS: ('All' | MuscleGroup)[] = [
  'All',
  'Upper Chest',
  'Mid Chest',
  'Lower Chest',
  'Outer Chest',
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

const EQUIPMENT_FILTERS: ('All' | EquipmentType)[] = [
  'All',
  'Floor',
  'Pull-up Bar',
  'Resistance Band',
  'Chair / Bench',
  'Wall / Towel',
];

export function LibraryView() {
  const [query, setQuery] = useState('');
  const [muscleFilter, setMuscleFilter] = useState<'All' | MuscleGroup>('All');
  const [equipmentFilter, setEquipmentFilter] = useState<'All' | EquipmentType>('All');
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return EXERCISES.filter((ex) => {
      if (
        muscleFilter !== 'All' &&
        !ex.primaryMuscles.includes(muscleFilter) &&
        !ex.secondaryMuscles.includes(muscleFilter)
      ) {
        return false;
      }
      if (equipmentFilter !== 'All' && ex.equipment !== equipmentFilter) {
        return false;
      }
      if (q) {
        const hay = `${ex.name} ${ex.primaryMuscles.join(' ')} ${ex.secondaryMuscles.join(' ')} ${ex.equipment}`.toLowerCase();
        return hay.includes(q);
      }
      return true;
    });
  }, [query, muscleFilter, equipmentFilter]);

  return (
    <div className="space-y-4 pb-6">
      <div>
        <p className="text-xs font-medium text-[var(--text-muted)]">
          Curated Calisthenics · Pull-up Bar · Bands · {EXERCISES.length} Moves
        </p>
        <h1 className="font-display text-2xl font-bold text-[var(--text-primary)] mt-0.5">
          Exercise Library
        </h1>
      </div>

      {/* Search */}
      <div className="relative">
        <Search className="w-4 h-4 text-[var(--text-muted)] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search push-ups, pull-ups, hamstrings..."
          className="w-full min-h-[44px] pl-10 pr-4 rounded-xl bg-[var(--surface)] border border-[var(--border-strong)] text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none focus:border-[var(--accent)]"
        />
      </div>

      {/* Muscle & Equipment Filters */}
      <div className="space-y-2">
        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
          {MUSCLE_FILTERS.map((m) => (
            <button
              key={m}
              type="button"
              onClick={() => setMuscleFilter(m)}
              className={`min-h-[38px] px-3 rounded-xl text-xs font-semibold whitespace-nowrap shrink-0 ${
                muscleFilter === m ? 'btn-outline-solid' : 'btn-outline-neutral'
              }`}
            >
              {m}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
          {EQUIPMENT_FILTERS.map((eq) => (
            <button
              key={eq}
              type="button"
              onClick={() => setEquipmentFilter(eq)}
              className={`min-h-[36px] px-3 rounded-xl text-xs font-medium whitespace-nowrap shrink-0 ${
                equipmentFilter === eq ? 'btn-outline-accent' : 'btn-outline-neutral'
              }`}
            >
              {eq === 'All' ? 'All Gear' : eq}
            </button>
          ))}
        </div>
      </div>

      {/* Exercise Cards */}
      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] backdrop-blur-sm p-8 text-center">
          <p className="font-display text-base font-bold text-[var(--text-primary)]">
            No matching exercises
          </p>
          <button
            type="button"
            onClick={() => {
              setQuery('');
              setMuscleFilter('All');
              setEquipmentFilter('All');
            }}
            className="btn-outline-accent mt-3 min-h-[42px] px-4 rounded-xl text-xs font-semibold"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="space-y-2.5">
          {filtered.map((ex) => {
            const isExpanded = expandedId === ex.id;
            const regression = ex.regressionId ? getExerciseById(ex.regressionId) : null;
            const progression = ex.progressionId ? getExerciseById(ex.progressionId) : null;

            return (
              <article
                key={ex.id}
                className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] backdrop-blur-sm overflow-hidden"
              >
                <button
                  type="button"
                  onClick={() => setExpandedId(isExpanded ? null : ex.id)}
                  aria-expanded={isExpanded}
                  className="w-full text-left p-4 flex items-start justify-between gap-2.5"
                >
                  <div className="min-w-0">
                    <p className="text-[11px] text-[var(--text-muted)]">
                      {ex.equipment} · {ex.difficulty}
                    </p>
                    <h2 className="font-display text-base font-bold text-[var(--text-primary)] mt-0.5 leading-snug">
                      {ex.name}
                    </h2>
                    <p className="text-xs text-[var(--text-secondary)] mt-1">
                      <span className="font-semibold text-[var(--accent)]">
                        {ex.primaryMuscles.join(', ')}
                      </span>
                      {ex.secondaryMuscles.length > 0 && (
                        <span className="text-[var(--text-muted)]">
                          {' '}
                          · {ex.secondaryMuscles.join(', ')}
                        </span>
                      )}
                    </p>
                  </div>

                  <div className="flex flex-col items-end gap-1.5 shrink-0 pt-0.5">
                    <span className="font-mono tabular-nums text-xs font-semibold text-[var(--accent)]">
                      {ex.defaultSets}×{formatTargetLabel(ex.defaultTarget, ex.trackingType)}
                    </span>
                    {isExpanded ? (
                      <ChevronUp className="w-4 h-4 text-[var(--accent)]" />
                    ) : (
                      <ChevronDown className="w-4 h-4 text-[var(--text-muted)]" />
                    )}
                  </div>
                </button>

                {isExpanded && (
                  <div className="px-4 pb-4 pt-3 border-t border-[var(--border)] space-y-3 text-xs">
                    {/* High-Definition Muscle Diagram */}
                    <MuscleDiagram
                      primaryMuscles={ex.primaryMuscles}
                      secondaryMuscles={ex.secondaryMuscles}
                    />

                    {/* How to Perform Correctly */}
                    <div>
                      <p className="font-semibold text-[var(--text-primary)]">
                        How to Do It Correctly
                      </p>
                      <ul className="mt-1.5 space-y-1.5 text-[var(--text-secondary)] list-disc pl-4 leading-relaxed">
                        {ex.formCues.map((cue, idx) => (
                          <li key={idx}>{cue}</li>
                        ))}
                      </ul>
                    </div>

                    <div className="flex items-start gap-2 rounded-xl border border-[var(--border)] bg-black/45 p-3 text-[var(--text-secondary)]">
                      <Lightbulb className="w-4 h-4 text-[var(--accent)] shrink-0 mt-0.5" />
                      <span>
                        <strong className="text-[var(--text-primary)]">Tip:</strong>{' '}
                        {ex.safetyNote}
                      </span>
                    </div>

                    {(regression || progression) && (
                      <div>
                        <p className="font-semibold text-[var(--text-primary)]">
                          Progression Ladder
                        </p>
                        <div className="mt-1 flex flex-wrap items-center gap-1.5 text-[var(--text-secondary)]">
                          {regression && (
                            <>
                              <span>Easier: {regression.name}</span>
                              <ArrowRight className="w-3 h-3 text-[var(--text-muted)]" />
                            </>
                          )}
                          <span className="font-semibold text-[var(--text-primary)]">
                            {ex.name}
                          </span>
                          {progression && (
                            <>
                              <ArrowRight className="w-3 h-3 text-[var(--text-muted)]" />
                              <span className="font-semibold text-[var(--accent)]">
                                Harder: {progression.name}
                              </span>
                            </>
                          )}
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}

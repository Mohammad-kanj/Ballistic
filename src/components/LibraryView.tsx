import {
  ArrowRight,
  Check,
  ChevronDown,
  ChevronUp,
  Plus,
  Search,
  ShieldAlert,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import { EXERCISES, getExerciseById } from '../data/exercises';
import { EquipmentType, Exercise, MuscleGroup, SplitId } from '../types/fitness';
import { formatTargetLabel } from '../utils/format';

interface LibraryViewProps {
  onAddExerciseToSplit: (splitId: SplitId | 'abs', exerciseId: string) => void;
}

const MUSCLE_FILTERS: ('All' | MuscleGroup)[] = [
  'All',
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

const EQUIPMENT_FILTERS: ('All' | EquipmentType)[] = [
  'All',
  'Floor',
  'Pull-up Bar',
  'Chair / Bench',
  'Wall / Towel',
];

const TARGET_WORKOUT_OPTIONS: { id: SplitId | 'abs'; label: string }[] = [
  { id: 'push', label: 'Push Day' },
  { id: 'pull', label: 'Pull Day' },
  { id: 'legs', label: 'Legs Day' },
  { id: 'upper', label: 'Upper Day' },
  { id: 'conditioning', label: 'Power Day' },
  { id: 'abs', label: 'Abs Finisher' },
];

export function LibraryView({ onAddExerciseToSplit }: LibraryViewProps) {
  const [query, setQuery] = useState('');
  const [muscleFilter, setMuscleFilter] = useState<'All' | MuscleGroup>('All');
  const [equipmentFilter, setEquipmentFilter] = useState<'All' | EquipmentType>('All');
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [addingId, setAddingId] = useState<string | null>(null);
  const [addedToast, setAddedToast] = useState<string | null>(null);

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

  const handleAdd = (ex: Exercise, target: SplitId | 'abs', label: string) => {
    onAddExerciseToSplit(target, ex.id);
    setAddingId(null);
    setAddedToast(`Added ${ex.name} to ${label}`);
    window.setTimeout(() => setAddedToast(null), 2600);
  };

  return (
    <div className="space-y-6 pb-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
            100% Home Bodyweight &amp; Pull-up Bar · {EXERCISES.length} Movements
          </p>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white mt-1">
            Calisthenics Exercise Library
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
            Explore progressions, form cues, joint-safe substitutes, and add any exercise to your weekly split.
          </p>
        </div>

        {/* Search Input */}
        <div className="relative w-full sm:w-72">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search push-ups, hamstrings..."
            className="w-full min-h-[44px] pl-10 pr-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-sm text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-orange-500"
          />
        </div>
      </div>

      {/* Confirmation Toast */}
      {addedToast && (
        <div className="rounded-xl bg-emerald-600 text-white px-4 py-3 text-sm font-medium flex items-center gap-2">
          <Check className="w-4 h-4 shrink-0" />
          <span>{addedToast}</span>
        </div>
      )}

      {/* Filter Bar */}
      <div className="space-y-3">
        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1">
          {MUSCLE_FILTERS.map((m) => (
            <button
              key={m}
              type="button"
              onClick={() => setMuscleFilter(m)}
              className={`min-h-[40px] px-3.5 rounded-xl text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                muscleFilter === m
                  ? 'bg-slate-900 dark:bg-white text-white dark:text-slate-900'
                  : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              {m}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1">
          {EQUIPMENT_FILTERS.map((eq) => (
            <button
              key={eq}
              type="button"
              onClick={() => setEquipmentFilter(eq)}
              className={`min-h-[38px] px-3 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                equipmentFilter === eq
                  ? 'bg-orange-600 text-white'
                  : 'bg-slate-100 dark:bg-slate-800/70 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-800'
              }`}
            >
              {eq === 'All' ? 'All Equipment' : eq}
            </button>
          ))}
        </div>
      </div>

      {/* Results Grid */}
      {filtered.length === 0 ? (
        <div className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-10 text-center">
          <p className="font-display text-lg font-semibold text-slate-900 dark:text-white">
            No matching calisthenics exercises
          </p>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            Try clearing your search or switching the muscle or equipment filter.
          </p>
          <button
            type="button"
            onClick={() => {
              setQuery('');
              setMuscleFilter('All');
              setEquipmentFilter('All');
            }}
            className="mt-4 min-h-[44px] px-5 rounded-xl bg-slate-900 dark:bg-white text-white dark:text-slate-900 text-xs font-semibold"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map((ex) => {
            const isExpanded = expandedId === ex.id;
            const isAdding = addingId === ex.id;
            const regression = ex.regressionId ? getExerciseById(ex.regressionId) : null;
            const progression = ex.progressionId ? getExerciseById(ex.progressionId) : null;

            return (
              <article
                key={ex.id}
                className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        {ex.equipment} · {ex.difficulty}
                      </p>
                      <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white mt-0.5">
                        {ex.name}
                      </h2>
                    </div>
                    <span className="font-mono tabular-nums text-xs font-semibold text-slate-700 dark:text-slate-300 shrink-0 pt-0.5">
                      {ex.defaultSets}×{formatTargetLabel(ex.defaultTarget, ex.trackingType)}
                    </span>
                  </div>

                  <p className="text-xs font-medium text-orange-700 dark:text-orange-400 mt-2">
                    Primary: {ex.primaryMuscles.join(', ')}
                    {ex.secondaryMuscles.length > 0 && (
                      <span className="text-slate-500 dark:text-slate-400 font-normal">
                        {' '}
                        · Secondary: {ex.secondaryMuscles.join(', ')}
                      </span>
                    )}
                  </p>

                  <p className="text-xs text-slate-600 dark:text-slate-300 mt-2.5 leading-relaxed">
                    {ex.formCues[0]}
                  </p>

                  {isExpanded && (
                    <div className="mt-4 pt-4 border-t border-slate-100 dark:border-slate-800 space-y-3 text-xs">
                      <div>
                        <p className="font-semibold text-slate-900 dark:text-white">Form Cues</p>
                        <ul className="mt-1.5 space-y-1 text-slate-600 dark:text-slate-300 list-disc pl-4">
                          {ex.formCues.map((cue, idx) => (
                            <li key={idx}>{cue}</li>
                          ))}
                        </ul>
                      </div>

                      <div className="flex items-start gap-2 text-slate-600 dark:text-slate-300 bg-slate-50 dark:bg-slate-800/60 rounded-xl p-3">
                        <ShieldAlert className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                        <span>{ex.safetyNote}</span>
                      </div>

                      {(regression || progression) && (
                        <div>
                          <p className="font-semibold text-slate-900 dark:text-white">
                            Progression Path
                          </p>
                          <div className="mt-1 flex flex-wrap items-center gap-1.5 text-slate-600 dark:text-slate-300">
                            {regression && (
                              <>
                                <span>Easier: {regression.name}</span>
                                <ArrowRight className="w-3 h-3 text-slate-400" />
                              </>
                            )}
                            <span className="font-semibold text-slate-900 dark:text-white">
                              {ex.name}
                            </span>
                            {progression && (
                              <>
                                <ArrowRight className="w-3 h-3 text-slate-400" />
                                <span className="text-orange-600 dark:text-orange-400 font-medium">
                                  Next: {progression.name}
                                </span>
                              </>
                            )}
                          </div>
                        </div>
                      )}

                      {ex.substitutes.length > 0 && (
                        <div>
                          <p className="font-semibold text-slate-900 dark:text-white">
                            Same-Muscle Substitutes
                          </p>
                          <p className="text-slate-500 dark:text-slate-400 mt-1">
                            {ex.substitutes.map((id) => getExerciseById(id).name).join(' · ')}
                          </p>
                        </div>
                      )}
                    </div>
                  )}
                </div>

                {/* Card Footer Actions */}
                <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800">
                  {isAdding ? (
                    <div className="space-y-2">
                      <p className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                        Add to which workout?
                      </p>
                      <div className="grid grid-cols-2 gap-1.5">
                        {TARGET_WORKOUT_OPTIONS.map((opt) => (
                          <button
                            key={opt.id}
                            type="button"
                            onClick={() => handleAdd(ex, opt.id, opt.label)}
                            className="min-h-[38px] px-2.5 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-orange-600 hover:text-white text-xs font-medium text-slate-800 dark:text-slate-200 transition-colors"
                          >
                            {opt.label}
                          </button>
                        ))}
                      </div>
                      <button
                        type="button"
                        onClick={() => setAddingId(null)}
                        className="w-full text-xs text-slate-500 hover:text-slate-800 dark:hover:text-slate-200 pt-1"
                      >
                        Cancel
                      </button>
                    </div>
                  ) : (
                    <div className="flex items-center justify-between gap-2">
                      <button
                        type="button"
                        onClick={() => setExpandedId(isExpanded ? null : ex.id)}
                        className="min-h-[40px] px-2 -ml-2 flex items-center gap-1 text-xs font-semibold text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white"
                      >
                        {isExpanded ? (
                          <>
                            Hide Details <ChevronUp className="w-4 h-4" />
                          </>
                        ) : (
                          <>
                            Form &amp; Substitutes <ChevronDown className="w-4 h-4" />
                          </>
                        )}
                      </button>

                      <button
                        type="button"
                        onClick={() => setAddingId(ex.id)}
                        className="min-h-[40px] px-3.5 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-orange-600 hover:text-white text-slate-800 dark:text-slate-200 text-xs font-semibold flex items-center gap-1.5 transition-colors whitespace-nowrap"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        Add to Split
                      </button>
                    </div>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}

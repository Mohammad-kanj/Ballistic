import {
  ArrowRight,
  Check,
  ChevronDown,
  ChevronUp,
  Plus,
  Search,
  ShieldAlert,
  X,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import { EXERCISES, getExerciseById } from '../data/exercises';
import {
  EquipmentType,
  Exercise,
  MuscleGroup,
  SplitId,
  TrackingType,
} from '../types/fitness';
import { formatTargetLabel } from '../utils/format';
import { MuscleDiagram } from './MuscleDiagram';

interface LibraryViewProps {
  customExercises: Exercise[];
  onAddExerciseToSplit: (splitId: SplitId | 'abs', exerciseId: string) => void;
  onCreateCustomExercise: (
    exercise: Omit<Exercise, 'id' | 'isCustom'>,
    addToSplit?: SplitId | 'abs'
  ) => void;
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
  'Resistance Band',
  'Chair / Bench',
  'Wall / Towel',
];

const TARGET_WORKOUT_OPTIONS: { id: SplitId | 'abs'; label: string }[] = [
  { id: 'push', label: 'Push Day' },
  { id: 'pull', label: 'Pull Day' },
  { id: 'legs', label: 'Legs Day' },
  { id: 'upper', label: 'Upper Day' },
  { id: 'abs', label: 'Abs Finisher' },
];

export function LibraryView({
  customExercises,
  onAddExerciseToSplit,
  onCreateCustomExercise,
}: LibraryViewProps) {
  const [query, setQuery] = useState('');
  const [muscleFilter, setMuscleFilter] = useState<'All' | MuscleGroup>('All');
  const [equipmentFilter, setEquipmentFilter] = useState<'All' | EquipmentType>('All');
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [addingId, setAddingId] = useState<string | null>(null);
  const [addedToast, setAddedToast] = useState<string | null>(null);
  const [showCreateSheet, setShowCreateSheet] = useState(false);

  // Custom exercise form state
  const [cName, setCName] = useState('');
  const [cPrimary, setCPrimary] = useState<MuscleGroup>('Chest');
  const [cSecondary, setCSecondary] = useState<MuscleGroup | ''>('Triceps');
  const [cEquipment, setCEquipment] = useState<EquipmentType>('Floor');
  const [cTracking, setCTracking] = useState<TrackingType>('reps');
  const [cSets, setCSets] = useState(3);
  const [cTarget, setCTarget] = useState(10);
  const [cHowTo, setCHowTo] = useState('');
  const [cSplit, setCSplit] = useState<SplitId | 'abs' | ''>('push');

  const allExercises = useMemo(
    () => [...customExercises, ...EXERCISES],
    [customExercises]
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return allExercises.filter((ex) => {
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
  }, [allExercises, query, muscleFilter, equipmentFilter]);

  const showToast = (msg: string) => {
    setAddedToast(msg);
    window.setTimeout(() => setAddedToast(null), 2600);
  };

  const handleAdd = (ex: Exercise, target: SplitId | 'abs', label: string) => {
    onAddExerciseToSplit(target, ex.id);
    setAddingId(null);
    showToast(`Added ${ex.name} to ${label}`);
  };

  const handleCreateSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = cName.trim();
    if (!trimmed) return;
    onCreateCustomExercise(
      {
        name: trimmed,
        splitTags: cSplit && cSplit !== 'abs' ? [cSplit] : ['push', 'pull', 'legs', 'upper'],
        primaryMuscles: [cPrimary],
        secondaryMuscles: cSecondary && cSecondary !== cPrimary ? [cSecondary] : [],
        equipment: cEquipment,
        difficulty: 'Intermediate',
        trackingType: cTracking,
        defaultSets: Math.max(1, Math.min(8, cSets)),
        defaultTarget: Math.max(1, Math.min(180, cTarget)),
        defaultRestSeconds: 90,
        formCues: [
          cHowTo.trim() ||
            'Move through a full, controlled range of motion with braced core and steady breathing.',
        ],
        safetyNote: 'Stop a set immediately if you feel sharp joint pain.',
        substitutes: [],
        isAbs: cSplit === 'abs',
      },
      cSplit || undefined
    );
    setCName('');
    setCHowTo('');
    setShowCreateSheet(false);
    showToast(`Created ${trimmed}`);
  };

  return (
    <div className="space-y-4 pb-6">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-xs font-medium text-[var(--text-muted)]">
            Pull-up Bar · Bands · Floor · {allExercises.length} Moves
          </p>
          <h1 className="font-display text-2xl font-bold text-[var(--text-primary)] mt-0.5">
            Exercise Library
          </h1>
        </div>
        <button
          type="button"
          onClick={() => setShowCreateSheet(true)}
          className="btn-outline-accent min-h-[42px] px-3 rounded-xl text-xs font-semibold flex items-center gap-1.5 whitespace-nowrap shrink-0"
        >
          <Plus className="w-4 h-4" />
          New Move
        </button>
      </div>

      {/* Search */}
      <div className="relative">
        <Search className="w-4 h-4 text-[var(--text-muted)] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search push-ups, band face pulls, hamstrings..."
          className="w-full min-h-[44px] pl-10 pr-4 rounded-xl bg-[var(--surface)] border border-[var(--border-strong)] text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none focus:border-[var(--accent)]"
        />
      </div>

      {addedToast && (
        <div className="rounded-xl border border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)] px-4 py-3 text-xs font-semibold flex items-center gap-2">
          <Check className="w-4 h-4 shrink-0" />
          <span>{addedToast}</span>
        </div>
      )}

      {/* Muscle Filters */}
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
        <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-8 text-center">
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
        <div className="space-y-3">
          {filtered.map((ex) => {
            const isExpanded = expandedId === ex.id;
            const isAdding = addingId === ex.id;
            const regression = ex.regressionId
              ? getExerciseById(ex.regressionId, customExercises)
              : null;
            const progression = ex.progressionId
              ? getExerciseById(ex.progressionId, customExercises)
              : null;

            return (
              <article
                key={ex.id}
                className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="text-xs text-[var(--text-muted)]">
                      {ex.equipment} · {ex.difficulty}
                      {ex.isCustom ? ' · Custom' : ''}
                    </p>
                    <h2 className="font-display text-lg font-bold text-[var(--text-primary)] mt-0.5">
                      {ex.name}
                    </h2>
                  </div>
                  <span className="font-mono tabular-nums text-xs font-semibold text-[var(--accent)] shrink-0 pt-0.5">
                    {ex.defaultSets}×{formatTargetLabel(ex.defaultTarget, ex.trackingType)}
                  </span>
                </div>

                <p className="text-xs text-[var(--text-secondary)] mt-1.5">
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

                {isExpanded && (
                  <div className="mt-3.5 pt-3.5 border-t border-[var(--border)] space-y-3 text-xs">
                    {/* Muscle Diagram with Muscle Names */}
                    <MuscleDiagram
                      primaryMuscles={ex.primaryMuscles}
                      secondaryMuscles={ex.secondaryMuscles}
                    />

                    {/* How to perform correctly */}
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

                    <div className="flex items-start gap-2 rounded-xl border border-[var(--border)] bg-[var(--bg)]/60 p-3 text-[var(--text-secondary)]">
                      <ShieldAlert className="w-4 h-4 text-[var(--accent)] shrink-0 mt-0.5" />
                      <span>
                        <strong className="text-[var(--text-primary)]">Safety:</strong>{' '}
                        {ex.safetyNote}
                      </span>
                    </div>

                    {(regression || progression) && (
                      <div>
                        <p className="font-semibold text-[var(--text-primary)]">
                          Overload Progression Ladder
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

                <div className="mt-3.5 pt-3 border-t border-[var(--border)]">
                  {isAdding ? (
                    <div className="space-y-2">
                      <p className="text-xs font-semibold text-[var(--text-secondary)]">
                        Add to which split?
                      </p>
                      <div className="grid grid-cols-2 gap-2">
                        {TARGET_WORKOUT_OPTIONS.map((opt) => (
                          <button
                            key={opt.id}
                            type="button"
                            onClick={() => handleAdd(ex, opt.id, opt.label)}
                            className="btn-outline-accent min-h-[40px] px-3 rounded-xl text-xs font-semibold"
                          >
                            {opt.label}
                          </button>
                        ))}
                      </div>
                      <button
                        type="button"
                        onClick={() => setAddingId(null)}
                        className="btn-outline-neutral w-full min-h-[38px] rounded-xl text-xs font-semibold"
                      >
                        Cancel
                      </button>
                    </div>
                  ) : (
                    <div className="grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        onClick={() => setExpandedId(isExpanded ? null : ex.id)}
                        className="btn-outline-neutral min-h-[42px] px-3 rounded-xl text-xs font-semibold flex items-center justify-center gap-1"
                      >
                        {isExpanded ? (
                          <>
                            Hide Diagram <ChevronUp className="w-3.5 h-3.5" />
                          </>
                        ) : (
                          <>
                            Muscles &amp; Form <ChevronDown className="w-3.5 h-3.5" />
                          </>
                        )}
                      </button>

                      <button
                        type="button"
                        onClick={() => setAddingId(ex.id)}
                        className="btn-outline-accent min-h-[42px] px-3 rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5"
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

      {/* Custom Exercise Creator Bottom Sheet */}
      {showCreateSheet && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-black/70 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-label="Create custom exercise"
        >
          <form
            onSubmit={handleCreateSubmit}
            className="w-full max-w-[430px] bg-[var(--surface)] rounded-t-3xl border-t border-x border-[var(--border-strong)] p-5 pb-7 max-h-[88dvh] overflow-y-auto space-y-4"
          >
            <div className="w-10 h-1 bg-[var(--border-strong)] rounded-full mx-auto" />

            <div className="flex items-start justify-between">
              <div>
                <h2 className="font-display text-xl font-bold text-[var(--text-primary)]">
                  Add Custom Exercise
                </h2>
                <p className="text-xs text-[var(--text-muted)] mt-0.5">
                  Save your own home or band variation directly to Ballistic.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowCreateSheet(false)}
                aria-label="Close"
                className="btn-outline-neutral min-h-[40px] min-w-[40px] flex items-center justify-center rounded-xl"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-3">
              <div>
                <label className="text-xs font-semibold text-[var(--text-secondary)] block mb-1">
                  Exercise Name
                </label>
                <input
                  type="text"
                  required
                  value={cName}
                  onChange={(e) => setCName(e.target.value)}
                  placeholder="e.g. Banded Chest Flyes"
                  className="w-full min-h-[44px] px-3.5 rounded-xl bg-[var(--bg)] border border-[var(--border-strong)] text-sm text-[var(--text-primary)]"
                />
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label className="text-xs font-semibold text-[var(--text-secondary)] block mb-1">
                    Primary Muscle
                  </label>
                  <select
                    value={cPrimary}
                    onChange={(e) => setCPrimary(e.target.value as MuscleGroup)}
                    className="w-full min-h-[44px] px-3 rounded-xl bg-[var(--bg)] border border-[var(--border-strong)] text-xs text-[var(--text-primary)]"
                  >
                    {MUSCLE_FILTERS.filter((m) => m !== 'All').map((m) => (
                      <option key={m} value={m}>
                        {m}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="text-xs font-semibold text-[var(--text-secondary)] block mb-1">
                    Secondary Muscle
                  </label>
                  <select
                    value={cSecondary}
                    onChange={(e) => setCSecondary(e.target.value as MuscleGroup | '')}
                    className="w-full min-h-[44px] px-3 rounded-xl bg-[var(--bg)] border border-[var(--border-strong)] text-xs text-[var(--text-primary)]"
                  >
                    <option value="">None</option>
                    {MUSCLE_FILTERS.filter((m) => m !== 'All').map((m) => (
                      <option key={m} value={m}>
                        {m}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label className="text-xs font-semibold text-[var(--text-secondary)] block mb-1">
                    Equipment
                  </label>
                  <select
                    value={cEquipment}
                    onChange={(e) => setCEquipment(e.target.value as EquipmentType)}
                    className="w-full min-h-[44px] px-3 rounded-xl bg-[var(--bg)] border border-[var(--border-strong)] text-xs text-[var(--text-primary)]"
                  >
                    {EQUIPMENT_FILTERS.filter((e) => e !== 'All').map((eq) => (
                      <option key={eq} value={eq}>
                        {eq}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="text-xs font-semibold text-[var(--text-secondary)] block mb-1">
                    Track By
                  </label>
                  <select
                    value={cTracking}
                    onChange={(e) => setCTracking(e.target.value as TrackingType)}
                    className="w-full min-h-[44px] px-3 rounded-xl bg-[var(--bg)] border border-[var(--border-strong)] text-xs text-[var(--text-primary)]"
                  >
                    <option value="reps">Reps</option>
                    <option value="seconds">Hold (Seconds)</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label className="text-xs font-semibold text-[var(--text-secondary)] block mb-1">
                    Default Sets
                  </label>
                  <input
                    type="number"
                    min={1}
                    max={8}
                    value={cSets}
                    onChange={(e) => setCSets(Number(e.target.value))}
                    className="w-full min-h-[44px] px-3.5 rounded-xl bg-[var(--bg)] border border-[var(--border-strong)] font-mono text-sm text-[var(--text-primary)]"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-[var(--text-secondary)] block mb-1">
                    Default {cTracking === 'seconds' ? 'Seconds' : 'Reps'}
                  </label>
                  <input
                    type="number"
                    min={1}
                    max={180}
                    value={cTarget}
                    onChange={(e) => setCTarget(Number(e.target.value))}
                    className="w-full min-h-[44px] px-3.5 rounded-xl bg-[var(--bg)] border border-[var(--border-strong)] font-mono text-sm text-[var(--text-primary)]"
                  />
                </div>
              </div>

              <div>
                <label className="text-xs font-semibold text-[var(--text-secondary)] block mb-1">
                  How to Perform Correctly
                </label>
                <textarea
                  rows={2}
                  value={cHowTo}
                  onChange={(e) => setCHowTo(e.target.value)}
                  placeholder="Describe proper posture, range of motion, and tempo..."
                  className="w-full p-3 rounded-xl bg-[var(--bg)] border border-[var(--border-strong)] text-xs text-[var(--text-primary)]"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-[var(--text-secondary)] block mb-1">
                  Also Add To Split
                </label>
                <select
                  value={cSplit}
                  onChange={(e) => setCSplit(e.target.value as SplitId | 'abs' | '')}
                  className="w-full min-h-[44px] px-3 rounded-xl bg-[var(--bg)] border border-[var(--border-strong)] text-xs text-[var(--text-primary)]"
                >
                  <option value="">Library Only</option>
                  {TARGET_WORKOUT_OPTIONS.map((opt) => (
                    <option key={opt.id} value={opt.id}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <button
              type="submit"
              className="btn-outline-solid w-full min-h-[48px] rounded-xl font-semibold text-sm"
            >
              Save Exercise
            </button>
          </form>
        </div>
      )}
    </div>
  );
}

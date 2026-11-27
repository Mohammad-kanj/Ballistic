export type ThemeId = 'forest' | 'burgundy' | 'violet' | 'bw';

export type MuscleGroup =
  | 'Chest'
  | 'Back'
  | 'Shoulders'
  | 'Rear Delts'
  | 'Biceps'
  | 'Triceps'
  | 'Quads'
  | 'Hamstrings'
  | 'Glutes'
  | 'Calves'
  | 'Core'
  | 'Forearms';

export type EquipmentType =
  | 'Floor'
  | 'Pull-up Bar'
  | 'Resistance Band'
  | 'Chair / Bench'
  | 'Wall / Towel';

export type DifficultyLevel = 'Beginner' | 'Intermediate' | 'Advanced';

export type TrackingType = 'reps' | 'seconds';

export type SplitId = 'push' | 'pull' | 'legs' | 'upper';

export type NavTab = 'today' | 'stretch' | 'library' | 'progress' | 'settings';

export interface Exercise {
  id: string;
  name: string;
  splitTags: SplitId[];
  primaryMuscles: MuscleGroup[];
  secondaryMuscles: MuscleGroup[];
  equipment: EquipmentType;
  difficulty: DifficultyLevel;
  trackingType: TrackingType;
  defaultSets: number;
  defaultTarget: number; // reps or seconds
  defaultRestSeconds: number;
  formCues: string[];
  safetyNote: string;
  substitutes: string[];
  regressionId?: string;
  progressionId?: string;
  isAbs?: boolean;
  isCustom?: boolean;
}

export interface PlannedExercise {
  uid: string;
  exerciseId: string;
  sets: number;
  target: number;
  restSeconds: number;
  bandTension?: string; // e.g., "Light Band", "Medium Band"
  note?: string;
}

export interface WorkoutTemplate {
  id: SplitId;
  name: string;
  shortName: string;
  subtitle: string;
  focusAreas: string;
  estimatedMinutes: number;
  recommendedStretchId: string;
  coachingTip: string;
  exercises: PlannedExercise[];
}

export interface ActiveSetProgress {
  completed: boolean;
  actualTarget: number;
  completedAt?: string;
}

export interface ActiveSessionState {
  splitId: SplitId;
  startedAt: string;
  includeAbs: boolean;
  warmupDone: boolean;
  cooldownDone: boolean;
  overrides: Record<
    string,
    {
      exerciseId?: string;
      sets?: number;
      target?: number;
      restSeconds?: number;
      bandTension?: string;
    }
  >;
  setsProgress: Record<string, ActiveSetProgress[]>;
}

export interface CompletedExerciseLog {
  exerciseId: string;
  exerciseName: string;
  trackingType: TrackingType;
  primaryMuscles: MuscleGroup[];
  setsCompleted: number;
  totalVolume: number;
  bestSet: number;
  bandTension?: string;
}

export interface CompletedWorkout {
  id: string;
  splitId: SplitId;
  splitName: string;
  dateISO: string;
  completedAt: string;
  durationMinutes: number;
  includedAbs: boolean;
  warmupDone: boolean;
  cooldownDone: boolean;
  totalSets: number;
  totalReps: number;
  totalHoldSeconds: number;
  exercises: CompletedExerciseLog[];
}

export interface StretchStep {
  id: string;
  name: string;
  durationSeconds: number;
  targetArea: string;
  perSide?: boolean;
  cue: string;
  safetyTip: string;
}

export interface StretchRoutine {
  id: string;
  name: string;
  category: 'Warm-up' | 'Cool-down' | 'Mobility';
  recommendedFor?: SplitId | 'all';
  estimatedMinutes: number;
  description: string;
  steps: StretchStep[];
}

export interface WeightEntry {
  id: string;
  dateISO: string;
  weightKg: number;
  note?: string;
}

export interface BodyProfile {
  unitSystem: 'metric' | 'imperial';
  heightCm: number;
  weightKg: number;
  weeklyGoalDays: number;
}

export interface FitnessStoreData {
  profile: BodyProfile;
  weightHistory: WeightEntry[];
  customExercises: Exercise[];
  templates: Record<SplitId, WorkoutTemplate>;
  absFinisher: PlannedExercise[];
  weeklySchedule: Record<number, SplitId | 'rest'>;
  activeSession: ActiveSessionState | null;
  history: CompletedWorkout[];
  stretchCompletedDates: string[];
  theme: ThemeId;
  soundEnabled: boolean;
}

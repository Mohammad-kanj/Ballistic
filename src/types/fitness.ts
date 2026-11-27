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
  | 'Chair / Bench'
  | 'Wall / Towel';

export type DifficultyLevel = 'Beginner' | 'Intermediate' | 'Advanced';

export type TrackingType = 'reps' | 'seconds';

export type SplitId = 'push' | 'pull' | 'legs' | 'upper' | 'conditioning';

export type NavTab = 'today' | 'stretch' | 'library' | 'progress' | 'body';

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
  substitutes: string[]; // IDs of exercises targeting the same muscles
  regressionId?: string;
  progressionId?: string;
  isAbs?: boolean;
}

export interface PlannedExercise {
  uid: string; // unique row ID inside a workout template
  exerciseId: string;
  sets: number;
  target: number; // reps or seconds
  restSeconds: number;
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
  heroImage: string;
  coachingTip: string;
  exercises: PlannedExercise[];
}

export interface ActiveSetProgress {
  completed: boolean;
  actualTarget: number; // actual reps or seconds completed
  completedAt?: string;
}

export interface ActiveSessionState {
  splitId: SplitId;
  startedAt: string;
  includeAbs: boolean;
  warmupDone: boolean;
  cooldownDone: boolean;
  // keyed by PlannedExercise.uid
  overrides: Record<
    string,
    {
      exerciseId?: string;
      sets?: number;
      target?: number;
      restSeconds?: number;
    }
  >;
  // keyed by PlannedExercise.uid -> array of set progress
  setsProgress: Record<string, ActiveSetProgress[]>;
}

export interface CompletedExerciseLog {
  exerciseId: string;
  exerciseName: string;
  trackingType: TrackingType;
  primaryMuscles: MuscleGroup[];
  setsCompleted: number;
  totalVolume: number; // sum of reps or sum of seconds
  bestSet: number;
}

export interface CompletedWorkout {
  id: string;
  splitId: SplitId;
  splitName: string;
  dateISO: string; // YYYY-MM-DD
  completedAt: string; // ISO timestamp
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
  dailyWaterGoalMl: number;
  weeklyGoalDays: number;
}

export interface FitnessStoreData {
  profile: BodyProfile;
  weightHistory: WeightEntry[];
  // keyed by YYYY-MM-DD -> ml consumed
  waterByDate: Record<string, number>;
  // customizable workout templates
  templates: Record<SplitId, WorkoutTemplate>;
  absFinisher: PlannedExercise[];
  // scheduled split per weekday (0 = Sun, 1 = Mon ... 6 = Sat)
  weeklySchedule: Record<number, SplitId | 'rest'>;
  activeSession: ActiveSessionState | null;
  history: CompletedWorkout[];
  stretchCompletedDates: string[]; // YYYY-MM-DD list
  theme: 'light' | 'dark';
  soundEnabled: boolean;
}

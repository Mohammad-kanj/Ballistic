import { User, onAuthStateChanged } from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
} from 'firebase/firestore';
import { useCallback, useEffect, useRef, useState } from 'react';
import { getExerciseById } from '../data/exercises';
import {
  DEFAULT_ABS_FINISHER,
  DEFAULT_WEEKLY_SCHEDULE,
  DEFAULT_WORKOUT_TEMPLATES,
} from '../data/workouts';
import {
  OperationType,
  auth,
  db,
  handleFirestoreError,
  signInWithGoogle,
  signOutGoogle,
} from '../lib/firebase';
import {
  ActiveSessionState,
  ActiveSetProgress,
  BodyProfile,
  CompletedExerciseLog,
  CompletedWorkout,
  FitnessStoreData,
  MuscleGroup,
  PlannedExercise,
  SplitId,
  ThemeId,
  WeightEntry,
  WorkoutTemplate,
} from '../types/fitness';
import { calculateBMI, getTodayISO } from '../utils/format';

const STORAGE_KEY = 'ballistic_store_v3';

const VALID_THEMES: ThemeId[] = ['lime', 'bluegreen', 'silver', 'bw'];

const THEME_META_COLORS: Record<ThemeId, string> = {
  lime: '#050505',
  bluegreen: '#04090F',
  silver: '#060709',
  bw: '#000000',
};

function clamp(n: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, n));
}

function normalizeMuscleGroup(m: string): MuscleGroup {
  if (m === 'Chest') return 'Mid Chest';
  return m as MuscleGroup;
}

function sanitizePlanned(item: PlannedExercise): PlannedExercise {
  const ex = getExerciseById(item.exerciseId);
  const maxTarget = ex.trackingType === 'seconds' ? 180 : 30;
  return {
    ...item,
    sets: clamp(Number(item.sets) || ex.defaultSets, 1, 8),
    target: clamp(Number(item.target) || ex.defaultTarget, 1, maxTarget),
    restSeconds: clamp(Number(item.restSeconds) || ex.defaultRestSeconds, 30, 180),
    bandTension: ex.supportsBand ? item.bandTension : undefined,
  };
}

function toFirestorePlanned(item: PlannedExercise): Record<string, unknown> {
  const clean = sanitizePlanned(item);
  const out: Record<string, unknown> = {
    uid: clean.uid,
    exerciseId: clean.exerciseId,
    sets: clean.sets,
    target: clean.target,
    restSeconds: clean.restSeconds,
  };
  if (clean.bandTension) out.bandTension = clean.bandTension;
  if (clean.note) out.note = clean.note;
  return out;
}

function fromFirestorePlanned(raw: unknown): PlannedExercise | null {
  if (!raw || typeof raw !== 'object') return null;
  const obj = raw as Record<string, unknown>;
  if (typeof obj.uid !== 'string' || typeof obj.exerciseId !== 'string') return null;
  return sanitizePlanned({
    uid: obj.uid,
    exerciseId: obj.exerciseId,
    sets: Number(obj.sets ?? 3),
    target: Number(obj.target ?? 10),
    restSeconds: Number(obj.restSeconds ?? 90),
    bandTension: typeof obj.bandTension === 'string' ? obj.bandTension : undefined,
    note: typeof obj.note === 'string' ? obj.note : undefined,
  });
}

function toFirestoreExerciseLog(ex: CompletedExerciseLog): Record<string, unknown> {
  const out: Record<string, unknown> = {
    exerciseId: ex.exerciseId,
    exerciseName: ex.exerciseName,
    trackingType: ex.trackingType,
    primaryMuscles: ex.primaryMuscles,
    setsCompleted: ex.setsCompleted,
    totalVolume: ex.totalVolume,
    bestSet: ex.bestSet,
  };
  if (ex.bandTension) out.bandTension = ex.bandTension;
  return out;
}

function normalizeWorkoutHistory(items: CompletedWorkout[]): CompletedWorkout[] {
  return items.map((wk) => ({
    ...wk,
    exercises: (wk.exercises ?? []).map((ex) => ({
      ...ex,
      primaryMuscles: (ex.primaryMuscles ?? []).map((m) => normalizeMuscleGroup(String(m))),
    })),
  }));
}

function createInitialData(): FitnessStoreData {
  const today = getTodayISO();
  const initialWeight = 72;
  const initialHeight = 176;
  return {
    profile: {
      unitSystem: 'metric',
      age: 24,
      heightCm: initialHeight,
      weightKg: initialWeight,
      weeklyGoalDays: 4,
    },
    weightHistory: [
      {
        id: 'w-init',
        dateISO: today,
        weightKg: initialWeight,
        bmi: calculateBMI(initialWeight, initialHeight),
        note: 'Starting weight',
      },
    ],
    templates: structuredClone(DEFAULT_WORKOUT_TEMPLATES),
    absFinisher: structuredClone(DEFAULT_ABS_FINISHER),
    weeklySchedule: { ...DEFAULT_WEEKLY_SCHEDULE },
    activeSession: null,
    history: [],
    stretchCompletedDates: [],
    theme: 'lime',
  };
}

function loadStore(): FitnessStoreData {
  if (typeof window === 'undefined') return createInitialData();
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return createInitialData();
    const parsed = JSON.parse(raw) as Partial<FitnessStoreData>;
    const fallback = createInitialData();
    const theme = VALID_THEMES.includes(parsed.theme as ThemeId)
      ? (parsed.theme as ThemeId)
      : fallback.theme;

    const sanitizeTemplate = (
      tpl?: WorkoutTemplate,
      fb?: WorkoutTemplate
    ): WorkoutTemplate => {
      const base = tpl ?? fb!;
      return {
        ...fb!,
        ...base,
        recommendedStretchId: 'post-workout',
        exercises: (base.exercises ?? fb!.exercises).map(sanitizePlanned),
      };
    };

    return {
      ...fallback,
      ...parsed,
      theme,
      profile: {
        ...fallback.profile,
        ...(parsed.profile ?? {}),
        age: clamp(Number(parsed.profile?.age ?? fallback.profile.age), 10, 110),
        heightCm: clamp(Number(parsed.profile?.heightCm ?? fallback.profile.heightCm), 100, 250),
        weightKg: clamp(Number(parsed.profile?.weightKg ?? fallback.profile.weightKg), 25, 300),
      },
      templates: {
        push: sanitizeTemplate(parsed.templates?.push, fallback.templates.push),
        pull: sanitizeTemplate(parsed.templates?.pull, fallback.templates.pull),
        legs: sanitizeTemplate(parsed.templates?.legs, fallback.templates.legs),
        upper: sanitizeTemplate(parsed.templates?.upper, fallback.templates.upper),
      },
      absFinisher: (parsed.absFinisher?.length ? parsed.absFinisher : fallback.absFinisher).map(
        sanitizePlanned
      ),
      weeklySchedule: { ...fallback.weeklySchedule, ...(parsed.weeklySchedule ?? {}) },
      weightHistory: parsed.weightHistory ?? fallback.weightHistory,
      history: normalizeWorkoutHistory(parsed.history ?? []),
      stretchCompletedDates: parsed.stretchCompletedDates ?? [],
    };
  } catch {
    return createInitialData();
  }
}

export function getResolvedPlannedExercise(
  item: PlannedExercise,
  session: ActiveSessionState | null
): PlannedExercise {
  const override = session?.overrides?.[item.uid];
  if (!override) return item;
  const ex = getExerciseById(override.exerciseId ?? item.exerciseId);
  const maxTarget = ex.trackingType === 'seconds' ? 180 : 30;
  return {
    ...item,
    exerciseId: override.exerciseId ?? item.exerciseId,
    sets: clamp(override.sets ?? item.sets, 1, 8),
    target: clamp(override.target ?? item.target, 1, maxTarget),
    restSeconds: clamp(override.restSeconds ?? item.restSeconds, 30, 180),
    bandTension: ex.supportsBand
      ? override.bandTension !== undefined
        ? override.bandTension
        : item.bandTension
      : undefined,
  };
}

export function useFitnessStore() {
  const [data, setData] = useState<FitnessStoreData>(() => loadStore());
  const [user, setUser] = useState<User | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [authError, setAuthError] = useState<string | null>(null);

  const dataRef = useRef(data);
  dataRef.current = data;
  const backfilledUsersRef = useRef<Set<string>>(new Set());

  // Persist locally on every update
  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    } catch {
      // ignore storage quota errors
    }
  }, [data]);

  // Apply selected theme attribute & meta color
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', data.theme);
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) {
      meta.setAttribute('content', THEME_META_COLORS[data.theme]);
    }
  }, [data.theme]);

  // Ensure Firestore user profile document exists before writing logs or settings
  const ensureCloudUserProfile = useCallback(async (u: User) => {
    const profilePath = `users/${u.uid}`;
    const userRef = doc(db, 'users', u.uid);
    try {
      const snap = await getDoc(userRef);
      if (!snap.exists()) {
        const cur = dataRef.current;
        const payload: Record<string, unknown> = {
          uid: u.uid,
          age: clamp(Math.round(cur.profile.age), 10, 110),
          heightCm: clamp(Math.round(cur.profile.heightCm), 100, 250),
          weightKg: clamp(Math.round(cur.profile.weightKg * 10) / 10, 25, 300),
          unitSystem: cur.profile.unitSystem,
          theme: cur.theme,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        };
        if (u.displayName) payload.displayName = u.displayName.slice(0, 120);
        if (u.email) payload.email = u.email.slice(0, 200);
        await setDoc(userRef, payload);
      }
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, profilePath);
    }
  }, []);

  const syncProfileFieldsToCloud = useCallback(
    async (fields: Record<string, unknown>) => {
      const currentUser = auth.currentUser;
      if (!currentUser) return;
      const path = `users/${currentUser.uid}`;
      try {
        await ensureCloudUserProfile(currentUser);
        await updateDoc(doc(db, 'users', currentUser.uid), {
          ...fields,
          updatedAt: serverTimestamp(),
        });
      } catch (error) {
        handleFirestoreError(error, OperationType.UPDATE, path);
      }
    },
    [ensureCloudUserProfile]
  );

  const syncRoutineSettingsToCloud = useCallback(
    async (
      templates: Record<SplitId, WorkoutTemplate>,
      absFinisher: PlannedExercise[],
      targetUser?: User
    ) => {
      const currentUser = targetUser ?? auth.currentUser;
      if (!currentUser) return;
      const path = `users/${currentUser.uid}/settings/routine`;
      try {
        await ensureCloudUserProfile(currentUser);
        const routineRef = doc(db, 'users', currentUser.uid, 'settings', 'routine');
        const payload = {
          pushExercises: templates.push.exercises.slice(0, 20).map(toFirestorePlanned),
          pullExercises: templates.pull.exercises.slice(0, 20).map(toFirestorePlanned),
          legsExercises: templates.legs.exercises.slice(0, 20).map(toFirestorePlanned),
          upperExercises: templates.upper.exercises.slice(0, 20).map(toFirestorePlanned),
          absFinisher: absFinisher.slice(0, 12).map(toFirestorePlanned),
          updatedAt: serverTimestamp(),
        };
        const snap = await getDoc(routineRef);
        if (snap.exists()) {
          await updateDoc(routineRef, payload);
        } else {
          await setDoc(routineRef, {
            ownerId: currentUser.uid,
            ...payload,
          });
        }
      } catch (error) {
        handleFirestoreError(error, OperationType.WRITE, path);
      }
    },
    [ensureCloudUserProfile]
  );

  const saveWorkoutLogToCloud = useCallback(
    async (workout: CompletedWorkout, targetUser?: User) => {
      const currentUser = targetUser ?? auth.currentUser;
      if (!currentUser || workout.exercises.length === 0) return;
      const path = `users/${currentUser.uid}/workoutLogs/${workout.id}`;
      try {
        await ensureCloudUserProfile(currentUser);
        const ref = doc(db, 'users', currentUser.uid, 'workoutLogs', workout.id);
        const snap = await getDoc(ref);
        if (snap.exists()) return;
        await setDoc(ref, {
          ownerId: currentUser.uid,
          splitId: workout.splitId,
          splitName: workout.splitName.slice(0, 64),
          dateISO: workout.dateISO,
          completedAt: workout.completedAt,
          includedAbs: Boolean(workout.includedAbs),
          warmupDone: Boolean(workout.warmupDone),
          cooldownDone: Boolean(workout.cooldownDone),
          totalSets: clamp(workout.totalSets, 1, 200),
          totalReps: clamp(workout.totalReps, 0, 5000),
          totalHoldSeconds: clamp(workout.totalHoldSeconds, 0, 10000),
          exercises: workout.exercises.slice(0, 25).map(toFirestoreExerciseLog),
          createdAt: serverTimestamp(),
        });
      } catch (error) {
        handleFirestoreError(error, OperationType.CREATE, path);
      }
    },
    [ensureCloudUserProfile]
  );

  const saveStretchLogToCloud = useCallback(
    async (dateISO: string, targetUser?: User) => {
      const currentUser = targetUser ?? auth.currentUser;
      if (!currentUser || !/^\d{4}-\d{2}-\d{2}$/.test(dateISO)) return;
      const path = `users/${currentUser.uid}/stretchLogs/${dateISO}`;
      try {
        await ensureCloudUserProfile(currentUser);
        const ref = doc(db, 'users', currentUser.uid, 'stretchLogs', dateISO);
        const snap = await getDoc(ref);
        if (snap.exists()) return;
        await setDoc(ref, {
          ownerId: currentUser.uid,
          dateISO,
          createdAt: serverTimestamp(),
        });
      } catch (error) {
        handleFirestoreError(error, OperationType.CREATE, path);
      }
    },
    [ensureCloudUserProfile]
  );

  // Listen to Firebase Auth state & sync Profile, WeightLogs, WorkoutLogs, StretchLogs, and Routine Settings
  useEffect(() => {
    let unsubProfile: (() => void) | null = null;
    let unsubWeightLogs: (() => void) | null = null;
    let unsubWorkoutLogs: (() => void) | null = null;
    let unsubStretchLogs: (() => void) | null = null;
    let unsubRoutine: (() => void) | null = null;

    const cleanupListeners = () => {
      unsubProfile?.();
      unsubWeightLogs?.();
      unsubWorkoutLogs?.();
      unsubStretchLogs?.();
      unsubRoutine?.();
      unsubProfile = null;
      unsubWeightLogs = null;
      unsubWorkoutLogs = null;
      unsubStretchLogs = null;
      unsubRoutine = null;
    };

    const unsubAuth = onAuthStateChanged(auth, (nextUser) => {
      cleanupListeners();

      setUser(nextUser);
      setAuthLoading(false);

      if (!nextUser) return;

      const uid = nextUser.uid;
      const userPath = `users/${uid}`;
      const weightLogsPath = `users/${uid}/weightLogs`;
      const workoutLogsPath = `users/${uid}/workoutLogs`;
      const stretchLogsPath = `users/${uid}/stretchLogs`;
      const routinePath = `users/${uid}/settings/routine`;

      void ensureCloudUserProfile(nextUser).then(() => {
        // 1. Real-time listener for user profile (Age, Height, Weight, Units, Theme)
        unsubProfile = onSnapshot(
          doc(db, 'users', uid),
          (snap) => {
            if (!snap.exists()) return;
            const d = snap.data();
            setData((prev) => ({
              ...prev,
              theme: VALID_THEMES.includes(d.theme as ThemeId)
                ? (d.theme as ThemeId)
                : prev.theme,
              profile: {
                ...prev.profile,
                age: typeof d.age === 'number' ? clamp(d.age, 10, 110) : prev.profile.age,
                heightCm:
                  typeof d.heightCm === 'number'
                    ? clamp(d.heightCm, 100, 250)
                    : prev.profile.heightCm,
                weightKg:
                  typeof d.weightKg === 'number'
                    ? clamp(d.weightKg, 25, 300)
                    : prev.profile.weightKg,
                unitSystem:
                  d.unitSystem === 'imperial' || d.unitSystem === 'metric'
                    ? d.unitSystem
                    : prev.profile.unitSystem,
              },
            }));
          },
          (error) => {
            handleFirestoreError(error, OperationType.GET, userPath);
          }
        );

        // 2. Real-time listener for weight + BMI logs
        const weightQuery = query(
          collection(db, 'users', uid, 'weightLogs'),
          where('ownerId', '==', uid)
        );
        unsubWeightLogs = onSnapshot(
          weightQuery,
          (snap) => {
            const entries: WeightEntry[] = snap.docs
              .map((docSnap) => {
                const raw = docSnap.data();
                return {
                  id: docSnap.id,
                  dateISO: String(raw.dateISO ?? getTodayISO()),
                  weightKg: Number(raw.weightKg ?? 72),
                  bmi: typeof raw.bmi === 'number' ? raw.bmi : undefined,
                };
              })
              .sort((a, b) => b.dateISO.localeCompare(a.dateISO) || b.id.localeCompare(a.id));

            if (entries.length > 0) {
              setData((prev) => ({
                ...prev,
                weightHistory: entries,
              }));
            }
          },
          (error) => {
            handleFirestoreError(error, OperationType.LIST, weightLogsPath);
          }
        );

        // 3. Real-time listener for workout progression logs
        const workoutQuery = query(
          collection(db, 'users', uid, 'workoutLogs'),
          where('ownerId', '==', uid)
        );
        unsubWorkoutLogs = onSnapshot(
          workoutQuery,
          (snap) => {
            const workouts: CompletedWorkout[] = snap.docs
              .map((docSnap) => {
                const raw = docSnap.data();
                const rawExercises = Array.isArray(raw.exercises) ? raw.exercises : [];
                return {
                  id: docSnap.id,
                  splitId: (raw.splitId as SplitId) ?? 'push',
                  splitName: String(raw.splitName ?? 'Workout'),
                  dateISO: String(raw.dateISO ?? getTodayISO()),
                  completedAt: String(raw.completedAt ?? new Date().toISOString()),
                  includedAbs: Boolean(raw.includedAbs),
                  warmupDone: Boolean(raw.warmupDone),
                  cooldownDone: Boolean(raw.cooldownDone),
                  totalSets: Number(raw.totalSets ?? 0),
                  totalReps: Number(raw.totalReps ?? 0),
                  totalHoldSeconds: Number(raw.totalHoldSeconds ?? 0),
                  exercises: rawExercises.map((ex: Record<string, unknown>) => ({
                    exerciseId: String(ex.exerciseId ?? ''),
                    exerciseName: String(ex.exerciseName ?? ''),
                    trackingType:
                      ex.trackingType === 'seconds' ? ('seconds' as const) : ('reps' as const),
                    primaryMuscles: Array.isArray(ex.primaryMuscles)
                      ? ex.primaryMuscles.map((m) => normalizeMuscleGroup(String(m)))
                      : [],
                    setsCompleted: Number(ex.setsCompleted ?? 0),
                    totalVolume: Number(ex.totalVolume ?? 0),
                    bestSet: Number(ex.bestSet ?? 0),
                    bandTension:
                      typeof ex.bandTension === 'string' ? ex.bandTension : undefined,
                  })),
                };
              })
              .sort((a, b) => b.completedAt.localeCompare(a.completedAt));

            if (workouts.length > 0) {
              setData((prev) => ({
                ...prev,
                history: workouts,
              }));
            } else if (
              !backfilledUsersRef.current.has(`wk-${uid}`) &&
              dataRef.current.history.length > 0
            ) {
              backfilledUsersRef.current.add(`wk-${uid}`);
              dataRef.current.history.slice(0, 20).forEach((localWk) => {
                void saveWorkoutLogToCloud(localWk, nextUser);
              });
            }
          },
          (error) => {
            handleFirestoreError(error, OperationType.LIST, workoutLogsPath);
          }
        );

        // 4. Real-time listener for mobility / stretch completion dates
        const stretchQuery = query(
          collection(db, 'users', uid, 'stretchLogs'),
          where('ownerId', '==', uid)
        );
        unsubStretchLogs = onSnapshot(
          stretchQuery,
          (snap) => {
            const dates = snap.docs
              .map((d) => String(d.data().dateISO ?? d.id))
              .sort((a, b) => b.localeCompare(a));

            if (dates.length > 0) {
              setData((prev) => ({
                ...prev,
                stretchCompletedDates: dates,
              }));
            } else if (
              !backfilledUsersRef.current.has(`st-${uid}`) &&
              dataRef.current.stretchCompletedDates.length > 0
            ) {
              backfilledUsersRef.current.add(`st-${uid}`);
              dataRef.current.stretchCompletedDates.slice(0, 30).forEach((dateISO) => {
                void saveStretchLogToCloud(dateISO, nextUser);
              });
            }
          },
          (error) => {
            handleFirestoreError(error, OperationType.LIST, stretchLogsPath);
          }
        );

        // 5. Real-time listener for routine settings (customized splits & abs finisher)
        unsubRoutine = onSnapshot(
          doc(db, 'users', uid, 'settings', 'routine'),
          (snap) => {
            if (!snap.exists()) {
              if (!backfilledUsersRef.current.has(`rt-${uid}`)) {
                backfilledUsersRef.current.add(`rt-${uid}`);
                void syncRoutineSettingsToCloud(
                  dataRef.current.templates,
                  dataRef.current.absFinisher,
                  nextUser
                );
              }
              return;
            }
            const d = snap.data();
            const parseList = (arr: unknown, fallback: PlannedExercise[]): PlannedExercise[] => {
              if (!Array.isArray(arr)) return fallback;
              const parsed = arr
                .map(fromFirestorePlanned)
                .filter((x): x is PlannedExercise => x !== null);
              return parsed;
            };
            setData((prev) => ({
              ...prev,
              templates: {
                push: {
                  ...prev.templates.push,
                  exercises: parseList(d.pushExercises, prev.templates.push.exercises),
                },
                pull: {
                  ...prev.templates.pull,
                  exercises: parseList(d.pullExercises, prev.templates.pull.exercises),
                },
                legs: {
                  ...prev.templates.legs,
                  exercises: parseList(d.legsExercises, prev.templates.legs.exercises),
                },
                upper: {
                  ...prev.templates.upper,
                  exercises: parseList(d.upperExercises, prev.templates.upper.exercises),
                },
              },
              absFinisher: parseList(d.absFinisher, prev.absFinisher),
            }));
          },
          (error) => {
            handleFirestoreError(error, OperationType.GET, routinePath);
          }
        );
      });
    });

    return () => {
      unsubAuth();
      cleanupListeners();
    };
  }, [
    ensureCloudUserProfile,
    saveStretchLogToCloud,
    saveWorkoutLogToCloud,
    syncRoutineSettingsToCloud,
  ]);

  const signIn = useCallback(async () => {
    setAuthError(null);
    try {
      await signInWithGoogle();
    } catch (err) {
      const code = (err as { code?: string })?.code ?? '';
      if (code === 'auth/popup-closed-by-user' || code === 'auth/cancelled-popup-request') {
        return;
      }
      setAuthError('Google sign-in could not complete. Please allow popups and try again.');
    }
  }, []);

  const signOut = useCallback(async () => {
    setAuthError(null);
    try {
      await signOutGoogle();
    } catch {
      setAuthError('Could not sign out right now.');
    }
  }, []);

  const setTheme = useCallback(
    (theme: ThemeId) => {
      setData((prev) => ({ ...prev, theme }));
      void syncProfileFieldsToCloud({ theme });
    },
    [syncProfileFieldsToCloud]
  );

  const toggleIncludeAbs = useCallback((splitId: SplitId) => {
    setData((prev) => {
      const current: ActiveSessionState =
        prev.activeSession && prev.activeSession.splitId === splitId
          ? prev.activeSession
          : {
              splitId,
              startedAt: new Date().toISOString(),
              includeAbs: true,
              warmupDone: false,
              cooldownDone: false,
              overrides: {},
              setsProgress: {},
            };
      return {
        ...prev,
        activeSession: {
          ...current,
          includeAbs: !current.includeAbs,
        },
      };
    });
  }, []);

  const markWarmupDone = useCallback((splitId: SplitId, done = true) => {
    setData((prev) => {
      const current: ActiveSessionState =
        prev.activeSession && prev.activeSession.splitId === splitId
          ? prev.activeSession
          : {
              splitId,
              startedAt: new Date().toISOString(),
              includeAbs: true,
              warmupDone: false,
              cooldownDone: false,
              overrides: {},
              setsProgress: {},
            };
      return {
        ...prev,
        activeSession: {
          ...current,
          warmupDone: done,
        },
      };
    });
  }, []);

  const toggleSetCompletion = useCallback(
    (
      splitId: SplitId,
      uid: string,
      setIndex: number,
      totalSets: number,
      targetValue: number,
      forceComplete?: boolean
    ) => {
      setData((prev) => {
        const current: ActiveSessionState =
          prev.activeSession && prev.activeSession.splitId === splitId
            ? prev.activeSession
            : {
                splitId,
                startedAt: new Date().toISOString(),
                includeAbs: true,
                warmupDone: false,
                cooldownDone: false,
                overrides: {},
                setsProgress: {},
              };

        const existingSets: ActiveSetProgress[] = Array.from(
          { length: totalSets },
          (_, idx) =>
            current.setsProgress[uid]?.[idx] ?? {
              completed: false,
              actualTarget: targetValue,
            }
        );

        const nextCompleted =
          forceComplete !== undefined
            ? forceComplete
            : !existingSets[setIndex]?.completed;

        existingSets[setIndex] = {
          completed: nextCompleted,
          actualTarget: targetValue,
          completedAt: nextCompleted ? new Date().toISOString() : undefined,
        };

        return {
          ...prev,
          activeSession: {
            ...current,
            setsProgress: {
              ...current.setsProgress,
              [uid]: existingSets,
            },
          },
        };
      });
    },
    []
  );

  const editPlannedExercise = useCallback(
    (
      splitId: SplitId,
      uid: string,
      isAbsItem: boolean,
      updates: { sets: number; target: number; restSeconds: number; bandTension?: string },
      scope: 'session' | 'template'
    ) => {
      const safeUpdates = {
        sets: clamp(updates.sets, 1, 8),
        target: clamp(updates.target, 1, 180),
        restSeconds: clamp(updates.restSeconds, 30, 180),
        bandTension: updates.bandTension,
      };

      const prev = dataRef.current;
      const nextTemplates = { ...prev.templates };
      let nextAbs = prev.absFinisher;

      if (scope === 'template') {
        if (isAbsItem) {
          nextAbs = prev.absFinisher.map((item) =>
            item.uid === uid ? { ...item, ...safeUpdates } : item
          );
        } else {
          const tpl = prev.templates[splitId];
          nextTemplates[splitId] = {
            ...tpl,
            exercises: tpl.exercises.map((item) =>
              item.uid === uid ? { ...item, ...safeUpdates } : item
            ),
          };
        }
      }

      setData((cur) => {
        const current: ActiveSessionState =
          cur.activeSession && cur.activeSession.splitId === splitId
            ? cur.activeSession
            : {
                splitId,
                startedAt: new Date().toISOString(),
                includeAbs: true,
                warmupDone: false,
                cooldownDone: false,
                overrides: {},
                setsProgress: {},
              };

        const nextOverrides = { ...current.overrides };
        if (scope === 'session') {
          nextOverrides[uid] = {
            ...(nextOverrides[uid] ?? {}),
            ...safeUpdates,
          };
        } else if (nextOverrides[uid]) {
          nextOverrides[uid] = {
            exerciseId: nextOverrides[uid].exerciseId,
          };
        }

        const prevProgress = current.setsProgress[uid];
        const nextSetsProgress = { ...current.setsProgress };
        if (prevProgress) {
          nextSetsProgress[uid] = Array.from({ length: safeUpdates.sets }, (_, idx) => {
            const old = prevProgress[idx];
            if (old) {
              return {
                ...old,
                actualTarget: old.completed ? old.actualTarget : safeUpdates.target,
              };
            }
            return { completed: false, actualTarget: safeUpdates.target };
          });
        }

        return {
          ...cur,
          templates: scope === 'template' ? nextTemplates : cur.templates,
          absFinisher: scope === 'template' ? nextAbs : cur.absFinisher,
          activeSession: {
            ...current,
            overrides: nextOverrides,
            setsProgress: nextSetsProgress,
          },
        };
      });

      if (scope === 'template') {
        void syncRoutineSettingsToCloud(nextTemplates, nextAbs);
      }
    },
    [syncRoutineSettingsToCloud]
  );

  const swapExercise = useCallback(
    (
      splitId: SplitId,
      uid: string,
      isAbsItem: boolean,
      newExerciseId: string,
      scope: 'session' | 'template'
    ) => {
      const prev = dataRef.current;
      const nextEx = getExerciseById(newExerciseId);
      const safeTarget = clamp(
        nextEx.defaultTarget,
        1,
        nextEx.trackingType === 'seconds' ? 180 : 30
      );
      const safeRest = clamp(nextEx.defaultRestSeconds, 30, 180);
      const nextTemplates = { ...prev.templates };
      let nextAbs = prev.absFinisher;

      if (scope === 'template') {
        if (isAbsItem) {
          nextAbs = prev.absFinisher.map((item) =>
            item.uid === uid
              ? {
                  ...item,
                  exerciseId: newExerciseId,
                  target: safeTarget,
                  restSeconds: safeRest,
                  bandTension: nextEx.supportsBand ? item.bandTension : undefined,
                }
              : item
          );
        } else {
          const tpl = prev.templates[splitId];
          nextTemplates[splitId] = {
            ...tpl,
            exercises: tpl.exercises.map((item) =>
              item.uid === uid
                ? {
                    ...item,
                    exerciseId: newExerciseId,
                    target: safeTarget,
                    restSeconds: safeRest,
                    bandTension: nextEx.supportsBand ? item.bandTension : undefined,
                  }
                : item
            ),
          };
        }
      }

      setData((cur) => {
        const current: ActiveSessionState =
          cur.activeSession && cur.activeSession.splitId === splitId
            ? cur.activeSession
            : {
                splitId,
                startedAt: new Date().toISOString(),
                includeAbs: true,
                warmupDone: false,
                cooldownDone: false,
                overrides: {},
                setsProgress: {},
              };

        const nextOverrides = { ...current.overrides };
        if (scope === 'session') {
          nextOverrides[uid] = {
            ...(nextOverrides[uid] ?? {}),
            exerciseId: newExerciseId,
            target: safeTarget,
            restSeconds: safeRest,
            bandTension: nextEx.supportsBand ? nextOverrides[uid]?.bandTension : undefined,
          };
        } else {
          delete nextOverrides[uid];
        }

        const nextSetsProgress = { ...current.setsProgress };
        delete nextSetsProgress[uid];

        return {
          ...cur,
          templates: scope === 'template' ? nextTemplates : cur.templates,
          absFinisher: scope === 'template' ? nextAbs : cur.absFinisher,
          activeSession: {
            ...current,
            overrides: nextOverrides,
            setsProgress: nextSetsProgress,
          },
        };
      });

      if (scope === 'template') {
        void syncRoutineSettingsToCloud(nextTemplates, nextAbs);
      }
    },
    [syncRoutineSettingsToCloud]
  );

  const removeExerciseFromSplit = useCallback(
    (splitId: SplitId, uid: string, isAbsItem: boolean) => {
      const prev = dataRef.current;
      const nextTemplates = { ...prev.templates };
      let nextAbs = prev.absFinisher;

      if (isAbsItem) {
        nextAbs = prev.absFinisher.filter((item) => item.uid !== uid);
      } else {
        const tpl = prev.templates[splitId];
        nextTemplates[splitId] = {
          ...tpl,
          exercises: tpl.exercises.filter((item) => item.uid !== uid),
        };
      }

      setData((cur) => ({
        ...cur,
        templates: nextTemplates,
        absFinisher: nextAbs,
      }));

      void syncRoutineSettingsToCloud(nextTemplates, nextAbs);
    },
    [syncRoutineSettingsToCloud]
  );

  const finishWorkout = useCallback(
    (splitId: SplitId): CompletedWorkout | null => {
      const prev = dataRef.current;
      const tpl = prev.templates[splitId];
      const session =
        prev.activeSession && prev.activeSession.splitId === splitId
          ? prev.activeSession
          : null;

      const items: PlannedExercise[] = [
        ...tpl.exercises,
        ...(session?.includeAbs ?? true ? prev.absFinisher : []),
      ];

      const exerciseLogs: CompletedExerciseLog[] = [];
      let totalSets = 0;
      let totalReps = 0;
      let totalHoldSeconds = 0;

      for (const rawItem of items) {
        const resolved = getResolvedPlannedExercise(rawItem, session);
        const ex = getExerciseById(resolved.exerciseId);
        const progressArr = session?.setsProgress[rawItem.uid] ?? [];
        const completedSets = progressArr.filter((s) => s.completed);

        if (completedSets.length > 0) {
          const vol = completedSets.reduce((sum, s) => sum + s.actualTarget, 0);
          const best = Math.max(...completedSets.map((s) => s.actualTarget));
          totalSets += completedSets.length;
          if (ex.trackingType === 'seconds') {
            totalHoldSeconds += vol;
          } else {
            totalReps += vol;
          }
          exerciseLogs.push({
            exerciseId: ex.id,
            exerciseName: ex.name,
            trackingType: ex.trackingType,
            primaryMuscles: ex.primaryMuscles,
            setsCompleted: completedSets.length,
            totalVolume: vol,
            bestSet: best,
            bandTension: ex.supportsBand ? resolved.bandTension : undefined,
          });
        }
      }

      if (totalSets === 0) return null;

      const completedWorkout: CompletedWorkout = {
        id: `wk-${Date.now()}`,
        splitId,
        splitName: tpl.name,
        dateISO: getTodayISO(),
        completedAt: new Date().toISOString(),
        includedAbs: session?.includeAbs ?? true,
        warmupDone: session?.warmupDone ?? false,
        cooldownDone: session?.cooldownDone ?? false,
        totalSets,
        totalReps,
        totalHoldSeconds,
        exercises: exerciseLogs,
      };

      setData((cur) => ({
        ...cur,
        activeSession: null,
        history: [completedWorkout, ...cur.history],
      }));

      void saveWorkoutLogToCloud(completedWorkout);
      return completedWorkout;
    },
    [saveWorkoutLogToCloud]
  );

  const updateProfile = useCallback(
    (updates: Partial<BodyProfile>) => {
      const sanitized: Partial<BodyProfile> = { ...updates };
      if (sanitized.age !== undefined) sanitized.age = clamp(Math.round(sanitized.age), 10, 110);
      if (sanitized.heightCm !== undefined)
        sanitized.heightCm = clamp(Math.round(sanitized.heightCm), 100, 250);
      if (sanitized.weightKg !== undefined)
        sanitized.weightKg = clamp(Math.round(sanitized.weightKg * 10) / 10, 25, 300);

      setData((prev) => ({
        ...prev,
        profile: {
          ...prev.profile,
          ...sanitized,
        },
      }));

      const cloudPatch: Record<string, unknown> = {};
      if (sanitized.age !== undefined) cloudPatch.age = sanitized.age;
      if (sanitized.heightCm !== undefined) cloudPatch.heightCm = sanitized.heightCm;
      if (sanitized.weightKg !== undefined) cloudPatch.weightKg = sanitized.weightKg;
      if (sanitized.unitSystem !== undefined) cloudPatch.unitSystem = sanitized.unitSystem;

      if (Object.keys(cloudPatch).length > 0) {
        void syncProfileFieldsToCloud(cloudPatch);
      }
    },
    [syncProfileFieldsToCloud]
  );

  const logWeight = useCallback(
    (weightKg: number, note?: string) => {
      const safeWeight = clamp(Math.round(weightKg * 10) / 10, 25, 300);
      const today = getTodayISO();
      const bmi = clamp(calculateBMI(safeWeight, dataRef.current.profile.heightCm), 8, 80);
      const entryId = `w-${Date.now()}`;
      const entry: WeightEntry = {
        id: entryId,
        dateISO: today,
        weightKg: safeWeight,
        bmi,
        note: note?.trim() || undefined,
      };

      setData((prev) => ({
        ...prev,
        profile: {
          ...prev.profile,
          weightKg: safeWeight,
        },
        weightHistory: [entry, ...prev.weightHistory].slice(0, 120),
      }));

      const currentUser = auth.currentUser;
      if (currentUser) {
        const logPath = `users/${currentUser.uid}/weightLogs/${entryId}`;
        void ensureCloudUserProfile(currentUser).then(async () => {
          try {
            await setDoc(doc(db, 'users', currentUser.uid, 'weightLogs', entryId), {
              ownerId: currentUser.uid,
              dateISO: today,
              weightKg: safeWeight,
              bmi,
              createdAt: serverTimestamp(),
            });
            await updateDoc(doc(db, 'users', currentUser.uid), {
              weightKg: safeWeight,
              updatedAt: serverTimestamp(),
            });
          } catch (error) {
            handleFirestoreError(error, OperationType.CREATE, logPath);
          }
        });
      }
    },
    [ensureCloudUserProfile]
  );

  const deleteWeightEntry = useCallback((id: string) => {
    setData((prev) => {
      const remaining = prev.weightHistory.filter((w) => w.id !== id);
      return {
        ...prev,
        weightHistory: remaining,
        profile: remaining[0]
          ? { ...prev.profile, weightKg: remaining[0].weightKg }
          : prev.profile,
      };
    });

    const currentUser = auth.currentUser;
    if (currentUser && id !== 'w-init') {
      const logPath = `users/${currentUser.uid}/weightLogs/${id}`;
      void deleteDoc(doc(db, 'users', currentUser.uid, 'weightLogs', id)).catch((error) => {
        handleFirestoreError(error, OperationType.DELETE, logPath);
      });
    }
  }, []);

  const logStretchComplete = useCallback(
    (isWarmup?: boolean, activeSplitId?: SplitId) => {
      const today = getTodayISO();
      setData((prev) => {
        const hasDate = prev.stretchCompletedDates.includes(today);
        let nextSession = prev.activeSession;
        if (activeSplitId) {
          const base: ActiveSessionState =
            prev.activeSession && prev.activeSession.splitId === activeSplitId
              ? prev.activeSession
              : {
                  splitId: activeSplitId,
                  startedAt: new Date().toISOString(),
                  includeAbs: true,
                  warmupDone: false,
                  cooldownDone: false,
                  overrides: {},
                  setsProgress: {},
                };
          nextSession = {
            ...base,
            warmupDone: isWarmup ? true : base.warmupDone,
            cooldownDone: !isWarmup ? true : base.cooldownDone,
          };
        }
        return {
          ...prev,
          stretchCompletedDates: hasDate
            ? prev.stretchCompletedDates
            : [today, ...prev.stretchCompletedDates],
          activeSession: nextSession,
        };
      });

      void saveStretchLogToCloud(today);
    },
    [saveStretchLogToCloud]
  );

  return {
    data,
    user,
    authLoading,
    authError,
    signIn,
    signOut,
    setTheme,
    toggleIncludeAbs,
    markWarmupDone,
    toggleSetCompletion,
    editPlannedExercise,
    swapExercise,
    removeExerciseFromSplit,
    finishWorkout,
    updateProfile,
    logWeight,
    deleteWeightEntry,
    logStretchComplete,
  };
}

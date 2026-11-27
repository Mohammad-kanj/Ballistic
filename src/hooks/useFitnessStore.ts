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
  PlannedExercise,
  SplitId,
  ThemeId,
  WeightEntry,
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

function sanitizePlanned(item: PlannedExercise): PlannedExercise {
  const ex = getExerciseById(item.exerciseId);
  const maxTarget = ex.trackingType === 'seconds' ? 180 : 30;
  return {
    ...item,
    sets: clamp(item.sets, 1, 8),
    target: clamp(item.target, 1, maxTarget),
    restSeconds: clamp(item.restSeconds, 30, 180),
    bandTension: ex.supportsBand ? item.bandTension : undefined,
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

    const sanitizeTemplate = (tpl?: FitnessStoreData['templates'][SplitId], fb?: FitnessStoreData['templates'][SplitId]) => {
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
      history: parsed.history ?? [],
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

  // Ensure Firestore user profile document exists before writing logs or updates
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

  // Listen to Firebase Auth state & sync UserProfile + WeightLogs from Firestore
  useEffect(() => {
    let unsubProfile: (() => void) | null = null;
    let unsubLogs: (() => void) | null = null;

    const unsubAuth = onAuthStateChanged(auth, (nextUser) => {
      unsubProfile?.();
      unsubLogs?.();
      unsubProfile = null;
      unsubLogs = null;

      setUser(nextUser);
      setAuthLoading(false);

      if (!nextUser) return;

      const userPath = `users/${nextUser.uid}`;
      const logsPath = `users/${nextUser.uid}/weightLogs`;

      void ensureCloudUserProfile(nextUser).then(() => {
        // Real-time listener for user profile (Age, Height, Weight, Units, Theme)
        unsubProfile = onSnapshot(
          doc(db, 'users', nextUser.uid),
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

        // Real-time listener for weight + BMI logs (scoped with ownerId filter matching firestore.rules)
        const logsQuery = query(
          collection(db, 'users', nextUser.uid, 'weightLogs'),
          where('ownerId', '==', nextUser.uid)
        );

        unsubLogs = onSnapshot(
          logsQuery,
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
              .sort((a, b) => b.id.localeCompare(a.id));

            if (entries.length > 0) {
              setData((prev) => ({
                ...prev,
                weightHistory: entries,
              }));
            }
          },
          (error) => {
            handleFirestoreError(error, OperationType.LIST, logsPath);
          }
        );
      });
    });

    return () => {
      unsubAuth();
      unsubProfile?.();
      unsubLogs?.();
    };
  }, [ensureCloudUserProfile]);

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

      setData((prev) => {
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
          ...prev,
          templates: nextTemplates,
          absFinisher: nextAbs,
          activeSession: {
            ...current,
            overrides: nextOverrides,
            setsProgress: nextSetsProgress,
          },
        };
      });
    },
    []
  );

  const swapExercise = useCallback(
    (
      splitId: SplitId,
      uid: string,
      isAbsItem: boolean,
      newExerciseId: string,
      scope: 'session' | 'template'
    ) => {
      setData((prev) => {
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
          ...prev,
          templates: nextTemplates,
          absFinisher: nextAbs,
          activeSession: {
            ...current,
            overrides: nextOverrides,
            setsProgress: nextSetsProgress,
          },
        };
      });
    },
    []
  );

  const removeExerciseFromSplit = useCallback(
    (splitId: SplitId, uid: string, isAbsItem: boolean) => {
      setData((prev) => {
        if (isAbsItem) {
          return {
            ...prev,
            absFinisher: prev.absFinisher.filter((item) => item.uid !== uid),
          };
        }
        const tpl = prev.templates[splitId];
        return {
          ...prev,
          templates: {
            ...prev.templates,
            [splitId]: {
              ...tpl,
              exercises: tpl.exercises.filter((item) => item.uid !== uid),
            },
          },
        };
      });
    },
    []
  );

  const finishWorkout = useCallback((splitId: SplitId): CompletedWorkout | null => {
    let createdLog: CompletedWorkout | null = null;
    setData((prev) => {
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

      if (totalSets === 0) return prev;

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

      createdLog = completedWorkout;

      return {
        ...prev,
        activeSession: null,
        history: [completedWorkout, ...prev.history],
      };
    });
    return createdLog;
  }, []);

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
        weightHistory: [entry, ...prev.weightHistory].slice(0, 60),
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

  const logStretchComplete = useCallback((isWarmup?: boolean, activeSplitId?: SplitId) => {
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
  }, []);

  const resetTemplatesToDefault = useCallback(() => {
    setData((prev) => ({
      ...prev,
      templates: structuredClone(DEFAULT_WORKOUT_TEMPLATES),
      absFinisher: structuredClone(DEFAULT_ABS_FINISHER),
      activeSession: null,
    }));
  }, []);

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
    resetTemplatesToDefault,
  };
}

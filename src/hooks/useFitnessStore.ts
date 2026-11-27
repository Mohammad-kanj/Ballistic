import { useCallback, useEffect, useState } from 'react';
import { getExerciseById } from '../data/exercises';
import {
  DEFAULT_ABS_FINISHER,
  DEFAULT_WEEKLY_SCHEDULE,
  DEFAULT_WORKOUT_TEMPLATES,
} from '../data/workouts';
import {
  ActiveSessionState,
  ActiveSetProgress,
  BodyProfile,
  CompletedExerciseLog,
  CompletedWorkout,
  FitnessStoreData,
  PlannedExercise,
  SplitId,
  WeightEntry,
} from '../types/fitness';
import { getTodayISO } from '../utils/format';

const STORAGE_KEY = 'barline_fitness_store_v1';

function createInitialData(): FitnessStoreData {
  const today = getTodayISO();
  return {
    profile: {
      unitSystem: 'metric',
      heightCm: 176,
      weightKg: 72,
      dailyWaterGoalMl: 2600,
      weeklyGoalDays: 4,
    },
    weightHistory: [
      {
        id: 'w-init',
        dateISO: today,
        weightKg: 72,
        note: 'Starting baseline',
      },
    ],
    waterByDate: {
      [today]: 0,
    },
    templates: structuredClone(DEFAULT_WORKOUT_TEMPLATES),
    absFinisher: structuredClone(DEFAULT_ABS_FINISHER),
    weeklySchedule: { ...DEFAULT_WEEKLY_SCHEDULE },
    activeSession: null,
    history: [],
    stretchCompletedDates: [],
    theme: 'light',
    soundEnabled: true,
  };
}

function loadStore(): FitnessStoreData {
  if (typeof window === 'undefined') return createInitialData();
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return createInitialData();
    const parsed = JSON.parse(raw) as Partial<FitnessStoreData>;
    const fallback = createInitialData();
    return {
      ...fallback,
      ...parsed,
      profile: { ...fallback.profile, ...(parsed.profile ?? {}) },
      templates: { ...fallback.templates, ...(parsed.templates ?? {}) },
      absFinisher: parsed.absFinisher?.length ? parsed.absFinisher : fallback.absFinisher,
      weeklySchedule: { ...fallback.weeklySchedule, ...(parsed.weeklySchedule ?? {}) },
      waterByDate: parsed.waterByDate ?? fallback.waterByDate,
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
  return {
    ...item,
    exerciseId: override.exerciseId ?? item.exerciseId,
    sets: override.sets ?? item.sets,
    target: override.target ?? item.target,
    restSeconds: override.restSeconds ?? item.restSeconds,
  };
}

export function useFitnessStore() {
  const [data, setData] = useState<FitnessStoreData>(() => loadStore());

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    } catch {
      // ignore storage quota errors
    }
  }, [data]);

  useEffect(() => {
    const root = document.documentElement;
    if (data.theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [data.theme]);

  const toggleTheme = useCallback(() => {
    setData((prev) => ({
      ...prev,
      theme: prev.theme === 'dark' ? 'light' : 'dark',
    }));
  }, []);

  const toggleSound = useCallback(() => {
    setData((prev) => ({
      ...prev,
      soundEnabled: !prev.soundEnabled,
    }));
  }, []);

  const startSession = useCallback((splitId: SplitId) => {
    setData((prev) => {
      if (prev.activeSession && prev.activeSession.splitId === splitId) {
        return prev;
      }
      return {
        ...prev,
        activeSession: {
          splitId,
          startedAt: new Date().toISOString(),
          includeAbs: true,
          warmupDone: false,
          cooldownDone: false,
          overrides: {},
          setsProgress: {},
        },
      };
    });
  }, []);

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
      updates: { sets: number; target: number; restSeconds: number },
      scope: 'session' | 'template'
    ) => {
      setData((prev) => {
        const nextTemplates = { ...prev.templates };
        let nextAbs = prev.absFinisher;

        if (scope === 'template') {
          if (isAbsItem) {
            nextAbs = prev.absFinisher.map((item) =>
              item.uid === uid ? { ...item, ...updates } : item
            );
          } else {
            const tpl = prev.templates[splitId];
            nextTemplates[splitId] = {
              ...tpl,
              exercises: tpl.exercises.map((item) =>
                item.uid === uid ? { ...item, ...updates } : item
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
            ...updates,
          };
        } else if (nextOverrides[uid]) {
          // keep swapped exerciseId if any, sync sets/target/rest to template
          nextOverrides[uid] = {
            exerciseId: nextOverrides[uid].exerciseId,
          };
        }

        // Resize existing setsProgress safely if set count changed
        const prevProgress = current.setsProgress[uid];
        const nextSetsProgress = { ...current.setsProgress };
        if (prevProgress) {
          nextSetsProgress[uid] = Array.from({ length: updates.sets }, (_, idx) => {
            const old = prevProgress[idx];
            if (old) {
              return {
                ...old,
                actualTarget: old.completed ? old.actualTarget : updates.target,
              };
            }
            return { completed: false, actualTarget: updates.target };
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
      const nextEx = getExerciseById(newExerciseId);
      setData((prev) => {
        const nextTemplates = { ...prev.templates };
        let nextAbs = prev.absFinisher;

        if (scope === 'template') {
          if (isAbsItem) {
            nextAbs = prev.absFinisher.map((item) =>
              item.uid === uid
                ? {
                    ...item,
                    exerciseId: newExerciseId,
                    target: nextEx.defaultTarget,
                    restSeconds: nextEx.defaultRestSeconds,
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
                      target: nextEx.defaultTarget,
                      restSeconds: nextEx.defaultRestSeconds,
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
            target: nextEx.defaultTarget,
            restSeconds: nextEx.defaultRestSeconds,
          };
        } else {
          delete nextOverrides[uid];
        }

        // Reset completed checkmarks for that specific swapped row so the new exercise starts fresh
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

  const addExerciseToSplit = useCallback((splitId: SplitId | 'abs', exerciseId: string) => {
    const ex = getExerciseById(exerciseId);
    const newItem: PlannedExercise = {
      uid: `${splitId}-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      exerciseId: ex.id,
      sets: ex.defaultSets,
      target: ex.defaultTarget,
      restSeconds: ex.defaultRestSeconds,
    };

    setData((prev) => {
      if (splitId === 'abs') {
        return {
          ...prev,
          absFinisher: [...prev.absFinisher, newItem],
        };
      }
      const tpl = prev.templates[splitId];
      return {
        ...prev,
        templates: {
          ...prev.templates,
          [splitId]: {
            ...tpl,
            exercises: [...tpl.exercises, newItem],
          },
        },
      };
    });
  }, []);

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
          });
        }
      }

      if (totalSets === 0) {
        return prev;
      }

      const startedTime = session?.startedAt
        ? new Date(session.startedAt).getTime()
        : Date.now() - tpl.estimatedMinutes * 60000;
      const elapsedMins = Math.max(
        5,
        Math.min(180, Math.round((Date.now() - startedTime) / 60000))
      );

      const completedWorkout: CompletedWorkout = {
        id: `wk-${Date.now()}`,
        splitId,
        splitName: tpl.name,
        dateISO: getTodayISO(),
        completedAt: new Date().toISOString(),
        durationMinutes: elapsedMins,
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

  const clearActiveSession = useCallback(() => {
    setData((prev) => ({
      ...prev,
      activeSession: null,
    }));
  }, []);

  const addWater = useCallback((deltaMl: number, dateISO = getTodayISO()) => {
    setData((prev) => {
      const current = prev.waterByDate[dateISO] ?? 0;
      const next = Math.max(0, Math.min(8000, current + deltaMl));
      return {
        ...prev,
        waterByDate: {
          ...prev.waterByDate,
          [dateISO]: next,
        },
      };
    });
  }, []);

  const updateProfile = useCallback((updates: Partial<BodyProfile>) => {
    setData((prev) => ({
      ...prev,
      profile: {
        ...prev.profile,
        ...updates,
      },
    }));
  }, []);

  const logWeight = useCallback((weightKg: number, note?: string) => {
    const today = getTodayISO();
    const entry: WeightEntry = {
      id: `w-${Date.now()}`,
      dateISO: today,
      weightKg: Math.round(weightKg * 10) / 10,
      note: note?.trim() || undefined,
    };
    setData((prev) => ({
      ...prev,
      profile: {
        ...prev.profile,
        weightKg: entry.weightKg,
      },
      weightHistory: [entry, ...prev.weightHistory].slice(0, 60),
    }));
  }, []);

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
    toggleTheme,
    toggleSound,
    startSession,
    toggleIncludeAbs,
    markWarmupDone,
    toggleSetCompletion,
    editPlannedExercise,
    swapExercise,
    addExerciseToSplit,
    removeExerciseFromSplit,
    finishWorkout,
    clearActiveSession,
    addWater,
    updateProfile,
    logWeight,
    deleteWeightEntry,
    logStretchComplete,
    resetTemplatesToDefault,
  };
}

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
  Exercise,
  FitnessStoreData,
  PlannedExercise,
  SplitId,
  ThemeId,
  WeightEntry,
} from '../types/fitness';
import { getTodayISO } from '../utils/format';

const STORAGE_KEY = 'ballistic_store_v2';

const THEME_META_COLORS: Record<ThemeId, string> = {
  forest: '#0A110D',
  burgundy: '#13090D',
  violet: '#0D0A16',
  bw: '#000000',
};

function createInitialData(): FitnessStoreData {
  const today = getTodayISO();
  return {
    profile: {
      unitSystem: 'metric',
      heightCm: 176,
      weightKg: 72,
      weeklyGoalDays: 4,
    },
    weightHistory: [
      {
        id: 'w-init',
        dateISO: today,
        weightKg: 72,
        note: 'Starting weight',
      },
    ],
    customExercises: [],
    templates: structuredClone(DEFAULT_WORKOUT_TEMPLATES),
    absFinisher: structuredClone(DEFAULT_ABS_FINISHER),
    weeklySchedule: { ...DEFAULT_WEEKLY_SCHEDULE },
    activeSession: null,
    history: [],
    stretchCompletedDates: [],
    theme: 'forest',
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
    const validThemes: ThemeId[] = ['forest', 'burgundy', 'violet', 'bw'];
    const theme = validThemes.includes(parsed.theme as ThemeId)
      ? (parsed.theme as ThemeId)
      : fallback.theme;

    return {
      ...fallback,
      ...parsed,
      theme,
      profile: { ...fallback.profile, ...(parsed.profile ?? {}) },
      customExercises: parsed.customExercises ?? [],
      templates: {
        push: parsed.templates?.push ?? fallback.templates.push,
        pull: parsed.templates?.pull ?? fallback.templates.pull,
        legs: parsed.templates?.legs ?? fallback.templates.legs,
        upper: parsed.templates?.upper ?? fallback.templates.upper,
      },
      absFinisher: parsed.absFinisher?.length ? parsed.absFinisher : fallback.absFinisher,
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
  return {
    ...item,
    exerciseId: override.exerciseId ?? item.exerciseId,
    sets: override.sets ?? item.sets,
    target: override.target ?? item.target,
    restSeconds: override.restSeconds ?? item.restSeconds,
    bandTension: override.bandTension !== undefined ? override.bandTension : item.bandTension,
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
    document.documentElement.setAttribute('data-theme', data.theme);
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) {
      meta.setAttribute('content', THEME_META_COLORS[data.theme]);
    }
  }, [data.theme]);

  const setTheme = useCallback((theme: ThemeId) => {
    setData((prev) => ({ ...prev, theme }));
  }, []);

  const cycleTheme = useCallback(() => {
    const order: ThemeId[] = ['forest', 'burgundy', 'violet', 'bw'];
    setData((prev) => {
      const idx = order.indexOf(prev.theme);
      return { ...prev, theme: order[(idx + 1) % order.length] };
    });
  }, []);

  const toggleSound = useCallback(() => {
    setData((prev) => ({
      ...prev,
      soundEnabled: !prev.soundEnabled,
    }));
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
      updates: { sets: number; target: number; restSeconds: number; bandTension?: string },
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
          nextOverrides[uid] = {
            exerciseId: nextOverrides[uid].exerciseId,
          };
        }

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
      setData((prev) => {
        const nextEx = getExerciseById(newExerciseId, prev.customExercises);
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
    setData((prev) => {
      const ex = getExerciseById(exerciseId, prev.customExercises);
      const newItem: PlannedExercise = {
        uid: `${splitId}-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        exerciseId: ex.id,
        sets: ex.defaultSets,
        target: ex.defaultTarget,
        restSeconds: ex.defaultRestSeconds,
      };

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

  const createCustomExercise = useCallback(
    (exercise: Omit<Exercise, 'id' | 'isCustom'>, addToSplit?: SplitId | 'abs') => {
      const id = `custom-${Date.now()}`;
      const created: Exercise = {
        ...exercise,
        id,
        isCustom: true,
      };

      setData((prev) => {
        const nextCustom = [created, ...prev.customExercises];
        if (!addToSplit) {
          return { ...prev, customExercises: nextCustom };
        }

        const newItem: PlannedExercise = {
          uid: `${addToSplit}-${Date.now()}`,
          exerciseId: id,
          sets: created.defaultSets,
          target: created.defaultTarget,
          restSeconds: created.defaultRestSeconds,
        };

        if (addToSplit === 'abs') {
          return {
            ...prev,
            customExercises: nextCustom,
            absFinisher: [...prev.absFinisher, newItem],
          };
        }

        const tpl = prev.templates[addToSplit];
        return {
          ...prev,
          customExercises: nextCustom,
          templates: {
            ...prev.templates,
            [addToSplit]: {
              ...tpl,
              exercises: [...tpl.exercises, newItem],
            },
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
        const ex = getExerciseById(resolved.exerciseId, prev.customExercises);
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
            bandTension: resolved.bandTension,
          });
        }
      }

      if (totalSets === 0) return prev;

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
    setTheme,
    cycleTheme,
    toggleSound,
    toggleIncludeAbs,
    markWarmupDone,
    toggleSetCompletion,
    editPlannedExercise,
    swapExercise,
    addExerciseToSplit,
    createCustomExercise,
    removeExerciseFromSplit,
    finishWorkout,
    updateProfile,
    logWeight,
    deleteWeightEntry,
    logStretchComplete,
    resetTemplatesToDefault,
  };
}

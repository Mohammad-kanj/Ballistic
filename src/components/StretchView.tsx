import {
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Pause,
  Play,
  RotateCcw,
  ShieldCheck,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { HERO_IMAGES, STRETCH_ROUTINES } from '../data/workouts';
import { SplitId, StretchRoutine } from '../types/fitness';
import { playChime } from '../utils/audio';
import { formatSecondsClock } from '../utils/format';

interface StretchViewProps {
  initialRoutineId?: string | null;
  soundEnabled: boolean;
  onToggleSound: () => void;
  stretchCompletedDates: string[];
  activeSplitId: SplitId;
  onRoutineCompleted: (isWarmup: boolean, activeSplitId: SplitId) => void;
}

export function StretchView({
  initialRoutineId,
  soundEnabled,
  onToggleSound,
  stretchCompletedDates,
  activeSplitId,
  onRoutineCompleted,
}: StretchViewProps) {
  const [selectedId, setSelectedId] = useState<string>(
    initialRoutineId ?? STRETCH_ROUTINES[0].id
  );
  const [stepIndex, setStepIndex] = useState(0);
  const [secondsLeft, setSecondsLeft] = useState(STRETCH_ROUTINES[0].steps[0].durationSeconds);
  const [isRunning, setIsRunning] = useState(false);
  const [finishedRoutineId, setFinishedRoutineId] = useState<string | null>(null);
  const [heroError, setHeroError] = useState(false);

  useEffect(() => {
    if (initialRoutineId) {
      const found = STRETCH_ROUTINES.find((r) => r.id === initialRoutineId);
      if (found) {
        setSelectedId(found.id);
        setStepIndex(0);
        setSecondsLeft(found.steps[0].durationSeconds);
        setIsRunning(false);
        setFinishedRoutineId(null);
      }
    }
  }, [initialRoutineId]);

  const routine: StretchRoutine = useMemo(
    () => STRETCH_ROUTINES.find((r) => r.id === selectedId) ?? STRETCH_ROUTINES[0],
    [selectedId]
  );

  const currentStep = routine.steps[stepIndex] ?? routine.steps[0];

  const selectRoutine = (next: StretchRoutine) => {
    setSelectedId(next.id);
    setStepIndex(0);
    setSecondsLeft(next.steps[0].durationSeconds);
    setIsRunning(false);
    setFinishedRoutineId(null);
  };

  useEffect(() => {
    if (!isRunning) return;
    const id = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          if (stepIndex < routine.steps.length - 1) {
            playChime('start', soundEnabled);
            const nextIdx = stepIndex + 1;
            setStepIndex(nextIdx);
            return routine.steps[nextIdx].durationSeconds;
          } else {
            playChime('complete', soundEnabled);
            setIsRunning(false);
            setFinishedRoutineId(routine.id);
            onRoutineCompleted(routine.category === 'Warm-up', activeSplitId);
            return 0;
          }
        }
        if (prev <= 4) {
          playChime('tick', soundEnabled);
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [isRunning, stepIndex, routine, soundEnabled, onRoutineCompleted, activeSplitId]);

  const progress =
    currentStep.durationSeconds > 0
      ? (currentStep.durationSeconds - secondsLeft) / currentStep.durationSeconds
      : 0;
  const radius = 78;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference * (1 - progress);

  const jumpToStep = (idx: number) => {
    const clamped = Math.max(0, Math.min(routine.steps.length - 1, idx));
    setStepIndex(clamped);
    setSecondsLeft(routine.steps[clamped].durationSeconds);
    setFinishedRoutineId(null);
  };

  return (
    <div className="space-y-6 pb-8">
      {/* Editorial Safety Banner */}
      <section className="relative overflow-hidden rounded-3xl border border-slate-200 dark:border-slate-800 bg-slate-900 min-h-[190px] sm:min-h-[220px] flex items-end">
        {!heroError ? (
          <img
            src={HERO_IMAGES.stretch}
            alt="Minimalist home stretching and mobility space"
            referrerPolicy="no-referrer"
            onError={() => setHeroError(true)}
            className="absolute inset-0 w-full h-full object-cover"
          />
        ) : (
          <div className="absolute inset-0 bg-gradient-to-br from-emerald-950 via-slate-900 to-slate-800" />
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-950/45 to-slate-950/15" />

        <div className="relative z-10 w-full p-6 sm:p-8 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div className="max-w-xl">
            <p className="text-xs font-medium text-emerald-300">
              Injury Prevention · Joint Longevity · {stretchCompletedDates.length} Mobility Days Logged
            </p>
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-white mt-1">
              Stretching &amp; Mobility Safety
            </h1>
            <p className="text-sm text-slate-200 mt-1.5">
              Warm up wrists, shoulders, and hips before training, and decompress elbows, lats, and knees afterward.
            </p>
          </div>
          <button
            type="button"
            onClick={onToggleSound}
            className="self-start sm:self-end min-h-[44px] px-4 rounded-xl bg-white/15 hover:bg-white/25 backdrop-blur-md text-white text-xs font-medium flex items-center gap-2 transition-colors whitespace-nowrap shrink-0"
          >
            {soundEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
            {soundEnabled ? 'Timer Chime On' : 'Muted'}
          </button>
        </div>
      </section>

      {/* Routine Selector Buttons */}
      <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
        {STRETCH_ROUTINES.map((item) => {
          const active = item.id === routine.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => selectRoutine(item)}
              className={`min-h-[44px] px-4 py-2 rounded-xl text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                active
                  ? 'bg-slate-900 dark:bg-white text-white dark:text-slate-900'
                  : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:border-slate-300 dark:hover:border-slate-700'
              }`}
            >
              {item.name}
            </button>
          );
        })}
      </div>

      {/* Main 2-column Guided Player + Sequence List */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Guided Player */}
        <div className="lg:col-span-7 bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-6 sm:p-8">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                {routine.category} · Step {stepIndex + 1} of {routine.steps.length} · ~{routine.estimatedMinutes} min
              </p>
              <h2 className="font-display text-2xl font-bold text-slate-900 dark:text-white mt-1">
                {currentStep.name}
              </h2>
              <p className="text-xs font-medium text-emerald-700 dark:text-emerald-400 mt-1">
                Target: {currentStep.targetArea}
                {currentStep.perSide ? ' · Switch halfway through' : ''}
              </p>
            </div>
          </div>

          {/* Timer Ring */}
          <div className="my-6 flex flex-col items-center">
            <div className="relative w-44 h-44 flex items-center justify-center">
              <svg className="w-full h-full -rotate-90" viewBox="0 0 180 180">
                <circle
                  cx="90"
                  cy="90"
                  r={radius}
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="9"
                  className="text-slate-100 dark:text-slate-800"
                />
                <circle
                  cx="90"
                  cy="90"
                  r={radius}
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="9"
                  strokeLinecap="round"
                  strokeDasharray={circumference}
                  strokeDashoffset={dashOffset}
                  className="text-emerald-600 dark:text-emerald-500 transition-all duration-300"
                />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                {finishedRoutineId === routine.id ? (
                  <>
                    <CheckCircle2 className="w-9 h-9 text-emerald-600 dark:text-emerald-400" />
                    <span className="text-xs font-semibold text-emerald-700 dark:text-emerald-400 mt-1">
                      Routine Done
                    </span>
                  </>
                ) : (
                  <>
                    <span className="font-mono tabular-nums text-4xl font-bold text-slate-900 dark:text-white">
                      {formatSecondsClock(secondsLeft)}
                    </span>
                    <span className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                      of {currentStep.durationSeconds}s
                    </span>
                  </>
                )}
              </div>
            </div>

            {/* Player Controls */}
            <div className="mt-6 flex items-center justify-center gap-3 w-full max-w-sm">
              <button
                type="button"
                onClick={() => jumpToStep(stepIndex - 1)}
                disabled={stepIndex === 0}
                aria-label="Previous stretch"
                className="min-h-[48px] min-w-[48px] flex items-center justify-center rounded-xl border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 disabled:opacity-35 hover:bg-slate-50 dark:hover:bg-slate-800"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>

              <button
                type="button"
                onClick={() => {
                  if (finishedRoutineId === routine.id) {
                    jumpToStep(0);
                    setIsRunning(true);
                  } else {
                    if (!isRunning) playChime('start', soundEnabled);
                    setIsRunning((r) => !r);
                  }
                }}
                className="flex-1 min-h-[48px] flex items-center justify-center gap-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-sm transition-colors"
              >
                {isRunning ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4 fill-current" />}
                {finishedRoutineId === routine.id
                  ? 'Restart Routine'
                  : isRunning
                  ? 'Pause'
                  : 'Start Guided Timer'}
              </button>

              <button
                type="button"
                onClick={() => jumpToStep(stepIndex + 1)}
                disabled={stepIndex === routine.steps.length - 1}
                aria-label="Next stretch"
                className="min-h-[48px] min-w-[48px] flex items-center justify-center rounded-xl border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 disabled:opacity-35 hover:bg-slate-50 dark:hover:bg-slate-800"
              >
                <ChevronRight className="w-5 h-5" />
              </button>

              <button
                type="button"
                onClick={() => {
                  setIsRunning(false);
                  setSecondsLeft(currentStep.durationSeconds);
                }}
                aria-label="Reset current stretch"
                className="min-h-[48px] min-w-[48px] flex items-center justify-center rounded-xl border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800"
              >
                <RotateCcw className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Instruction & Safety Box */}
          <div className="pt-5 border-t border-slate-100 dark:border-slate-800 space-y-3">
            <div>
              <h3 className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                How to Perform
              </h3>
              <p className="text-sm text-slate-800 dark:text-slate-200 mt-1 leading-relaxed">
                {currentStep.cue}
              </p>
            </div>
            <div className="rounded-2xl bg-emerald-50/70 dark:bg-emerald-950/30 border border-emerald-200/70 dark:border-emerald-900/60 p-3.5 flex items-start gap-2.5">
              <ShieldCheck className="w-4 h-4 text-emerald-700 dark:text-emerald-400 shrink-0 mt-0.5" />
              <p className="text-xs text-emerald-900 dark:text-emerald-200 leading-relaxed">
                <strong className="font-semibold">Safety Cue:</strong> {currentStep.safetyTip}
              </p>
            </div>
          </div>
        </div>

        {/* Full Sequence Breakdown */}
        <div className="lg:col-span-5 bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-6">
          <div className="flex items-center justify-between gap-2 pb-4 border-b border-slate-100 dark:border-slate-800">
            <div>
              <h3 className="font-display text-lg font-bold text-slate-900 dark:text-white">
                {routine.name}
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                {routine.description}
              </p>
            </div>
          </div>

          <div className="divide-y divide-slate-100 dark:divide-slate-800 mt-2">
            {routine.steps.map((step, idx) => {
              const isCurrent = idx === stepIndex;
              const isPast = idx < stepIndex || finishedRoutineId === routine.id;
              return (
                <button
                  key={step.id}
                  type="button"
                  onClick={() => jumpToStep(idx)}
                  className={`w-full text-left py-3.5 px-2 -mx-2 rounded-xl flex items-center justify-between gap-3 transition-colors ${
                    isCurrent
                      ? 'bg-emerald-50/70 dark:bg-emerald-950/30'
                      : 'hover:bg-slate-50 dark:hover:bg-slate-800/50'
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span
                      className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-mono font-semibold shrink-0 ${
                        isPast
                          ? 'bg-emerald-600 text-white'
                          : isCurrent
                          ? 'bg-slate-900 dark:bg-white text-white dark:text-slate-900'
                          : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400'
                      }`}
                    >
                      {idx + 1}
                    </span>
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-slate-900 dark:text-white truncate">
                        {step.name}
                      </p>
                      <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
                        {step.targetArea}
                      </p>
                    </div>
                  </div>
                  <span className="font-mono tabular-nums text-xs font-medium text-slate-600 dark:text-slate-400 shrink-0">
                    {step.durationSeconds}s
                  </span>
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={() => {
              setIsRunning(false);
              setFinishedRoutineId(routine.id);
              onRoutineCompleted(routine.category === 'Warm-up', activeSplitId);
            }}
            className="w-full mt-5 min-h-[44px] rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
          >
            Log Routine Completed
          </button>
        </div>
      </div>
    </div>
  );
}

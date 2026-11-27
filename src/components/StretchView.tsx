import {
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Pause,
  Play,
  RotateCcw,
  ShieldCheck,
} from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { STRETCH_ROUTINES } from '../data/workouts';
import { SplitId, StretchRoutine } from '../types/fitness';
import { playChime } from '../utils/audio';
import { formatSecondsClock } from '../utils/format';

interface StretchViewProps {
  initialRoutineId?: string | null;
  soundEnabled: boolean;
  stretchCompletedDates: string[];
  activeSplitId: SplitId;
  onRoutineCompleted: (isWarmup: boolean, activeSplitId: SplitId) => void;
}

export function StretchView({
  initialRoutineId,
  soundEnabled,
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
  const radius = 72;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference * (1 - progress);

  const jumpToStep = (idx: number) => {
    const clamped = Math.max(0, Math.min(routine.steps.length - 1, idx));
    setStepIndex(clamped);
    setSecondsLeft(routine.steps[clamped].durationSeconds);
    setFinishedRoutineId(null);
  };

  return (
    <div className="space-y-4 pb-6">
      {/* Compact Header (No hero image) */}
      <div>
        <p className="text-xs font-medium text-[var(--text-muted)]">
          Joint Safety · {stretchCompletedDates.length} Mobility Days Logged
        </p>
        <h1 className="font-display text-2xl font-bold text-[var(--text-primary)] mt-0.5">
          Stretching &amp; Mobility
        </h1>
      </div>

      {/* Outlined Routine Selector */}
      <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
        {STRETCH_ROUTINES.map((item) => {
          const active = item.id === routine.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => selectRoutine(item)}
              className={`min-h-[42px] px-3.5 rounded-xl text-xs font-semibold whitespace-nowrap shrink-0 ${
                active ? 'btn-outline-solid' : 'btn-outline-neutral'
              }`}
            >
              {item.name}
            </button>
          );
        })}
      </div>

      {/* Guided Timer Card */}
      <section className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5">
        <p className="text-xs text-[var(--text-muted)]">
          {routine.category} · Step {stepIndex + 1} of {routine.steps.length} · ~
          {routine.estimatedMinutes} min
        </p>
        <h2 className="font-display text-xl font-bold text-[var(--text-primary)] mt-0.5">
          {currentStep.name}
        </h2>
        <p className="text-xs font-semibold text-[var(--accent)] mt-1">
          {currentStep.targetArea}
          {currentStep.perSide ? ' · Switch sides halfway' : ''}
        </p>

        {/* Timer Ring */}
        <div className="my-5 flex flex-col items-center">
          <div className="relative w-40 h-40 flex items-center justify-center">
            <svg className="w-full h-full -rotate-90" viewBox="0 0 168 168">
              <circle
                cx="84"
                cy="84"
                r={radius}
                fill="none"
                stroke="var(--border)"
                strokeWidth="8"
              />
              <circle
                cx="84"
                cy="84"
                r={radius}
                fill="none"
                stroke="var(--accent)"
                strokeWidth="8"
                strokeLinecap="round"
                strokeDasharray={circumference}
                strokeDashoffset={dashOffset}
                className="transition-all duration-300"
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              {finishedRoutineId === routine.id ? (
                <>
                  <CheckCircle2 className="w-8 h-8 text-[var(--accent)]" />
                  <span className="text-xs font-semibold text-[var(--accent)] mt-1">
                    Complete
                  </span>
                </>
              ) : (
                <>
                  <span className="font-mono tabular-nums text-4xl font-bold text-[var(--text-primary)]">
                    {formatSecondsClock(secondsLeft)}
                  </span>
                  <span className="text-xs text-[var(--text-muted)] mt-0.5">
                    of {currentStep.durationSeconds}s
                  </span>
                </>
              )}
            </div>
          </div>

          <div className="mt-5 flex items-center gap-2 w-full">
            <button
              type="button"
              onClick={() => jumpToStep(stepIndex - 1)}
              disabled={stepIndex === 0}
              aria-label="Previous stretch"
              className="btn-outline-neutral min-h-[46px] min-w-[46px] flex items-center justify-center rounded-xl disabled:opacity-35"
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
              className="btn-outline-accent flex-1 min-h-[46px] flex items-center justify-center gap-2 rounded-xl font-semibold text-sm"
            >
              {isRunning ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4 fill-current" />}
              {finishedRoutineId === routine.id
                ? 'Restart'
                : isRunning
                ? 'Pause'
                : 'Start Timer'}
            </button>

            <button
              type="button"
              onClick={() => jumpToStep(stepIndex + 1)}
              disabled={stepIndex === routine.steps.length - 1}
              aria-label="Next stretch"
              className="btn-outline-neutral min-h-[46px] min-w-[46px] flex items-center justify-center rounded-xl disabled:opacity-35"
            >
              <ChevronRight className="w-5 h-5" />
            </button>

            <button
              type="button"
              onClick={() => {
                setIsRunning(false);
                setSecondsLeft(currentStep.durationSeconds);
              }}
              aria-label="Reset stretch timer"
              className="btn-outline-neutral min-h-[46px] min-w-[46px] flex items-center justify-center rounded-xl"
            >
              <RotateCcw className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* How to & Safety */}
        <div className="pt-4 border-t border-[var(--border)] space-y-2.5">
          <p className="text-sm text-[var(--text-primary)] leading-relaxed">
            {currentStep.cue}
          </p>
          <div className="rounded-xl border border-[var(--border)] bg-[var(--bg)]/70 p-3 flex items-start gap-2">
            <ShieldCheck className="w-4 h-4 text-[var(--accent)] shrink-0 mt-0.5" />
            <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
              <strong className="text-[var(--text-primary)]">Safety:</strong>{' '}
              {currentStep.safetyTip}
            </p>
          </div>
        </div>
      </section>

      {/* Sequence Steps */}
      <section className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4">
        <h3 className="font-display text-base font-bold text-[var(--text-primary)]">
          Routine Steps
        </h3>
        <p className="text-xs text-[var(--text-muted)] mt-0.5 mb-3">
          {routine.description}
        </p>

        <div className="space-y-1.5">
          {routine.steps.map((step, idx) => {
            const isCurrent = idx === stepIndex;
            const isPast = idx < stepIndex || finishedRoutineId === routine.id;
            return (
              <button
                key={step.id}
                type="button"
                onClick={() => jumpToStep(idx)}
                className={`w-full text-left p-3 rounded-xl flex items-center justify-between gap-3 border transition-colors ${
                  isCurrent
                    ? 'border-[var(--accent)] bg-[var(--accent-soft)]'
                    : 'border-[var(--border)] bg-[var(--bg)]/40 hover:border-[var(--border-strong)]'
                }`}
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <span
                    className={`w-6 h-6 rounded-lg flex items-center justify-center text-xs font-mono font-semibold shrink-0 border ${
                      isPast
                        ? 'border-[var(--accent)] bg-[var(--accent)] text-[var(--on-accent)]'
                        : isCurrent
                        ? 'border-[var(--accent)] text-[var(--accent)]'
                        : 'border-[var(--border-strong)] text-[var(--text-muted)]'
                    }`}
                  >
                    {idx + 1}
                  </span>
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-[var(--text-primary)] truncate">
                      {step.name}
                    </p>
                    <p className="text-[11px] text-[var(--text-muted)] truncate">
                      {step.targetArea}
                    </p>
                  </div>
                </div>
                <span className="font-mono tabular-nums text-xs text-[var(--text-secondary)] shrink-0">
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
          className="btn-outline-accent w-full mt-4 min-h-[44px] rounded-xl text-xs font-semibold"
        >
          Log Mobility Routine Done
        </button>
      </section>
    </div>
  );
}

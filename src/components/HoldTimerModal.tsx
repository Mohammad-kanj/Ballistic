import { Check, Pause, Play, RotateCcw, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { playChime } from '../utils/audio';

interface HoldTimerModalProps {
  open: boolean;
  exerciseName: string;
  setNumber: number;
  targetSeconds: number;
  soundEnabled: boolean;
  onClose: () => void;
  onCompleteSet: () => void;
}

export function HoldTimerModal({
  open,
  exerciseName,
  setNumber,
  targetSeconds,
  soundEnabled,
  onClose,
  onCompleteSet,
}: HoldTimerModalProps) {
  // Phase: 'prep' (3s get-in-position countdown) -> 'hold' -> 'done'
  const [phase, setPhase] = useState<'ready' | 'prep' | 'hold' | 'done'>('ready');
  const [prepLeft, setPrepLeft] = useState(3);
  const [secondsLeft, setSecondsLeft] = useState(targetSeconds);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (open) {
      setPhase('ready');
      setPrepLeft(3);
      setSecondsLeft(targetSeconds);
      setPaused(false);
    }
  }, [open, targetSeconds]);

  useEffect(() => {
    if (!open || paused) return;
    if (phase === 'prep') {
      const id = window.setInterval(() => {
        setPrepLeft((prev) => {
          if (prev <= 1) {
            playChime('start', soundEnabled);
            setPhase('hold');
            return 0;
          }
          playChime('tick', soundEnabled);
          return prev - 1;
        });
      }, 1000);
      return () => window.clearInterval(id);
    }

    if (phase === 'hold') {
      const id = window.setInterval(() => {
        setSecondsLeft((prev) => {
          if (prev <= 1) {
            playChime('complete', soundEnabled);
            setPhase('done');
            return 0;
          }
          if (prev <= 4) {
            playChime('tick', soundEnabled);
          }
          return prev - 1;
        });
      }, 1000);
      return () => window.clearInterval(id);
    }
  }, [open, paused, phase, soundEnabled]);

  if (!open) return null;

  const progress =
    phase === 'done'
      ? 1
      : phase === 'hold'
      ? (targetSeconds - secondsLeft) / Math.max(1, targetSeconds)
      : 0;
  const radius = 84;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference * (1 - progress);

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-slate-950/60 backdrop-blur-sm p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label={`${exerciseName} hold timer`}
    >
      <div className="w-full sm:max-w-md bg-white dark:bg-slate-900 rounded-t-3xl sm:rounded-3xl border border-slate-200 dark:border-slate-800 p-6 shadow-2xl">
        <div className="w-10 h-1.5 bg-slate-300 dark:bg-slate-700 rounded-full mx-auto mb-4 sm:hidden" />

        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
              Set {setNumber} · Timed Hold
            </p>
            <h3 className="font-display text-xl font-bold text-slate-900 dark:text-white mt-0.5">
              {exerciseName}
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close timer"
            className="min-h-[44px] min-w-[44px] -mr-2 -mt-2 flex items-center justify-center rounded-xl text-slate-500 hover:text-slate-900 dark:hover:text-white"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Circular SVG countdown */}
        <div className="my-7 flex flex-col items-center justify-center">
          <div className="relative w-48 h-48 flex items-center justify-center">
            <svg className="w-full h-full -rotate-90" viewBox="0 0 200 200">
              <circle
                cx="100"
                cy="100"
                r={radius}
                fill="none"
                stroke="currentColor"
                strokeWidth="10"
                className="text-slate-100 dark:text-slate-800"
              />
              <circle
                cx="100"
                cy="100"
                r={radius}
                fill="none"
                stroke="currentColor"
                strokeWidth="10"
                strokeLinecap="round"
                strokeDasharray={circumference}
                strokeDashoffset={strokeDashoffset}
                className={`transition-all duration-300 ${
                  phase === 'done'
                    ? 'text-emerald-600 dark:text-emerald-500'
                    : 'text-orange-600 dark:text-orange-500'
                }`}
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
              {phase === 'prep' ? (
                <>
                  <span className="text-xs font-semibold text-orange-600 dark:text-orange-400">
                    Get Ready
                  </span>
                  <span className="font-mono tabular-nums text-5xl font-bold text-slate-900 dark:text-white mt-1">
                    {prepLeft}
                  </span>
                </>
              ) : phase === 'done' ? (
                <>
                  <Check className="w-10 h-10 text-emerald-600 dark:text-emerald-400" />
                  <span className="text-sm font-semibold text-emerald-700 dark:text-emerald-400 mt-1">
                    Hold Complete
                  </span>
                </>
              ) : (
                <>
                  <span className="font-mono tabular-nums text-5xl font-bold text-slate-900 dark:text-white">
                    {secondsLeft}s
                  </span>
                  <span className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                    Target {targetSeconds}s
                  </span>
                </>
              )}
            </div>
          </div>
        </div>

        {/* Actions */}
        <div className="flex items-center gap-3">
          {phase === 'ready' && (
            <button
              type="button"
              onClick={() => {
                playChime('tick', soundEnabled);
                setPhase('prep');
              }}
              className="flex-1 min-h-[48px] flex items-center justify-center gap-2 rounded-xl bg-orange-600 hover:bg-orange-700 text-white font-semibold text-sm transition-colors"
            >
              <Play className="w-4 h-4 fill-current" />
              Start 3s Prep &amp; Hold
            </button>
          )}

          {(phase === 'prep' || phase === 'hold') && (
            <>
              <button
                type="button"
                onClick={() => setPaused((p) => !p)}
                className="flex-1 min-h-[48px] flex items-center justify-center gap-2 rounded-xl bg-slate-900 dark:bg-white text-white dark:text-slate-900 font-semibold text-sm transition-colors"
              >
                {paused ? <Play className="w-4 h-4" /> : <Pause className="w-4 h-4" />}
                {paused ? 'Resume' : 'Pause'}
              </button>
              <button
                type="button"
                onClick={() => {
                  setPhase('ready');
                  setPrepLeft(3);
                  setSecondsLeft(targetSeconds);
                  setPaused(false);
                }}
                aria-label="Reset hold timer"
                className="min-h-[48px] min-w-[48px] flex items-center justify-center rounded-xl border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <RotateCcw className="w-4 h-4" />
              </button>
            </>
          )}

          {phase === 'done' && (
            <button
              type="button"
              onClick={() => {
                onCompleteSet();
                onClose();
              }}
              className="flex-1 min-h-[48px] flex items-center justify-center gap-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-sm transition-colors"
            >
              <Check className="w-4 h-4" />
              Log Set Complete
            </button>
          )}
        </div>

        {phase !== 'done' && (
          <button
            type="button"
            onClick={() => {
              onCompleteSet();
              onClose();
            }}
            className="w-full mt-3 min-h-[44px] text-xs font-medium text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200 transition-colors"
          >
            Mark Set Done Without Timer
          </button>
        )}
      </div>
    </div>
  );
}

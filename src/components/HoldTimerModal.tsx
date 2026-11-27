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
  const radius = 80;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference * (1 - progress);

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/70 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label={`${exerciseName} hold timer`}
    >
      <div className="w-full max-w-[430px] bg-[var(--surface-solid)] rounded-t-3xl border-t border-x border-[var(--border-strong)] p-5 pb-7 shadow-2xl">
        <div className="w-10 h-1 bg-[var(--border-strong)] rounded-full mx-auto mb-4" />

        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-xs font-medium text-[var(--text-muted)]">
              Set {setNumber} · Timed Hold
            </p>
            <h3 className="font-display text-xl font-bold text-[var(--text-primary)] mt-0.5">
              {exerciseName}
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close timer"
            className="btn-outline-neutral min-h-[40px] min-w-[40px] flex items-center justify-center rounded-xl"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="my-6 flex flex-col items-center justify-center">
          <div className="relative w-44 h-44 flex items-center justify-center">
            <svg className="w-full h-full -rotate-90" viewBox="0 0 184 184">
              <circle
                cx="92"
                cy="92"
                r={radius}
                fill="none"
                stroke="var(--border)"
                strokeWidth="9"
              />
              <circle
                cx="92"
                cy="92"
                r={radius}
                fill="none"
                stroke="var(--accent)"
                strokeWidth="9"
                strokeLinecap="round"
                strokeDasharray={circumference}
                strokeDashoffset={strokeDashoffset}
                className="transition-all duration-300"
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
              {phase === 'prep' ? (
                <>
                  <span className="text-xs font-semibold text-[var(--accent)]">Get Ready</span>
                  <span className="font-mono tabular-nums text-5xl font-bold text-[var(--text-primary)] mt-1">
                    {prepLeft}
                  </span>
                </>
              ) : phase === 'done' ? (
                <>
                  <Check className="w-10 h-10 text-[var(--accent)]" />
                  <span className="text-sm font-semibold text-[var(--accent)] mt-1">
                    Hold Complete
                  </span>
                </>
              ) : (
                <>
                  <span className="font-mono tabular-nums text-5xl font-bold text-[var(--text-primary)]">
                    {secondsLeft}s
                  </span>
                  <span className="text-xs text-[var(--text-muted)] mt-1">
                    Target {targetSeconds}s
                  </span>
                </>
              )}
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2.5">
          {phase === 'ready' && (
            <button
              type="button"
              onClick={() => {
                playChime('tick', soundEnabled);
                setPhase('prep');
              }}
              className="btn-outline-accent flex-1 min-h-[48px] flex items-center justify-center gap-2 rounded-xl font-semibold text-sm"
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
                className="btn-outline-accent flex-1 min-h-[48px] flex items-center justify-center gap-2 rounded-xl font-semibold text-sm"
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
                className="btn-outline-neutral min-h-[48px] min-w-[48px] flex items-center justify-center rounded-xl"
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
              className="btn-outline-solid flex-1 min-h-[48px] flex items-center justify-center gap-2 rounded-xl font-semibold text-sm"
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
            className="btn-outline-neutral w-full mt-2.5 min-h-[44px] rounded-xl text-xs font-semibold"
          >
            Mark Done Without Timer
          </button>
        )}
      </div>
    </div>
  );
}

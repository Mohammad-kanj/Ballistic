import { MuscleGroup } from '../types/fitness';

interface MuscleDiagramProps {
  primaryMuscles: MuscleGroup[];
  secondaryMuscles: MuscleGroup[];
}

export function MuscleDiagram({
  primaryMuscles,
  secondaryMuscles,
}: MuscleDiagramProps) {
  const getFill = (muscle: MuscleGroup) => {
    if (primaryMuscles.includes(muscle)) return 'var(--accent)';
    if (secondaryMuscles.includes(muscle)) return 'var(--accent-secondary)';
    return 'var(--muscle-base)';
  };

  const getStroke = (muscle: MuscleGroup) => {
    if (primaryMuscles.includes(muscle)) return 'var(--accent)';
    if (secondaryMuscles.includes(muscle)) return 'var(--accent)';
    return 'var(--muscle-stroke)';
  };

  return (
    <div className="rounded-2xl border border-[var(--border)] bg-[var(--bg)]/60 p-3.5">
      <div className="flex items-center justify-between mb-2">
        <span className="text-[11px] font-semibold text-[var(--text-secondary)]">
          Targeted Muscle Diagram
        </span>
        <div className="flex items-center gap-3 text-[10px] text-[var(--text-muted)]">
          <span className="inline-flex items-center gap-1">
            <span
              className="w-2.5 h-2.5 rounded-sm inline-block"
              style={{ backgroundColor: 'var(--accent)' }}
            />
            Primary
          </span>
          <span className="inline-flex items-center gap-1">
            <span
              className="w-2.5 h-2.5 rounded-sm inline-block"
              style={{ backgroundColor: 'var(--accent-secondary)' }}
            />
            Secondary
          </span>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3 items-center">
        {/* FRONT ANATOMY */}
        <div className="flex flex-col items-center">
          <svg
            viewBox="0 0 120 215"
            className="w-full max-w-[116px] h-auto"
            role="img"
            aria-label={`Front muscles: ${primaryMuscles.join(', ')}`}
          >
            {/* Head & Neck */}
            <circle
              cx="60"
              cy="18"
              r="11"
              fill="var(--muscle-base)"
              stroke="var(--muscle-stroke)"
              strokeWidth="1.2"
            />
            <rect
              x="54"
              y="29"
              width="12"
              height="8"
              rx="3"
              fill="var(--muscle-base)"
              stroke="var(--muscle-stroke)"
              strokeWidth="1"
            />

            {/* Shoulders (Front Delts) */}
            <ellipse
              cx="34"
              cy="46"
              rx="10"
              ry="9"
              fill={getFill('Shoulders')}
              stroke={getStroke('Shoulders')}
              strokeWidth="1.2"
            />
            <ellipse
              cx="86"
              cy="46"
              rx="10"
              ry="9"
              fill={getFill('Shoulders')}
              stroke={getStroke('Shoulders')}
              strokeWidth="1.2"
            />

            {/* Chest (Pecs) */}
            <path
              d="M42 40 Q51 37 59 42 L59 61 Q49 63 41 56 Z"
              fill={getFill('Chest')}
              stroke={getStroke('Chest')}
              strokeWidth="1.2"
            />
            <path
              d="M78 40 Q69 37 61 42 L61 61 Q71 63 79 56 Z"
              fill={getFill('Chest')}
              stroke={getStroke('Chest')}
              strokeWidth="1.2"
            />

            {/* Biceps */}
            <path
              d="M25 56 Q22 70 25 83 L35 83 Q37 69 35 56 Z"
              fill={getFill('Biceps')}
              stroke={getStroke('Biceps')}
              strokeWidth="1.2"
            />
            <path
              d="M95 56 Q98 70 95 83 L85 83 Q83 69 85 56 Z"
              fill={getFill('Biceps')}
              stroke={getStroke('Biceps')}
              strokeWidth="1.2"
            />

            {/* Forearms */}
            <path
              d="M24 86 L34 86 L31 114 L21 113 Z"
              fill={getFill('Forearms')}
              stroke={getStroke('Forearms')}
              strokeWidth="1.2"
            />
            <path
              d="M86 86 L96 86 L99 113 L89 114 Z"
              fill={getFill('Forearms')}
              stroke={getStroke('Forearms')}
              strokeWidth="1.2"
            />

            {/* Core (Abs & Obliques) */}
            <path
              d="M44 63 L76 63 L73 106 L47 106 Z"
              fill={getFill('Core')}
              stroke={getStroke('Core')}
              strokeWidth="1.2"
            />
            {/* Ab grid lines for anatomical clarity */}
            <line x1="60" y1="64" x2="60" y2="105" stroke="var(--bg)" strokeWidth="1" opacity="0.55" />
            <line x1="46" y1="76" x2="74" y2="76" stroke="var(--bg)" strokeWidth="1" opacity="0.55" />
            <line x1="47" y1="89" x2="73" y2="89" stroke="var(--bg)" strokeWidth="1" opacity="0.55" />

            {/* Pelvis */}
            <path
              d="M46 108 L74 108 L79 120 L41 120 Z"
              fill="var(--muscle-base)"
              stroke="var(--muscle-stroke)"
              strokeWidth="1"
            />

            {/* Quads */}
            <path
              d="M41 122 L58 122 L56 164 L44 164 Z"
              fill={getFill('Quads')}
              stroke={getStroke('Quads')}
              strokeWidth="1.2"
            />
            <path
              d="M62 122 L79 122 L76 164 L64 164 Z"
              fill={getFill('Quads')}
              stroke={getStroke('Quads')}
              strokeWidth="1.2"
            />

            {/* Calves / Shins (Front) */}
            <path
              d="M45 168 L55 168 L54 202 L46 202 Z"
              fill={getFill('Calves')}
              stroke={getStroke('Calves')}
              strokeWidth="1.2"
            />
            <path
              d="M65 168 L75 168 L74 202 L66 202 Z"
              fill={getFill('Calves')}
              stroke={getStroke('Calves')}
              strokeWidth="1.2"
            />
          </svg>
          <span className="text-[10px] font-medium text-[var(--text-muted)] mt-1">
            Front
          </span>
        </div>

        {/* BACK ANATOMY */}
        <div className="flex flex-col items-center">
          <svg
            viewBox="0 0 120 215"
            className="w-full max-w-[116px] h-auto"
            role="img"
            aria-label={`Back muscles: ${primaryMuscles.join(', ')}`}
          >
            {/* Head & Neck */}
            <circle
              cx="60"
              cy="18"
              r="11"
              fill="var(--muscle-base)"
              stroke="var(--muscle-stroke)"
              strokeWidth="1.2"
            />
            <rect
              x="54"
              y="29"
              width="12"
              height="8"
              rx="3"
              fill="var(--muscle-base)"
              stroke="var(--muscle-stroke)"
              strokeWidth="1"
            />

            {/* Rear Delts */}
            <ellipse
              cx="34"
              cy="46"
              rx="10"
              ry="9"
              fill={getFill('Rear Delts')}
              stroke={getStroke('Rear Delts')}
              strokeWidth="1.2"
            />
            <ellipse
              cx="86"
              cy="46"
              rx="10"
              ry="9"
              fill={getFill('Rear Delts')}
              stroke={getStroke('Rear Delts')}
              strokeWidth="1.2"
            />

            {/* Back (Traps, Lats, Mid-Back) */}
            <path
              d="M48 36 L72 36 L81 55 L74 96 L46 96 L39 55 Z"
              fill={getFill('Back')}
              stroke={getStroke('Back')}
              strokeWidth="1.2"
            />
            <line x1="60" y1="38" x2="60" y2="95" stroke="var(--bg)" strokeWidth="1" opacity="0.55" />

            {/* Triceps */}
            <path
              d="M25 56 Q22 70 25 83 L35 83 Q37 69 35 56 Z"
              fill={getFill('Triceps')}
              stroke={getStroke('Triceps')}
              strokeWidth="1.2"
            />
            <path
              d="M95 56 Q98 70 95 83 L85 83 Q83 69 85 56 Z"
              fill={getFill('Triceps')}
              stroke={getStroke('Triceps')}
              strokeWidth="1.2"
            />

            {/* Forearms (Back) */}
            <path
              d="M24 86 L34 86 L31 114 L21 113 Z"
              fill={getFill('Forearms')}
              stroke={getStroke('Forearms')}
              strokeWidth="1.2"
            />
            <path
              d="M86 86 L96 86 L99 113 L89 114 Z"
              fill={getFill('Forearms')}
              stroke={getStroke('Forearms')}
              strokeWidth="1.2"
            />

            {/* Glutes */}
            <path
              d="M42 99 L59 99 L59 123 Q47 125 40 116 Z"
              fill={getFill('Glutes')}
              stroke={getStroke('Glutes')}
              strokeWidth="1.2"
            />
            <path
              d="M61 99 L78 99 L80 116 Q73 125 61 123 Z"
              fill={getFill('Glutes')}
              stroke={getStroke('Glutes')}
              strokeWidth="1.2"
            />

            {/* Hamstrings */}
            <path
              d="M42 125 L58 125 L56 164 L44 164 Z"
              fill={getFill('Hamstrings')}
              stroke={getStroke('Hamstrings')}
              strokeWidth="1.2"
            />
            <path
              d="M62 125 L78 125 L76 164 L64 164 Z"
              fill={getFill('Hamstrings')}
              stroke={getStroke('Hamstrings')}
              strokeWidth="1.2"
            />

            {/* Calves (Rear) */}
            <path
              d="M44 168 Q41 182 46 202 L54 202 Q57 182 55 168 Z"
              fill={getFill('Calves')}
              stroke={getStroke('Calves')}
              strokeWidth="1.2"
            />
            <path
              d="M65 168 Q63 182 66 202 L74 202 Q79 182 76 168 Z"
              fill={getFill('Calves')}
              stroke={getStroke('Calves')}
              strokeWidth="1.2"
            />
          </svg>
          <span className="text-[10px] font-medium text-[var(--text-muted)] mt-1">
            Back
          </span>
        </div>
      </div>

      {/* Explicit Muscle Names Readout */}
      <div className="mt-3 pt-2.5 border-t border-[var(--border)] space-y-1 text-xs">
        <p className="text-[var(--text-primary)]">
          <span className="font-semibold text-[var(--accent)]">Primary:</span>{' '}
          {primaryMuscles.join(', ')}
        </p>
        {secondaryMuscles.length > 0 && (
          <p className="text-[var(--text-secondary)]">
            <span className="font-semibold">Secondary:</span>{' '}
            {secondaryMuscles.join(', ')}
          </p>
        )}
      </div>
    </div>
  );
}

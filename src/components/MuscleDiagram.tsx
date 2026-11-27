import { useId } from 'react';
import { MuscleGroup } from '../types/fitness';

interface MuscleDiagramProps {
  primaryMuscles: MuscleGroup[];
  secondaryMuscles: MuscleGroup[];
}

export function MuscleDiagram({
  primaryMuscles,
  secondaryMuscles,
}: MuscleDiagramProps) {
  const uid = useId().replace(/:/g, '');
  const primaryGradId = `md-pri-${uid}`;
  const secondaryGradId = `md-sec-${uid}`;
  const baseGradId = `md-base-${uid}`;
  const glowFilterId = `md-glow-${uid}`;

  const isPrimary = (m: MuscleGroup) => primaryMuscles.includes(m);
  const isSecondary = (m: MuscleGroup) => secondaryMuscles.includes(m);

  const fillFor = (m: MuscleGroup) => {
    if (isPrimary(m)) return `url(#${primaryGradId})`;
    if (isSecondary(m)) return `url(#${secondaryGradId})`;
    return `url(#${baseGradId})`;
  };

  const strokeFor = (m: MuscleGroup) => {
    if (isPrimary(m)) return 'var(--accent)';
    if (isSecondary(m)) return 'var(--accent)';
    return 'var(--muscle-stroke)';
  };

  const strokeWidthFor = (m: MuscleGroup) => {
    if (isPrimary(m)) return 1.35;
    if (isSecondary(m)) return 1.05;
    return 0.9;
  };

  const filterFor = (m: MuscleGroup) =>
    isPrimary(m) ? `url(#${glowFilterId})` : undefined;

  return (
    <div className="rounded-2xl border border-[var(--border)] bg-black/55 p-3.5">
      {/* Header & Legend */}
      <div className="flex items-center justify-between gap-2 mb-3">
        <span className="text-[11px] font-semibold tracking-wide uppercase text-[var(--text-secondary)]">
          Anatomical Muscle Map
        </span>
        <div className="flex items-center gap-3 text-[10px] text-[var(--text-muted)]">
          <span className="inline-flex items-center gap-1.5">
            <span
              className="w-2.5 h-2.5 rounded-sm inline-block"
              style={{
                backgroundColor: 'var(--accent)',
                boxShadow: '0 0 6px var(--accent)',
              }}
            />
            Primary
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span
              className="w-2.5 h-2.5 rounded-sm inline-block border border-[var(--accent)]"
              style={{ backgroundColor: 'var(--accent-secondary)' }}
            />
            Secondary
          </span>
        </div>
      </div>

      {/* High-Definition Front & Back Anatomical SVGs */}
      <div className="grid grid-cols-2 gap-3 items-start">
        {/* ================= ANTERIOR (FRONT) ================= */}
        <div className="flex flex-col items-center rounded-xl border border-[var(--border)]/70 bg-[var(--bg)]/60 py-3 px-2">
          <svg
            viewBox="0 0 220 430"
            className="w-full max-w-[152px] h-auto"
            role="img"
            aria-label={`Front anatomy highlighting ${primaryMuscles.join(', ')}`}
          >
            <defs>
              <linearGradient id={primaryGradId} x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="var(--accent)" stopOpacity="1" />
                <stop offset="100%" stopColor="var(--accent-strong)" stopOpacity="0.88" />
              </linearGradient>
              <linearGradient id={secondaryGradId} x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="var(--accent)" stopOpacity="0.46" />
                <stop offset="100%" stopColor="var(--accent-strong)" stopOpacity="0.28" />
              </linearGradient>
              <linearGradient id={baseGradId} x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="var(--muscle-base)" />
                <stop offset="100%" stopColor="var(--muscle-shade)" />
              </linearGradient>
              <filter id={glowFilterId} x="-25%" y="-25%" width="150%" height="150%">
                <feDropShadow
                  dx="0"
                  dy="0"
                  stdDeviation="2.6"
                  floodColor="var(--accent)"
                  floodOpacity="0.45"
                />
              </filter>
            </defs>

            {/* Head & Jawline */}
            <path
              d="M93 26 C93 13 101 7 110 7 C119 7 127 13 127 26 C127 36 123 45 117 50 C114 52 106 52 103 50 C97 45 93 36 93 26 Z"
              fill={`url(#${baseGradId})`}
              stroke="var(--muscle-stroke)"
              strokeWidth="1"
            />
            {/* Neck & Sternocleidomastoid */}
            <path
              d="M101 50 L101 66 L110 71 L119 66 L119 50 Z"
              fill={`url(#${baseGradId})`}
              stroke="var(--muscle-stroke)"
              strokeWidth="0.9"
            />
            <path
              d="M103 53 L109 68 M117 53 L111 68"
              stroke="var(--muscle-stroke)"
              strokeWidth="0.7"
              opacity="0.6"
            />

            {/* Upper Traps (Front Collar Ridge) */}
            <path
              d="M101 60 C91 65 80 68 70 72 C80 74 92 73 102 68 Z"
              fill={fillFor('Back')}
              stroke={strokeFor('Back')}
              strokeWidth={strokeWidthFor('Back')}
            />
            <path
              d="M119 60 C129 65 140 68 150 72 C140 74 128 73 118 68 Z"
              fill={fillFor('Back')}
              stroke={strokeFor('Back')}
              strokeWidth={strokeWidthFor('Back')}
            />

            {/* Anterior & Lateral Deltoids (Shoulders) */}
            <g filter={filterFor('Shoulders')}>
              <path
                d="M71 72 C57 73 48 82 47 97 C47 107 52 115 59 118 C64 110 68 100 71 88 Z"
                fill={fillFor('Shoulders')}
                stroke={strokeFor('Shoulders')}
                strokeWidth={strokeWidthFor('Shoulders')}
              />
              <path
                d="M149 72 C163 73 172 82 173 97 C173 107 168 115 161 118 C156 110 152 100 149 88 Z"
                fill={fillFor('Shoulders')}
                stroke={strokeFor('Shoulders')}
                strokeWidth={strokeWidthFor('Shoulders')}
              />
              {/* Delt striation arcs */}
              <path
                d="M55 83 Q61 95 57 109 M165 83 Q159 95 163 109"
                stroke="var(--bg)"
                strokeWidth="0.9"
                fill="none"
                opacity="0.45"
              />
            </g>

            {/* Pectoralis Major (Sculpted Left & Right Chest) */}
            <g filter={filterFor('Chest')}>
              <path
                d="M72 74 C84 71 97 72 108 77 L108 111 C96 115 80 113 71 104 C69 94 70 83 72 74 Z"
                fill={fillFor('Chest')}
                stroke={strokeFor('Chest')}
                strokeWidth={strokeWidthFor('Chest')}
              />
              <path
                d="M148 74 C136 71 123 72 112 77 L112 111 C124 115 140 113 149 104 C151 94 150 83 148 74 Z"
                fill={fillFor('Chest')}
                stroke={strokeFor('Chest')}
                strokeWidth={strokeWidthFor('Chest')}
              />
              {/* Clavicular & sternal fiber cues */}
              <path
                d="M75 88 Q91 86 105 90 M74 99 Q91 101 105 103 M145 88 Q129 86 115 90 M146 99 Q129 101 115 103"
                stroke="var(--bg)"
                strokeWidth="0.85"
                fill="none"
                opacity="0.38"
              />
            </g>

            {/* Biceps Brachii (Long & Short Heads) */}
            <g filter={filterFor('Biceps')}>
              <path
                d="M52 115 C45 129 44 146 47 161 L63 159 C67 146 67 129 63 116 Z"
                fill={fillFor('Biceps')}
                stroke={strokeFor('Biceps')}
                strokeWidth={strokeWidthFor('Biceps')}
              />
              <path
                d="M168 115 C175 129 176 146 173 161 L157 159 C153 146 153 129 157 116 Z"
                fill={fillFor('Biceps')}
                stroke={strokeFor('Biceps')}
                strokeWidth={strokeWidthFor('Biceps')}
              />
              <path
                d="M55 122 C53 136 53 148 55 157 M165 122 C167 136 167 148 165 157"
                stroke="var(--bg)"
                strokeWidth="0.9"
                fill="none"
                opacity="0.4"
              />
            </g>

            {/* Forearms (Brachioradialis & Flexors) */}
            <g filter={filterFor('Forearms')}>
              <path
                d="M46 164 C40 179 38 197 37 215 L49 216 C54 199 59 182 62 163 Z"
                fill={fillFor('Forearms')}
                stroke={strokeFor('Forearms')}
                strokeWidth={strokeWidthFor('Forearms')}
              />
              <path
                d="M174 164 C180 179 182 197 183 215 L171 216 C166 199 161 182 158 163 Z"
                fill={fillFor('Forearms')}
                stroke={strokeFor('Forearms')}
                strokeWidth={strokeWidthFor('Forearms')}
              />
              {/* Forearm flexor line */}
              <path
                d="M51 171 L43 209 M169 171 L177 209"
                stroke="var(--bg)"
                strokeWidth="0.8"
                opacity="0.38"
              />
            </g>

            {/* Hands */}
            <path
              d="M36 218 C32 227 32 239 36 245 C40 247 45 244 47 236 L49 219 Z"
              fill={`url(#${baseGradId})`}
              stroke="var(--muscle-stroke)"
              strokeWidth="0.9"
            />
            <path
              d="M184 218 C188 227 188 239 184 245 C180 247 175 244 173 236 L171 219 Z"
              fill={`url(#${baseGradId})`}
              stroke="var(--muscle-stroke)"
              strokeWidth="0.9"
            />

            {/* External Obliques & Serratus Ribs (Core) */}
            <g filter={filterFor('Core')}>
              <path
                d="M72 110 C70 132 72 158 77 183 L88 188 L88 117 Z"
                fill={fillFor('Core')}
                stroke={strokeFor('Core')}
                strokeWidth={strokeWidthFor('Core')}
              />
              <path
                d="M148 110 C150 132 148 158 143 183 L132 188 L132 117 Z"
                fill={fillFor('Core')}
                stroke={strokeFor('Core')}
                strokeWidth={strokeWidthFor('Core')}
              />
              {/* Rectus Abdominis (6-Pack + Lower Abs) */}
              {/* Upper Pair */}
              <rect
                x="91"
                y="117"
                width="17"
                height="20"
                rx="5"
                fill={fillFor('Core')}
                stroke={strokeFor('Core')}
                strokeWidth={strokeWidthFor('Core')}
              />
              <rect
                x="112"
                y="117"
                width="17"
                height="20"
                rx="5"
                fill={fillFor('Core')}
                stroke={strokeFor('Core')}
                strokeWidth={strokeWidthFor('Core')}
              />
              {/* Mid Pair */}
              <rect
                x="91"
                y="140"
                width="17"
                height="20"
                rx="5"
                fill={fillFor('Core')}
                stroke={strokeFor('Core')}
                strokeWidth={strokeWidthFor('Core')}
              />
              <rect
                x="112"
                y="140"
                width="17"
                height="20"
                rx="5"
                fill={fillFor('Core')}
                stroke={strokeFor('Core')}
                strokeWidth={strokeWidthFor('Core')}
              />
              {/* Lower Pair */}
              <path
                d="M91 163 H108 V192 C100 192 93 187 91 178 Z"
                fill={fillFor('Core')}
                stroke={strokeFor('Core')}
                strokeWidth={strokeWidthFor('Core')}
              />
              <path
                d="M112 163 H129 V178 C127 187 120 192 112 192 Z"
                fill={fillFor('Core')}
                stroke={strokeFor('Core')}
                strokeWidth={strokeWidthFor('Core')}
              />
            </g>

            {/* Pelvis / Hip Flexor Junction */}
            <path
              d="M76 187 L91 196 L110 212 L129 196 L144 187 L148 206 L110 220 L72 206 Z"
              fill={`url(#${baseGradId})`}
              stroke="var(--muscle-stroke)"
              strokeWidth="0.9"
            />

            {/* Quadriceps (Vastus Lateralis, Rectus Femoris, Vastus Medialis VMO) */}
            <g filter={filterFor('Quads')}>
              {/* Left Leg Quad Sweep */}
              <path
                d="M71 208 C63 236 65 273 74 307 L85 307 L84 218 Z"
                fill={fillFor('Quads')}
                stroke={strokeFor('Quads')}
                strokeWidth={strokeWidthFor('Quads')}
              />
              <path
                d="M84 217 L100 222 C102 254 99 282 93 308 L83 308 C80 278 81 247 84 217 Z"
                fill={fillFor('Quads')}
                stroke={strokeFor('Quads')}
                strokeWidth={strokeWidthFor('Quads')}
              />
              <path
                d="M100 224 L107 226 C108 256 104 287 96 307 L93 307 Z"
                fill={fillFor('Quads')}
                stroke={strokeFor('Quads')}
                strokeWidth={strokeWidthFor('Quads')}
              />

              {/* Right Leg Quad Sweep */}
              <path
                d="M149 208 C157 236 155 273 146 307 L135 307 L136 218 Z"
                fill={fillFor('Quads')}
                stroke={strokeFor('Quads')}
                strokeWidth={strokeWidthFor('Quads')}
              />
              <path
                d="M136 217 L120 222 C118 254 121 282 127 308 L137 308 C140 278 139 247 136 217 Z"
                fill={fillFor('Quads')}
                stroke={strokeFor('Quads')}
                strokeWidth={strokeWidthFor('Quads')}
              />
              <path
                d="M120 224 L113 226 C112 256 116 287 124 307 L127 307 Z"
                fill={fillFor('Quads')}
                stroke={strokeFor('Quads')}
                strokeWidth={strokeWidthFor('Quads')}
              />
            </g>

            {/* Kneecaps (Patellae) */}
            <ellipse
              cx="86"
              cy="315"
              rx="9"
              ry="7"
              fill={`url(#${baseGradId})`}
              stroke="var(--muscle-stroke)"
              strokeWidth="0.9"
            />
            <ellipse
              cx="134"
              cy="315"
              rx="9"
              ry="7"
              fill={`url(#${baseGradId})`}
              stroke="var(--muscle-stroke)"
              strokeWidth="0.9"
            />

            {/* Lower Legs (Tibialis Anterior & Calf Flare) */}
            <g filter={filterFor('Calves')}>
              <path
                d="M75 324 C69 344 71 372 78 399 L93 399 C97 372 99 346 95 324 Z"
                fill={fillFor('Calves')}
                stroke={strokeFor('Calves')}
                strokeWidth={strokeWidthFor('Calves')}
              />
              <path
                d="M145 324 C151 344 149 372 142 399 L127 399 C123 372 121 346 125 324 Z"
                fill={fillFor('Calves')}
                stroke={strokeFor('Calves')}
                strokeWidth={strokeWidthFor('Calves')}
              />
              {/* Tibia crest line */}
              <path
                d="M86 327 L85 395 M134 327 L135 395"
                stroke="var(--bg)"
                strokeWidth="0.9"
                opacity="0.4"
              />
            </g>

            {/* Feet */}
            <path
              d="M78 401 L93 401 L95 415 C89 419 77 419 71 415 Z"
              fill={`url(#${baseGradId})`}
              stroke="var(--muscle-stroke)"
              strokeWidth="0.9"
            />
            <path
              d="M127 401 L142 401 L149 415 C143 419 131 419 125 415 Z"
              fill={`url(#${baseGradId})`}
              stroke="var(--muscle-stroke)"
              strokeWidth="0.9"
            />
          </svg>
          <span className="text-[10px] font-semibold uppercase tracking-widest text-[var(--text-muted)] mt-2">
            Anterior · Front
          </span>
        </div>

        {/* ================= POSTERIOR (BACK) ================= */}
        <div className="flex flex-col items-center rounded-xl border border-[var(--border)]/70 bg-[var(--bg)]/60 py-3 px-2">
          <svg
            viewBox="0 0 220 430"
            className="w-full max-w-[152px] h-auto"
            role="img"
            aria-label={`Back anatomy highlighting ${primaryMuscles.join(', ')}`}
          >
            {/* Cranium (Back of Head) */}
            <path
              d="M93 26 C93 13 101 7 110 7 C119 7 127 13 127 26 C127 37 122 45 117 49 L103 49 C98 45 93 37 93 26 Z"
              fill={`url(#${baseGradId})`}
              stroke="var(--muscle-stroke)"
              strokeWidth="1"
            />
            {/* Cervical Neck */}
            <path
              d="M101 49 L101 64 L119 64 L119 49 Z"
              fill={`url(#${baseGradId})`}
              stroke="var(--muscle-stroke)"
              strokeWidth="0.9"
            />

            {/* Rear Deltoids */}
            <g filter={filterFor('Rear Delts')}>
              <path
                d="M72 72 C57 73 48 82 47 97 C47 107 52 114 60 117 C67 108 71 96 74 83 Z"
                fill={fillFor('Rear Delts')}
                stroke={strokeFor('Rear Delts')}
                strokeWidth={strokeWidthFor('Rear Delts')}
              />
              <path
                d="M148 72 C163 73 172 82 173 97 C173 107 168 114 160 117 C153 108 149 96 146 83 Z"
                fill={fillFor('Rear Delts')}
                stroke={strokeFor('Rear Delts')}
                strokeWidth={strokeWidthFor('Rear Delts')}
              />
              <path
                d="M55 86 Q63 94 59 109 M165 86 Q157 94 161 109"
                stroke="var(--bg)"
                strokeWidth="0.9"
                fill="none"
                opacity="0.4"
              />
            </g>

            {/* Back Musculature: Trapezius Diamond + Rhomboids + Lats + Erector Spinae */}
            <g filter={filterFor('Back')}>
              {/* Trapezius Diamond (Upper, Mid, Lower) */}
              <path
                d="M101 60 L119 60 L146 76 L133 104 L110 135 L87 104 L74 76 Z"
                fill={fillFor('Back')}
                stroke={strokeFor('Back')}
                strokeWidth={strokeWidthFor('Back')}
              />
              {/* Infraspinatus / Teres Major */}
              <path
                d="M73 83 L88 104 L76 116 L66 108 Z"
                fill={fillFor('Back')}
                stroke={strokeFor('Back')}
                strokeWidth={strokeWidthFor('Back')}
              />
              <path
                d="M147 83 L132 104 L144 116 L154 108 Z"
                fill={fillFor('Back')}
                stroke={strokeFor('Back')}
                strokeWidth={strokeWidthFor('Back')}
              />
              {/* Sweeping Latissimus Dorsi (Lats V-Taper) */}
              <path
                d="M68 111 L87 106 L108 137 L107 168 L80 164 C73 145 69 127 68 111 Z"
                fill={fillFor('Back')}
                stroke={strokeFor('Back')}
                strokeWidth={strokeWidthFor('Back')}
              />
              <path
                d="M152 111 L133 106 L112 137 L113 168 L140 164 C147 145 151 127 152 111 Z"
                fill={fillFor('Back')}
                stroke={strokeFor('Back')}
                strokeWidth={strokeWidthFor('Back')}
              />
              {/* Lower Back / Erector Spinae */}
              <path
                d="M84 164 L108 168 L108 190 L86 186 Z"
                fill={fillFor('Back')}
                stroke={strokeFor('Back')}
                strokeWidth={strokeWidthFor('Back')}
              />
              <path
                d="M136 164 L112 168 L112 190 L134 186 Z"
                fill={fillFor('Back')}
                stroke={strokeFor('Back')}
                strokeWidth={strokeWidthFor('Back')}
              />
              {/* Spinal column line */}
              <line
                x1="110"
                y1="62"
                x2="110"
                y2="190"
                stroke="var(--bg)"
                strokeWidth="1.2"
                opacity="0.55"
              />
            </g>

            {/* Triceps (Lateral & Long Heads Horseshoe) */}
            <g filter={filterFor('Triceps')}>
              <path
                d="M52 116 C45 129 44 146 47 161 L63 159 C67 145 66 128 62 116 Z"
                fill={fillFor('Triceps')}
                stroke={strokeFor('Triceps')}
                strokeWidth={strokeWidthFor('Triceps')}
              />
              <path
                d="M168 116 C175 129 176 146 173 161 L157 159 C153 145 154 128 158 116 Z"
                fill={fillFor('Triceps')}
                stroke={strokeFor('Triceps')}
                strokeWidth={strokeWidthFor('Triceps')}
              />
              {/* Horseshoe tendon contour */}
              <path
                d="M50 132 Q55 147 61 134 M170 132 Q165 147 159 134"
                stroke="var(--bg)"
                strokeWidth="1"
                fill="none"
                opacity="0.48"
              />
            </g>

            {/* Forearm Extensors (Back) */}
            <g filter={filterFor('Forearms')}>
              <path
                d="M46 164 C40 179 38 197 37 215 L49 216 C54 199 59 182 62 163 Z"
                fill={fillFor('Forearms')}
                stroke={strokeFor('Forearms')}
                strokeWidth={strokeWidthFor('Forearms')}
              />
              <path
                d="M174 164 C180 179 182 197 183 215 L171 216 C166 199 161 182 158 163 Z"
                fill={fillFor('Forearms')}
                stroke={strokeFor('Forearms')}
                strokeWidth={strokeWidthFor('Forearms')}
              />
            </g>

            {/* Hands */}
            <path
              d="M36 218 C32 227 32 239 36 245 C40 247 45 244 47 236 L49 219 Z"
              fill={`url(#${baseGradId})`}
              stroke="var(--muscle-stroke)"
              strokeWidth="0.9"
            />
            <path
              d="M184 218 C188 227 188 239 184 245 C180 247 175 244 173 236 L171 219 Z"
              fill={`url(#${baseGradId})`}
              stroke="var(--muscle-stroke)"
              strokeWidth="0.9"
            />

            {/* Gluteus Medius & Maximus */}
            <g filter={filterFor('Glutes')}>
              <path
                d="M78 186 L108 191 L108 237 C91 241 75 233 70 218 C69 205 72 194 78 186 Z"
                fill={fillFor('Glutes')}
                stroke={strokeFor('Glutes')}
                strokeWidth={strokeWidthFor('Glutes')}
              />
              <path
                d="M142 186 L112 191 L112 237 C129 241 145 233 150 218 C151 205 148 194 142 186 Z"
                fill={fillFor('Glutes')}
                stroke={strokeFor('Glutes')}
                strokeWidth={strokeWidthFor('Glutes')}
              />
              {/* Glute medius curve */}
              <path
                d="M76 202 Q90 205 104 203 M144 202 Q130 205 116 203"
                stroke="var(--bg)"
                strokeWidth="0.85"
                fill="none"
                opacity="0.38"
              />
            </g>

            {/* Hamstrings (Biceps Femoris & Semitendinosus) */}
            <g filter={filterFor('Hamstrings')}>
              {/* Left Hamstring */}
              <path
                d="M71 232 C66 258 69 286 76 312 L90 312 L91 239 Z"
                fill={fillFor('Hamstrings')}
                stroke={strokeFor('Hamstrings')}
                strokeWidth={strokeWidthFor('Hamstrings')}
              />
              <path
                d="M91 240 L107 239 C106 266 102 291 96 312 L89 312 Z"
                fill={fillFor('Hamstrings')}
                stroke={strokeFor('Hamstrings')}
                strokeWidth={strokeWidthFor('Hamstrings')}
              />
              {/* Right Hamstring */}
              <path
                d="M149 232 C154 258 151 286 144 312 L130 312 L129 239 Z"
                fill={fillFor('Hamstrings')}
                stroke={strokeFor('Hamstrings')}
                strokeWidth={strokeWidthFor('Hamstrings')}
              />
              <path
                d="M129 240 L113 239 C114 266 118 291 124 312 L131 312 Z"
                fill={fillFor('Hamstrings')}
                stroke={strokeFor('Hamstrings')}
                strokeWidth={strokeWidthFor('Hamstrings')}
              />
            </g>

            {/* Popliteal Back-of-Knee Crease */}
            <path
              d="M77 314 H96 M124 314 H143"
              stroke="var(--muscle-stroke)"
              strokeWidth="1.2"
              opacity="0.7"
            />

            {/* Calves (Gastrocnemius Medial & Lateral Heads + Achilles) */}
            <g filter={filterFor('Calves')}>
              {/* Left Calf */}
              <path
                d="M75 320 C67 339 69 362 77 374 L86 368 L86 320 Z"
                fill={fillFor('Calves')}
                stroke={strokeFor('Calves')}
                strokeWidth={strokeWidthFor('Calves')}
              />
              <path
                d="M86 320 L97 320 C102 339 99 360 93 374 L86 368 Z"
                fill={fillFor('Calves')}
                stroke={strokeFor('Calves')}
                strokeWidth={strokeWidthFor('Calves')}
              />
              {/* Left Soleus / Achilles Taper */}
              <path
                d="M78 372 L86 368 L93 372 L91 401 L80 401 Z"
                fill={fillFor('Calves')}
                stroke={strokeFor('Calves')}
                strokeWidth={strokeWidthFor('Calves')}
              />

              {/* Right Calf */}
              <path
                d="M145 320 C153 339 151 362 143 374 L134 368 L134 320 Z"
                fill={fillFor('Calves')}
                stroke={strokeFor('Calves')}
                strokeWidth={strokeWidthFor('Calves')}
              />
              <path
                d="M134 320 L123 320 C118 339 121 360 127 374 L134 368 Z"
                fill={fillFor('Calves')}
                stroke={strokeFor('Calves')}
                strokeWidth={strokeWidthFor('Calves')}
              />
              {/* Right Soleus / Achilles Taper */}
              <path
                d="M142 372 L134 368 L127 372 L129 401 L140 401 Z"
                fill={fillFor('Calves')}
                stroke={strokeFor('Calves')}
                strokeWidth={strokeWidthFor('Calves')}
              />
            </g>

            {/* Heels */}
            <path
              d="M79 402 L92 402 L93 416 C88 419 82 419 78 416 Z"
              fill={`url(#${baseGradId})`}
              stroke="var(--muscle-stroke)"
              strokeWidth="0.9"
            />
            <path
              d="M128 402 L141 402 L142 416 C138 419 132 419 127 416 Z"
              fill={`url(#${baseGradId})`}
              stroke="var(--muscle-stroke)"
              strokeWidth="0.9"
            />
          </svg>
          <span className="text-[10px] font-semibold uppercase tracking-widest text-[var(--text-muted)] mt-2">
            Posterior · Back
          </span>
        </div>
      </div>

      {/* Explicit Muscle Names Readout */}
      <div className="mt-3 pt-2.5 border-t border-[var(--border)] space-y-1 text-xs">
        <p className="text-[var(--text-primary)]">
          <span className="font-semibold text-[var(--accent)]">Primary Muscles:</span>{' '}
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

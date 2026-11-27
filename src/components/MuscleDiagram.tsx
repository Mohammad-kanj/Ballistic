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
  const bodyShadeId = `anat-body-${uid}`;
  const muscleRestId = `anat-rest-${uid}`;
  const primaryGradId = `anat-pri-${uid}`;
  const secondaryGradId = `anat-sec-${uid}`;
  const glowId = `anat-glow-${uid}`;

  const isPrimary = (m: MuscleGroup) => primaryMuscles.includes(m);
  const isSecondary = (m: MuscleGroup) => secondaryMuscles.includes(m);

  const fillFor = (m: MuscleGroup) => {
    if (isPrimary(m)) return `url(#${primaryGradId})`;
    if (isSecondary(m)) return `url(#${secondaryGradId})`;
    return `url(#${muscleRestId})`;
  };

  const strokeFor = (m: MuscleGroup) => {
    if (isPrimary(m)) return 'var(--accent)';
    if (isSecondary(m)) return 'var(--accent)';
    return 'rgba(255,255,255,0.09)';
  };

  const strokeWidthFor = (m: MuscleGroup) => {
    if (isPrimary(m)) return 1.1;
    if (isSecondary(m)) return 0.85;
    return 0.65;
  };

  const filterFor = (m: MuscleGroup) =>
    isPrimary(m) ? `url(#${glowId})` : undefined;

  const fiberOpacity = (m: MuscleGroup) =>
    isPrimary(m) ? 0.55 : isSecondary(m) ? 0.35 : 0.22;

  return (
    <div className="rounded-2xl border border-[var(--border)] bg-black/60 p-3.5">
      {/* Header & Legend */}
      <div className="flex items-center justify-between gap-2 mb-3">
        <span className="text-[11px] font-semibold tracking-wide uppercase text-[var(--text-secondary)]">
          Anatomical Muscle Map
        </span>
        <div className="flex items-center gap-3 text-[10px] text-[var(--text-muted)]">
          <span className="inline-flex items-center gap-1.5">
            <span
              className="w-2.5 h-2.5 rounded-full inline-block"
              style={{
                backgroundColor: 'var(--accent)',
                boxShadow: '0 0 8px var(--accent)',
              }}
            />
            Primary
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span
              className="w-2.5 h-2.5 rounded-full inline-block border border-[var(--accent)]"
              style={{ backgroundColor: 'var(--accent-secondary)' }}
            />
            Secondary
          </span>
        </div>
      </div>

      {/* Organic, Sculpted Front & Back Figures */}
      <div className="grid grid-cols-2 gap-3 items-start">
        {/* ================= ANTERIOR (FRONT) ================= */}
        <div className="flex flex-col items-center rounded-xl border border-[var(--border)]/70 bg-gradient-to-b from-white/[0.03] to-black/60 py-3 px-1.5">
          <svg
            viewBox="0 0 220 440"
            className="w-full max-w-[158px] h-auto"
            role="img"
            aria-label={`Front anatomy highlighting ${primaryMuscles.join(', ')}`}
          >
            <defs>
              {/* Soft 3D studio-lit body silhouette base */}
              <linearGradient id={bodyShadeId} x1="20%" y1="0%" x2="80%" y2="100%">
                <stop offset="0%" stopColor="#1e2228" />
                <stop offset="50%" stopColor="#12151a" />
                <stop offset="100%" stopColor="#090b0e" />
              </linearGradient>

              {/* Sculpted resting muscle volume */}
              <radialGradient id={muscleRestId} cx="35%" cy="28%" r="75%">
                <stop offset="0%" stopColor="#2c323b" />
                <stop offset="65%" stopColor="#1a1e24" />
                <stop offset="100%" stopColor="#111419" />
              </radialGradient>

              {/* Lifelike volumetric Primary Muscle Highlight */}
              <radialGradient id={primaryGradId} cx="32%" cy="25%" r="78%">
                <stop offset="0%" stopColor="#ffffff" stopOpacity="0.45" />
                <stop offset="22%" stopColor="var(--accent)" stopOpacity="1" />
                <stop offset="100%" stopColor="var(--accent-strong)" stopOpacity="0.88" />
              </radialGradient>

              {/* Subtle volumetric Secondary Muscle Tint */}
              <radialGradient id={secondaryGradId} cx="35%" cy="30%" r="75%">
                <stop offset="0%" stopColor="var(--accent)" stopOpacity="0.52" />
                <stop offset="100%" stopColor="var(--accent-strong)" stopOpacity="0.22" />
              </radialGradient>

              <filter id={glowId} x="-30%" y="-30%" width="160%" height="160%">
                <feDropShadow
                  dx="0"
                  dy="0"
                  stdDeviation="3"
                  floodColor="var(--accent)"
                  floodOpacity="0.52"
                />
              </filter>
            </defs>

            {/* Continuous Athletic Human Front Body Silhouette */}
            <path
              d="M110 8 C120 8 128 16 127 29 C126 39 122 47 118 51 C119 57 121 62 126 65 C137 68 153 71 164 78 C174 84 178 96 177 113 C181 128 182 145 178 160 C183 176 186 196 185 215 C190 225 190 239 185 246 C181 250 175 247 173 239 C172 232 172 223 172 217 C165 201 161 183 158 166 C155 151 153 136 154 123 C152 135 150 156 146 181 C152 195 156 210 156 232 C157 259 152 287 146 312 C152 332 153 356 146 382 L143 402 C148 408 154 415 152 421 C149 425 135 425 128 421 C125 418 125 411 127 402 C123 379 120 354 122 325 C120 315 120 307 118 296 C115 274 113 251 110 229 C107 251 105 274 102 296 C100 307 100 315 98 325 C100 354 97 379 93 402 C95 411 95 418 92 421 C85 425 71 425 68 421 C66 415 72 408 77 402 L74 382 C67 356 68 332 74 312 C68 287 63 259 64 232 C64 210 68 195 74 181 C70 156 68 135 66 123 C67 136 65 151 62 166 C59 183 55 201 48 217 C48 223 48 232 47 239 C45 247 39 250 35 246 C30 239 30 225 35 215 C34 196 37 176 42 160 C38 145 39 128 43 113 C42 96 46 84 56 78 C67 71 83 68 94 65 C99 62 101 57 102 51 C98 47 94 39 93 29 C92 16 100 8 110 8 Z"
              fill={`url(#${bodyShadeId})`}
              stroke="rgba(255,255,255,0.14)"
              strokeWidth="1.1"
            />

            {/* Subtle Facial / Clavicle / Neck Tendon Contours */}
            <path
              d="M101 51 C103 58 106 65 110 70 C114 65 117 58 119 51"
              fill="none"
              stroke="rgba(255,255,255,0.12)"
              strokeWidth="0.9"
            />
            <path
              d="M73 74 C86 71 98 71 107 74 M147 74 C134 71 122 71 113 74"
              fill="none"
              stroke="rgba(255,255,255,0.16)"
              strokeWidth="1"
              strokeLinecap="round"
            />

            {/* Upper Trapezius Neck-Shoulder Slopes */}
            <g filter={filterFor('Back')}>
              <path
                d="M101 58 C93 64 81 68 70 73 C81 73 93 72 102 68 C102 64 102 61 101 58 Z"
                fill={fillFor('Back')}
                stroke={strokeFor('Back')}
                strokeWidth={strokeWidthFor('Back')}
              />
              <path
                d="M119 58 C127 64 139 68 150 73 C139 73 127 72 118 68 C118 64 118 61 119 58 Z"
                fill={fillFor('Back')}
                stroke={strokeFor('Back')}
                strokeWidth={strokeWidthFor('Back')}
              />
            </g>

            {/* Anterior & Lateral Deltoids (Rounded 3D Caps) */}
            <g filter={filterFor('Shoulders')}>
              <path
                d="M70 74 C56 76 47 85 45 99 C44 109 49 117 57 121 C63 113 67 101 70 88 Z"
                fill={fillFor('Shoulders')}
                stroke={strokeFor('Shoulders')}
                strokeWidth={strokeWidthFor('Shoulders')}
              />
              <path
                d="M150 74 C164 76 173 85 175 99 C176 109 171 117 163 121 C157 113 153 101 150 88 Z"
                fill={fillFor('Shoulders')}
                stroke={strokeFor('Shoulders')}
                strokeWidth={strokeWidthFor('Shoulders')}
              />
              <path
                d="M52 86 C58 96 58 106 54 116 M60 80 C64 90 63 101 59 113 M168 86 C162 96 162 106 166 116 M160 80 C156 90 157 101 161 113"
                stroke="#000"
                strokeWidth="0.85"
                fill="none"
                opacity={fiberOpacity('Shoulders')}
              />
            </g>

            {/* ================= 4-SECTION ANATOMICAL CHEST (UP, MID, LOW, SIDES) ================= */}

            {/* 1. UPPER CHEST (Clavicular Head) */}
            <g filter={filterFor('Upper Chest')}>
              <path
                d="M72 76 C84 73 98 73 108 77 L108 88 C96 87 82 87 71 91 C70 85 70 80 72 76 Z"
                fill={fillFor('Upper Chest')}
                stroke={strokeFor('Upper Chest')}
                strokeWidth={strokeWidthFor('Upper Chest')}
              />
              <path
                d="M148 76 C136 73 122 73 112 77 L112 88 C124 87 138 87 149 91 C150 85 150 80 148 76 Z"
                fill={fillFor('Upper Chest')}
                stroke={strokeFor('Upper Chest')}
                strokeWidth={strokeWidthFor('Upper Chest')}
              />
              <path
                d="M76 82 Q91 80 105 83 M144 82 Q129 80 115 83"
                stroke="#000"
                strokeWidth="0.7"
                fill="none"
                opacity={fiberOpacity('Upper Chest')}
              />
            </g>

            {/* 2. MID CHEST (Central Sternal Belly) */}
            <g filter={filterFor('Mid Chest')}>
              <path
                d="M78 89 C89 87 99 87 108 88 L108 105 C98 106 88 106 79 103 C77 98 77 94 78 89 Z"
                fill={fillFor('Mid Chest')}
                stroke={strokeFor('Mid Chest')}
                strokeWidth={strokeWidthFor('Mid Chest')}
              />
              <path
                d="M142 89 C131 87 121 87 112 88 L112 105 C122 106 132 106 141 103 C143 98 143 94 142 89 Z"
                fill={fillFor('Mid Chest')}
                stroke={strokeFor('Mid Chest')}
                strokeWidth={strokeWidthFor('Mid Chest')}
              />
              <path
                d="M81 96 Q94 95 106 97 M139 96 Q126 95 114 97"
                stroke="#000"
                strokeWidth="0.7"
                fill="none"
                opacity={fiberOpacity('Mid Chest')}
              />
            </g>

            {/* 3. OUTER CHEST (Lateral / Side Pectoral Sweep) */}
            <g filter={filterFor('Outer Chest')}>
              <path
                d="M71 89 L79 89 C77 95 78 101 80 106 L74 111 C68 105 68 96 71 89 Z"
                fill={fillFor('Outer Chest')}
                stroke={strokeFor('Outer Chest')}
                strokeWidth={strokeWidthFor('Outer Chest')}
              />
              <path
                d="M149 89 L141 89 C143 95 142 101 140 106 L146 111 C152 105 152 96 149 89 Z"
                fill={fillFor('Outer Chest')}
                stroke={strokeFor('Outer Chest')}
                strokeWidth={strokeWidthFor('Outer Chest')}
              />
            </g>

            {/* 4. LOWER CHEST (Inferior Abdominal Ridge) */}
            <g filter={filterFor('Lower Chest')}>
              <path
                d="M80 104 C90 106 99 106 108 105 L108 113 C96 117 83 116 74 110 Z"
                fill={fillFor('Lower Chest')}
                stroke={strokeFor('Lower Chest')}
                strokeWidth={strokeWidthFor('Lower Chest')}
              />
              <path
                d="M140 104 C130 106 121 106 112 105 L112 113 C124 117 137 116 146 110 Z"
                fill={fillFor('Lower Chest')}
                stroke={strokeFor('Lower Chest')}
                strokeWidth={strokeWidthFor('Lower Chest')}
              />
            </g>

            {/* Biceps Brachii (Curved Organic Muscle Bellies) */}
            <g filter={filterFor('Biceps')}>
              <path
                d="M50 118 C43 130 42 147 46 162 C52 164 59 162 63 158 C67 145 67 129 63 117 C59 119 54 119 50 118 Z"
                fill={fillFor('Biceps')}
                stroke={strokeFor('Biceps')}
                strokeWidth={strokeWidthFor('Biceps')}
              />
              <path
                d="M170 118 C177 130 178 147 174 162 C168 164 161 162 157 158 C153 145 153 129 157 117 C161 119 166 119 170 118 Z"
                fill={fillFor('Biceps')}
                stroke={strokeFor('Biceps')}
                strokeWidth={strokeWidthFor('Biceps')}
              />
              {/* Short & long head split line */}
              <path
                d="M56 122 C53 135 53 148 56 159 M164 122 C167 135 167 148 164 159"
                stroke="#000"
                strokeWidth="0.9"
                fill="none"
                opacity={fiberOpacity('Biceps')}
              />
            </g>

            {/* Forearms (Sculpted Brachioradialis Taper) */}
            <g filter={filterFor('Forearms')}>
              <path
                d="M46 163 C39 176 37 195 37 215 C41 217 45 217 48 215 C54 198 59 181 62 162 C57 164 51 164 46 163 Z"
                fill={fillFor('Forearms')}
                stroke={strokeFor('Forearms')}
                strokeWidth={strokeWidthFor('Forearms')}
              />
              <path
                d="M174 163 C181 176 183 195 183 215 C179 217 175 217 172 215 C166 198 161 181 158 162 C163 164 169 164 174 163 Z"
                fill={fillFor('Forearms')}
                stroke={strokeFor('Forearms')}
                strokeWidth={strokeWidthFor('Forearms')}
              />
              <path
                d="M53 168 C48 184 45 198 43 212 M167 168 C172 184 175 198 177 212"
                stroke="#000"
                strokeWidth="0.8"
                fill="none"
                opacity={fiberOpacity('Forearms')}
              />
            </g>

            {/* Core: Organic Sculpted 6-Pack Rectus Abdominis + External Obliques + Serratus */}
            <g filter={filterFor('Core')}>
              {/* Left & Right Oblique Sweeps */}
              <path
                d="M73 114 C70 135 72 160 77 183 C81 187 86 191 91 193 C89 172 89 144 91 120 C84 119 78 117 73 114 Z"
                fill={fillFor('Core')}
                stroke={strokeFor('Core')}
                strokeWidth={strokeWidthFor('Core')}
              />
              <path
                d="M147 114 C150 135 148 160 143 183 C139 187 134 191 129 193 C131 172 131 144 129 120 C136 119 142 117 147 114 Z"
                fill={fillFor('Core')}
                stroke={strokeFor('Core')}
                strokeWidth={strokeWidthFor('Core')}
              />
              {/* Serratus rib notches */}
              <path
                d="M75 124 L85 128 M75 134 L85 138 M145 124 L135 128 M145 134 L135 138"
                stroke="#000"
                strokeWidth="0.9"
                opacity={fiberOpacity('Core')}
              />

              {/* Sculpted Curved Ab Bellies (Zero flat rectangles!) */}
              {/* Upper pair */}
              <path
                d="M93 120 C97 117 104 117 108 120 C109 126 109 133 107 137 C102 139 96 138 92 135 C91 130 91 124 93 120 Z"
                fill={fillFor('Core')}
                stroke={strokeFor('Core')}
                strokeWidth={strokeWidthFor('Core')}
              />
              <path
                d="M127 120 C123 117 116 117 112 120 C111 126 111 133 113 137 C118 139 124 138 128 135 C129 130 129 124 127 120 Z"
                fill={fillFor('Core')}
                stroke={strokeFor('Core')}
                strokeWidth={strokeWidthFor('Core')}
              />
              {/* Mid pair */}
              <path
                d="M92 141 C97 139 103 139 108 142 C109 148 109 155 107 160 C102 162 96 161 92 157 C91 151 91 146 92 141 Z"
                fill={fillFor('Core')}
                stroke={strokeFor('Core')}
                strokeWidth={strokeWidthFor('Core')}
              />
              <path
                d="M128 141 C123 139 117 139 112 142 C111 148 111 155 113 160 C118 162 124 161 128 157 C129 151 129 146 128 141 Z"
                fill={fillFor('Core')}
                stroke={strokeFor('Core')}
                strokeWidth={strokeWidthFor('Core')}
              />
              {/* Lower tapered V-abs */}
              <path
                d="M93 164 C98 162 104 163 108 166 C109 176 108 189 107 198 C100 194 94 185 92 174 Z"
                fill={fillFor('Core')}
                stroke={strokeFor('Core')}
                strokeWidth={strokeWidthFor('Core')}
              />
              <path
                d="M127 164 C122 162 116 163 112 166 C111 176 112 189 113 198 C120 194 126 185 128 174 Z"
                fill={fillFor('Core')}
                stroke={strokeFor('Core')}
                strokeWidth={strokeWidthFor('Core')}
              />
            </g>

            {/* Quadriceps (Organic Vastus Lateralis Sweep, Rectus Femoris, Teardrop VMO) */}
            <g filter={filterFor('Quads')}>
              {/* Left Leg: Vastus Lateralis */}
              <path
                d="M71 206 C62 232 64 268 74 303 C79 305 83 302 85 296 C82 269 82 241 85 217 C80 212 75 208 71 206 Z"
                fill={fillFor('Quads')}
                stroke={strokeFor('Quads')}
                strokeWidth={strokeWidthFor('Quads')}
              />
              {/* Left Leg: Rectus Femoris */}
              <path
                d="M86 216 C91 218 97 221 101 225 C102 252 99 281 92 304 C87 305 84 302 83 296 C81 268 82 240 86 216 Z"
                fill={fillFor('Quads')}
                stroke={strokeFor('Quads')}
                strokeWidth={strokeWidthFor('Quads')}
              />
              {/* Left Leg: Vastus Medialis (VMO Teardrop) */}
              <path
                d="M102 227 C107 232 108 248 106 268 C104 284 101 297 96 305 C93 305 92 301 93 295 C97 274 101 251 102 227 Z"
                fill={fillFor('Quads')}
                stroke={strokeFor('Quads')}
                strokeWidth={strokeWidthFor('Quads')}
              />

              {/* Right Leg: Vastus Lateralis */}
              <path
                d="M149 206 C158 232 156 268 146 303 C141 305 137 302 135 296 C138 269 138 241 135 217 C140 212 145 208 149 206 Z"
                fill={fillFor('Quads')}
                stroke={strokeFor('Quads')}
                strokeWidth={strokeWidthFor('Quads')}
              />
              {/* Right Leg: Rectus Femoris */}
              <path
                d="M134 216 C129 218 123 221 119 225 C118 252 121 281 128 304 C133 305 136 302 137 296 C139 268 138 240 134 216 Z"
                fill={fillFor('Quads')}
                stroke={strokeFor('Quads')}
                strokeWidth={strokeWidthFor('Quads')}
              />
              {/* Right Leg: Vastus Medialis (VMO Teardrop) */}
              <path
                d="M118 227 C113 232 112 248 114 268 C116 284 119 297 124 305 C127 305 128 301 127 295 C123 274 119 251 118 227 Z"
                fill={fillFor('Quads')}
                stroke={strokeFor('Quads')}
                strokeWidth={strokeWidthFor('Quads')}
              />
            </g>

            {/* Sculpted Kneecap Shadows */}
            <path
              d="M78 314 C82 308 91 308 95 314 C91 321 82 321 78 314 Z M125 314 C129 308 138 308 142 314 C138 321 129 321 125 314 Z"
              fill="rgba(0,0,0,0.28)"
              stroke="rgba(255,255,255,0.12)"
              strokeWidth="0.8"
            />

            {/* Lower Legs (Tibialis Anterior & Calf Flare) */}
            <g filter={filterFor('Calves')}>
              <path
                d="M75 326 C68 345 71 372 78 398 C83 400 89 400 93 397 C98 372 99 346 95 326 C89 329 81 329 75 326 Z"
                fill={fillFor('Calves')}
                stroke={strokeFor('Calves')}
                strokeWidth={strokeWidthFor('Calves')}
              />
              <path
                d="M145 326 C152 345 149 372 142 398 C137 400 131 400 127 397 C122 372 121 346 125 326 C131 329 139 329 145 326 Z"
                fill={fillFor('Calves')}
                stroke={strokeFor('Calves')}
                strokeWidth={strokeWidthFor('Calves')}
              />
              <path
                d="M86 330 C85 352 84 374 85 395 M134 330 C135 352 136 374 135 395"
                stroke="#000"
                strokeWidth="0.85"
                fill="none"
                opacity={fiberOpacity('Calves')}
              />
            </g>
          </svg>
          <span className="text-[10px] font-semibold uppercase tracking-widest text-[var(--text-muted)] mt-1.5">
            Front
          </span>
        </div>

        {/* ================= POSTERIOR (BACK) ================= */}
        <div className="flex flex-col items-center rounded-xl border border-[var(--border)]/70 bg-gradient-to-b from-white/[0.03] to-black/60 py-3 px-1.5">
          <svg
            viewBox="0 0 220 440"
            className="w-full max-w-[158px] h-auto"
            role="img"
            aria-label={`Back anatomy highlighting ${primaryMuscles.join(', ')}`}
          >
            {/* Continuous Athletic Human Back Body Silhouette */}
            <path
              d="M110 8 C120 8 128 16 127 29 C126 39 122 47 118 51 C119 57 121 62 126 65 C137 68 153 71 164 78 C174 84 178 96 177 113 C181 128 182 145 178 160 C183 176 186 196 185 215 C190 225 190 239 185 246 C181 250 175 247 173 239 C172 232 172 223 172 217 C165 201 161 183 158 166 C155 151 153 136 154 123 C152 135 150 156 146 181 C152 195 156 210 156 232 C157 259 152 287 146 312 C152 332 153 356 146 382 L143 402 C146 410 146 419 141 422 C135 424 129 422 127 416 L127 402 C123 379 120 354 122 325 C120 315 120 307 118 296 C115 274 113 251 110 229 C107 251 105 274 102 296 C100 307 100 315 98 325 C100 354 97 379 93 402 L93 416 C91 422 85 424 79 422 C74 419 74 410 77 402 L74 382 C67 356 68 332 74 312 C68 287 63 259 64 232 C64 210 68 195 74 181 C70 156 68 135 66 123 C67 136 65 151 62 166 C59 183 55 201 48 217 C48 223 48 232 47 239 C45 247 39 250 35 246 C30 239 30 225 35 215 C34 196 37 176 42 160 C38 145 39 128 43 113 C42 96 46 84 56 78 C67 71 83 68 94 65 C99 62 101 57 102 51 C98 47 94 39 93 29 C92 16 100 8 110 8 Z"
              fill={`url(#${bodyShadeId})`}
              stroke="rgba(255,255,255,0.14)"
              strokeWidth="1.1"
            />

            {/* Rear Deltoids (Sculpted Posterior Caps) */}
            <g filter={filterFor('Rear Delts')}>
              <path
                d="M72 74 C57 76 47 85 45 99 C44 109 49 116 58 119 C65 110 71 97 74 84 Z"
                fill={fillFor('Rear Delts')}
                stroke={strokeFor('Rear Delts')}
                strokeWidth={strokeWidthFor('Rear Delts')}
              />
              <path
                d="M148 74 C163 76 173 85 175 99 C176 109 171 116 162 119 C155 110 149 97 146 84 Z"
                fill={fillFor('Rear Delts')}
                stroke={strokeFor('Rear Delts')}
                strokeWidth={strokeWidthFor('Rear Delts')}
              />
              <path
                d="M54 88 C61 95 62 104 58 114 M166 88 C159 95 158 104 162 114"
                stroke="#000"
                strokeWidth="0.8"
                fill="none"
                opacity={fiberOpacity('Rear Delts')}
              />
            </g>

            {/* Back Musculature: Organic Trapezius Hood, Infraspinatus, Sweeping Lat Wings & Erector Spinae */}
            <g filter={filterFor('Back')}>
              {/* Trapezius Diamond Hood */}
              <path
                d="M101 57 C106 55 114 55 119 57 C126 65 137 70 146 76 C142 87 136 98 128 109 C121 120 115 131 110 140 C105 131 99 120 92 109 C84 98 78 87 74 76 C83 70 94 65 101 57 Z"
                fill={fillFor('Back')}
                stroke={strokeFor('Back')}
                strokeWidth={strokeWidthFor('Back')}
              />
              {/* Infraspinatus & Teres Major */}
              <path
                d="M73 84 C79 92 85 100 90 108 C84 114 76 118 68 115 C66 105 69 94 73 84 Z"
                fill={fillFor('Back')}
                stroke={strokeFor('Back')}
                strokeWidth={strokeWidthFor('Back')}
              />
              <path
                d="M147 84 C141 92 135 100 130 108 C136 114 144 118 152 115 C154 105 151 94 147 84 Z"
                fill={fillFor('Back')}
                stroke={strokeFor('Back')}
                strokeWidth={strokeWidthFor('Back')}
              />
              {/* Sweeping Latissimus Dorsi (V-Taper Wings) */}
              <path
                d="M68 116 C77 118 85 115 91 109 C98 120 104 132 108 142 C108 154 108 164 107 171 C97 170 86 168 79 164 C72 148 68 131 68 116 Z"
                fill={fillFor('Back')}
                stroke={strokeFor('Back')}
                strokeWidth={strokeWidthFor('Back')}
              />
              <path
                d="M152 116 C143 118 135 115 129 109 C122 120 116 132 112 142 C112 154 112 164 113 171 C123 170 134 168 141 164 C148 148 152 131 152 116 Z"
                fill={fillFor('Back')}
                stroke={strokeFor('Back')}
                strokeWidth={strokeWidthFor('Back')}
              />
              {/* Lower Back / Erector Spinae Columns */}
              <path
                d="M82 166 C91 169 100 171 108 171 L108 190 C99 190 91 188 85 184 Z"
                fill={fillFor('Back')}
                stroke={strokeFor('Back')}
                strokeWidth={strokeWidthFor('Back')}
              />
              <path
                d="M138 166 C129 169 120 171 112 171 L112 190 C121 190 129 188 135 184 Z"
                fill={fillFor('Back')}
                stroke={strokeFor('Back')}
                strokeWidth={strokeWidthFor('Back')}
              />
              {/* Spinal furrow + lat fiber sweeps */}
              <path
                d="M110 60 L110 190 M76 126 Q90 136 104 152 M144 126 Q130 136 116 152"
                stroke="#000"
                strokeWidth="0.95"
                fill="none"
                opacity={fiberOpacity('Back')}
              />
            </g>

            {/* Triceps (Sculpted Horseshoe Lateral & Long Heads) */}
            <g filter={filterFor('Triceps')}>
              <path
                d="M50 118 C43 130 42 147 46 162 C52 164 59 162 63 158 C67 145 67 129 63 117 C59 119 54 119 50 118 Z"
                fill={fillFor('Triceps')}
                stroke={strokeFor('Triceps')}
                strokeWidth={strokeWidthFor('Triceps')}
              />
              <path
                d="M170 118 C177 130 178 147 174 162 C168 164 161 162 157 158 C153 145 153 129 157 117 C161 119 166 119 170 118 Z"
                fill={fillFor('Triceps')}
                stroke={strokeFor('Triceps')}
                strokeWidth={strokeWidthFor('Triceps')}
              />
              {/* Horseshoe tendon arc */}
              <path
                d="M49 131 C53 148 58 148 61 131 M171 131 C167 148 162 148 159 131"
                stroke="#000"
                strokeWidth="1"
                fill="none"
                opacity={fiberOpacity('Triceps')}
              />
            </g>

            {/* Forearm Extensors (Back) */}
            <g filter={filterFor('Forearms')}>
              <path
                d="M46 163 C39 176 37 195 37 215 C41 217 45 217 48 215 C54 198 59 181 62 162 C57 164 51 164 46 163 Z"
                fill={fillFor('Forearms')}
                stroke={strokeFor('Forearms')}
                strokeWidth={strokeWidthFor('Forearms')}
              />
              <path
                d="M174 163 C181 176 183 195 183 215 C179 217 175 217 172 215 C166 198 161 181 158 162 C163 164 169 164 174 163 Z"
                fill={fillFor('Forearms')}
                stroke={strokeFor('Forearms')}
                strokeWidth={strokeWidthFor('Forearms')}
              />
            </g>

            {/* Gluteus Medius & Maximus (Sculpted Organic Curves) */}
            <g filter={filterFor('Glutes')}>
              <path
                d="M78 184 C88 188 99 190 108 192 C109 208 109 224 107 236 C91 242 74 235 69 219 C67 205 71 193 78 184 Z"
                fill={fillFor('Glutes')}
                stroke={strokeFor('Glutes')}
                strokeWidth={strokeWidthFor('Glutes')}
              />
              <path
                d="M142 184 C132 188 121 190 112 192 C111 208 111 224 113 236 C129 242 146 235 151 219 C153 205 149 193 142 184 Z"
                fill={fillFor('Glutes')}
                stroke={strokeFor('Glutes')}
                strokeWidth={strokeWidthFor('Glutes')}
              />
              <path
                d="M74 203 C86 208 97 209 106 205 M146 203 C134 208 123 209 114 205"
                stroke="#000"
                strokeWidth="0.85"
                fill="none"
                opacity={fiberOpacity('Glutes')}
              />
            </g>

            {/* Hamstrings (Long Sculpted Biceps Femoris & Semitendinosus Bellies) */}
            <g filter={filterFor('Hamstrings')}>
              {/* Left Leg */}
              <path
                d="M71 232 C66 257 69 286 76 310 C82 312 87 309 89 304 C91 281 91 258 91 238 C83 238 76 236 71 232 Z"
                fill={fillFor('Hamstrings')}
                stroke={strokeFor('Hamstrings')}
                strokeWidth={strokeWidthFor('Hamstrings')}
              />
              <path
                d="M91 238 C97 239 103 238 107 236 C106 264 103 289 96 310 C92 311 89 308 89 303 C91 281 91 260 91 238 Z"
                fill={fillFor('Hamstrings')}
                stroke={strokeFor('Hamstrings')}
                strokeWidth={strokeWidthFor('Hamstrings')}
              />
              {/* Right Leg */}
              <path
                d="M149 232 C154 257 151 286 144 310 C138 312 133 309 131 304 C129 281 129 258 129 238 C137 238 144 236 149 232 Z"
                fill={fillFor('Hamstrings')}
                stroke={strokeFor('Hamstrings')}
                strokeWidth={strokeWidthFor('Hamstrings')}
              />
              <path
                d="M129 238 C123 239 117 238 113 236 C114 264 117 289 124 310 C128 311 131 308 131 303 C129 281 129 260 129 238 Z"
                fill={fillFor('Hamstrings')}
                stroke={strokeFor('Hamstrings')}
                strokeWidth={strokeWidthFor('Hamstrings')}
              />
            </g>

            {/* Calves (Diamond Gastrocnemius Medial & Lateral Heads + Tapered Achilles) */}
            <g filter={filterFor('Calves')}>
              {/* Left Calf */}
              <path
                d="M75 322 C67 341 69 362 77 374 C81 372 84 369 86 365 L86 322 C82 323 78 323 75 322 Z"
                fill={fillFor('Calves')}
                stroke={strokeFor('Calves')}
                strokeWidth={strokeWidthFor('Calves')}
              />
              <path
                d="M86 322 C90 323 94 323 97 322 C102 340 100 361 93 374 C89 372 87 369 86 365 Z"
                fill={fillFor('Calves')}
                stroke={strokeFor('Calves')}
                strokeWidth={strokeWidthFor('Calves')}
              />
              <path
                d="M78 372 C82 370 84 368 86 365 C88 368 90 370 93 372 C92 383 91 393 90 401 L81 401 C80 393 79 383 78 372 Z"
                fill={fillFor('Calves')}
                stroke={strokeFor('Calves')}
                strokeWidth={strokeWidthFor('Calves')}
              />

              {/* Right Calf */}
              <path
                d="M145 322 C153 341 151 362 143 374 C139 372 136 369 134 365 L134 322 C138 323 142 323 145 322 Z"
                fill={fillFor('Calves')}
                stroke={strokeFor('Calves')}
                strokeWidth={strokeWidthFor('Calves')}
              />
              <path
                d="M134 322 C130 323 126 323 123 322 C118 340 120 361 127 374 C131 372 133 369 134 365 Z"
                fill={fillFor('Calves')}
                stroke={strokeFor('Calves')}
                strokeWidth={strokeWidthFor('Calves')}
              />
              <path
                d="M142 372 C138 370 136 368 134 365 C132 368 130 370 127 372 C128 383 129 393 130 401 L139 401 C140 393 141 383 142 372 Z"
                fill={fillFor('Calves')}
                stroke={strokeFor('Calves')}
                strokeWidth={strokeWidthFor('Calves')}
              />
            </g>
          </svg>
          <span className="text-[10px] font-semibold uppercase tracking-widest text-[var(--text-muted)] mt-1.5">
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

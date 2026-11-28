import { useId } from 'react';

interface BallisticLogoProps {
  size?: number;
  className?: string;
}

/**
 * Clean geometric Ballistic monogram:
 * - Left & base: minimal L-sit silhouette (head + torso + extended legs)
 * - Right: sculpted double-bowl wing completing the letter "B" with uniform negative-space channels
 * - Unified yellow-to-orange gradient flowing diagonally across the entire mark (zero overlap)
 */
export function BallisticLogo({ size = 32, className = '' }: BallisticLogoProps) {
  const uid = useId().replace(/:/g, '');
  const gradId = `ballistic-yo-${uid}`;

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <defs>
        <linearGradient
          id={gradId}
          gradientUnits="userSpaceOnUse"
          x1="10"
          y1="7"
          x2="55"
          y2="57"
        >
          <stop offset="0%" stopColor="#FFE82E" />
          <stop offset="48%" stopColor="#FFA310" />
          <stop offset="100%" stopColor="#FF4800" />
        </linearGradient>
      </defs>

      {/* L-Sit Athlete Head (aligned cleanly to spine x: 10.5..20.5, top y: 7) */}
      <circle cx="15.5" cy="12" r="5" fill={`url(#${gradId})`} />

      {/* L-Sit Athlete Torso + Straight Extended Legs */}
      <path
        d="M10.5 24.2 C10.5 22.3 12 21.2 14 21.2 H17 C19 21.2 20.5 22.3 20.5 24.2 V45.6 C20.5 47.1 21.4 48 22.9 48 H37.2 C38 48 38.6 48.5 38.8 49.3 L39.9 55.2 C40.1 56.2 39.4 57 38.4 57 H18 C13.5 57 10.5 54 10.5 49.5 Z"
        fill={`url(#${gradId})`}
      />

      {/* Sculpted Double-Bowl Shape Completing the Letter "B" */}
      <path
        d="M25 9 C25 7.9 25.9 7 27 7 H38 C46.8 7 52.5 11.8 52.5 19.2 C52.5 25 49.4 29.1 44.5 31 C51.4 32.6 55.5 37.4 55.5 44 C55.5 51.6 51 57 45.5 57 C44.8 57 44.3 56.5 44.1 55.7 L43.3 50 C43.1 49 43.7 48.1 44.6 47.6 C46 46.7 46.5 44.8 46.5 42.3 C46.5 38 43.8 35.5 39.5 35.5 H27 C25.9 35.5 25 34.6 25 33.5 V29.5 C25 28.4 25.9 27.5 27 27.5 H38 C41.8 27.5 43.8 25 43.8 21.5 C43.8 18 41.8 15.5 38 15.5 H27 C25.9 15.5 25 14.6 25 13.5 Z"
        fill={`url(#${gradId})`}
      />
    </svg>
  );
}

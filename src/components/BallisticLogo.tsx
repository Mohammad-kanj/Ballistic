import { useId } from 'react';

interface BallisticLogoProps {
  size?: number;
  className?: string;
}

/**
 * Bold Ballistic emblem:
 * - Thick, solid geometric L-sit athlete silhouette in bright white forming the left spine + lower bar
 * - Bold sculptural upper & lower "B" bowls in rich theme accent gradient completing the letter "B"
 */
export function BallisticLogo({ size = 34, className = '' }: BallisticLogoProps) {
  const uid = useId().replace(/:/g, '');
  const bowlGrad = `bl-bowl-${uid}`;
  const bgGrad = `bl-bg-${uid}`;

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
        <linearGradient id={bgGrad} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#16191d" />
          <stop offset="100%" stopColor="#050607" />
        </linearGradient>
        <linearGradient id={bowlGrad} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="var(--accent)" />
          <stop offset="100%" stopColor="var(--accent-strong)" />
        </linearGradient>
      </defs>

      {/* Bold Obsidian Tile with Crisp Accent Frame */}
      <rect
        x="2"
        y="2"
        width="60"
        height="60"
        rx="16"
        fill={`url(#${bgGrad})`}
        stroke={`url(#${bowlGrad})`}
        strokeWidth="3"
      />

      {/* Sculpted Thick Upper Bowl of the "B" */}
      <path
        d="M27 11 H39.5 C48.2 11 53.5 15.8 53.5 22.8 C53.5 29.2 48.8 33.4 40.5 34 H28 V26.8 H38.8 C42.8 26.8 45 25.1 45 22.6 C45 19.9 42.8 18.2 38.8 18.2 H27 Z"
        fill={`url(#${bowlGrad})`}
      />

      {/* Sculpted Thick Lower Counter-Arc Closing the "B" */}
      <path
        d="M39 33.4 C49.5 33.6 55.5 38.3 55.5 45.2 C55.5 50.8 50.8 54 43.2 54 H38.5 V46.8 H42.6 C45.6 46.8 47.4 45.4 47.4 43.4 C47.4 41.2 45.2 39.8 41.2 39.8 H35.5 Z"
        fill={`url(#${bowlGrad})`}
        opacity="0.92"
      />

      {/* Bold Filled L-Sit Athlete Silhouette (Left Spine + Extended Horizontal Legs) */}
      {/* Head */}
      <circle cx="17.5" cy="14.5" r="5.4" fill="#FFFFFF" />

      {/* Thick Solid Torso + Extended L-Sit Legs */}
      <path
        d="M12.5 23.5 C12.5 22.2 13.6 21.2 15 21.2 H20.8 C22.2 21.2 23.2 22.2 23.2 23.5 V44.2 C23.2 45.2 24 46 25 46 H43.5 C45.4 46 47 47.6 47 49.5 V50.5 C47 52.4 45.4 54 43.5 54 H21 C15.8 54 12.5 50.7 12.5 45.5 Z"
        fill="#FFFFFF"
      />

      {/* Bold Supporting L-Sit Arm Pressing Down */}
      <path
        d="M21 27.5 L31.2 36.2 V51.5 C31.2 53 30 54 28.5 54 H26.2 C24.8 54 23.8 53 23.8 51.5 V39.4 L17.8 33.4 Z"
        fill="#FFFFFF"
      />

      {/* Crisp Accent Anchor Bar under Supporting Hand */}
      <rect x="23" y="54.2" width="10.5" height="3.2" rx="1.6" fill={`url(#${bowlGrad})`} />
    </svg>
  );
}

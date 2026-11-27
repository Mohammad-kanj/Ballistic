interface BallisticLogoProps {
  size?: number;
  className?: string;
}

/**
 * Ballistic emblem:
 * - Left vertical spine + extended bottom horizontal leg = stylized calisthenics L-sit athlete
 *   (head dot, vertical torso, pressing arm, straight extended legs forming the L base)
 * - Sculpted upper bowl & lower counter-arc completing the athletic letter "B"
 */
export function BallisticLogo({ size = 30, className = '' }: BallisticLogoProps) {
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
      {/* Outer sleek badge outline */}
      <rect
        x="2"
        y="2"
        width="60"
        height="60"
        rx="15"
        fill="var(--surface)"
        stroke="var(--accent)"
        strokeWidth="2.4"
      />

      {/* Upper Bowl shape completing the "B" */}
      <path
        d="M25 14 H37.5 C44.5 14 49 18 49 23.5 C49 29 44.5 32.5 37.5 32.5 H26.5"
        stroke="var(--accent)"
        strokeWidth="4.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      {/* Lower counter-curve closing the lower loop of the "B" into the extended L-sit toes */}
      <path
        d="M39 32.5 C47.5 33 52 37.5 52 43.2 C52 48.2 47.5 51 40.5 51"
        stroke="var(--accent)"
        strokeWidth="3.6"
        strokeLinecap="round"
        opacity="0.72"
      />

      {/* Calisthenics L-Sit Athlete forming the left spine + lower bar of the "B" */}
      {/* Head */}
      <circle cx="19" cy="15.5" r="4.2" fill="var(--text-primary)" />

      {/* Vertical Torso + Extended Horizontal Legs (the "L" of the L-sit) */}
      <path
        d="M19 23 V44.5 C19 48.2 21.5 51 25.5 51 H43.5"
        stroke="var(--text-primary)"
        strokeWidth="5.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      {/* Supporting L-Sit Arm pressing down into the ground/parallettes */}
      <path
        d="M20.5 29.5 L27.5 37.5 V50.5"
        stroke="var(--text-primary)"
        strokeWidth="3.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      {/* Crisp floor/parallette contact tick */}
      <line
        x1="23.5"
        y1="52.5"
        x2="31.5"
        y2="52.5"
        stroke="var(--accent)"
        strokeWidth="2.2"
        strokeLinecap="round"
      />
    </svg>
  );
}

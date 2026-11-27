export function DynamicBoxBackground() {
  return (
    <div
      aria-hidden="true"
      className="fixed inset-0 z-0 pointer-events-none overflow-hidden bg-black"
    >
      {/* Subtle architectural dark-box grid (44px x 44px tiles with 1px light channels) */}
      <div className="ballistic-box-grid absolute inset-0" />

      {/* Animated strings of light gliding horizontally and vertically along the box seams */}
      <div className="ballistic-beam-h ballistic-beam-h-1" />
      <div className="ballistic-beam-h ballistic-beam-h-2" />
      <div className="ballistic-beam-h ballistic-beam-h-3" />

      <div className="ballistic-beam-v ballistic-beam-v-1" />
      <div className="ballistic-beam-v ballistic-beam-v-2" />
      <div className="ballistic-beam-v ballistic-beam-v-3" />

      {/* Soft dark vignette so foreground text always has effortless contrast */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(circle at 50% 25%, transparent 0%, rgba(0, 0, 0, 0.55) 100%)',
        }}
      />
    </div>
  );
}

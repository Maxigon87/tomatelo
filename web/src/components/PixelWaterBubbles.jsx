const BUBBLES = Array.from({ length: 14 }, (_, i) => ({
  id: i,
  left: `${(i * 6.8 + 4) % 92}%`,
  size: 10 + (i % 5) * 2, // 10px - 18px
  delay: `${(i * 0.75) % 7}s`,
  duration: `${8 + (i % 4) * 1.6}s`,
  pops: i % 2 === 0,
}));

export function PixelWaterBubbles() {
  return (
    <div
      aria-hidden="true"
      className="fixed inset-0 pointer-events-none overflow-hidden z-0"
    >
      {BUBBLES.map((b) => (
        <span
          key={b.id}
          className={b.pops ? 'pixel-bubble-pop' : 'pixel-bubble-rise'}
          style={{
            left: b.left,
            width: `${b.size}px`,
            height: `${b.size}px`,
            animationDelay: b.delay,
            animationDuration: b.duration,
          }}
        />
      ))}
    </div>
  );
}

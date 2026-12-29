const BUBBLES = Array.from({ length: 8 }, (_, i) => ({
  id: i,
  left: `${(i * 11.5 + 6) % 90}%`,
  size: 10 + (i % 4) * 2, // 10px - 16px
  delay: `${(i * 0.9) % 6.5}s`,
  duration: `${8.5 + (i % 3) * 1.8}s`,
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

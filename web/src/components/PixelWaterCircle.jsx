import { useEffect, useRef, useState } from 'react';

const GRID_SIZE = 36; // Grilla 36x36 pixel-art renderizada en Canvas 2D sin re-renders de React
const BUBBLES = [
  { x: 9, speed: 3.2, offset: 0.1 },
  { x: 18, speed: 2.5, offset: 0.5 },
  { x: 26, speed: 3.8, offset: 0.8 },
];

export function PixelWaterCircle({
  progress = 0,
  currentMl = 0,
  heatActive = false,
  pointerX = null,
}) {
  const [iceDip, setIceDip] = useState([false, false]);
  const [icePhase, setIcePhase] = useState(() =>
    heatActive && progress >= 0.15 ? 'floating' : 'hidden'
  );
  const [iceDropped, setIceDropped] = useState(() => heatActive && progress >= 0.15);

  const canvasRef = useRef(null);
  const iceRefs = useRef([null, null]);
  const prevMlRef = useRef(currentMl);

  // Estado continuo en refs para correr a 60fps con 0 re-renders de React
  const animRef = useRef({
    phase: 0,
    tiltSlope: 0,
    agitationUntil: 0,
    clamped: Math.max(0, Math.min(1, progress)),
    pointerX,
    icePhase: heatActive && progress >= 0.15 ? 'floating' : 'hidden',
    iceDip: [false, false],
  });

  const clamped = Math.max(0, Math.min(1, progress));
  animRef.current.clamped = clamped;
  animRef.current.pointerX = pointerX;
  animRef.current.icePhase = icePhase;
  animRef.current.iceDip = iceDip;

  useEffect(() => {
    const handleOrientation = (e) => {
      if (typeof e.gamma !== 'number') return;
      const clampedGamma = Math.max(-45, Math.min(45, e.gamma));
      const normalized = -clampedGamma / 45;
      animRef.current.tiltSlope = animRef.current.tiltSlope * 0.75 + normalized * 0.25;
    };
    window.addEventListener('deviceorientation', handleOrientation, { passive: true });
    return () => window.removeEventListener('deviceorientation', handleOrientation);
  }, []);

  useEffect(() => {
    if (currentMl > prevMlRef.current) {
      animRef.current.agitationUntil = performance.now() + 1000;
    }
    prevMlRef.current = currentMl;
  }, [currentMl]);

  useEffect(() => {
    let rafId;
    let last = performance.now();

    const tick = (now) => {
      if (typeof document !== 'undefined' && document.hidden) {
        last = now;
        rafId = requestAnimationFrame(tick);
        return;
      }

      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;

      const s = animRef.current;
      s.phase = (s.phase + dt * 2.8) % (Math.PI * 2);

      const canvas = canvasRef.current;
      const ctx = canvas?.getContext('2d');
      if (ctx) {
        ctx.clearRect(0, 0, GRID_SIZE, GRID_SIZE);

        const c = s.clamped;
        const waveAmp = now < s.agitationUntil ? 1.8 : 0.85;
        const baseRow = GRID_SIZE * (1 - c);

        for (let x = 0; x < GRID_SIZE; x++) {
          const wave = Math.sin(s.phase + x * 0.45) * waveAmp;
          const tiltOffset = ((x - GRID_SIZE / 2) / (GRID_SIZE / 2)) * (s.tiltSlope * 4.5);
          let touchRipple = 0;
          if (s.pointerX !== null) {
            const dist = Math.abs(x / GRID_SIZE - s.pointerX);
            if (dist < 0.22) {
              touchRipple = Math.cos((dist / 0.22) * Math.PI) * 1.4;
            }
          }
          const surfaceY = Math.round(baseRow + wave + tiltOffset + touchRipple);
          if (surfaceY < GRID_SIZE) {
            const clampedY = Math.max(0, surfaceY);
            const bodyH = GRID_SIZE - clampedY - 1;
            if (bodyH > 0) {
              ctx.fillStyle = 'rgba(34, 211, 238, 0.34)';
              ctx.fillRect(x, clampedY + 1, 1, bodyH);
            }
            ctx.fillStyle = 'rgba(138, 235, 255, 0.72)';
            ctx.fillRect(x, clampedY, 1, 1);
          }
        }

        if (c > 0.08) {
          ctx.fillStyle = 'rgba(224, 247, 250, 0.75)';
          for (let i = 0; i < BUBBLES.length; i++) {
            const b = BUBBLES[i];
            const t = ((s.phase / (Math.PI * 2)) * b.speed + b.offset) % 1;
            const by = Math.round(GRID_SIZE - 1 - t * (GRID_SIZE * c - 2));
            if (by > baseRow + 1 && by < GRID_SIZE) {
              ctx.fillRect(b.x, by, 1, 1);
            }
          }
        }

        // Actualizar flotación de los cubitos de hielo directo en DOM sin re-renderizar React
        if (s.icePhase !== 'hidden') {
          for (let idx = 0; idx < 2; idx++) {
            const el = iceRefs.current[idx];
            if (!el) continue;
            const iceGridX = idx === 0 ? 8 : 26;
            const waveOffsetPx = Math.sin(s.phase + iceGridX * 0.45) * waveAmp * 4.5;
            const bobRot = Math.sin(s.phase + idx * 1.7) * 6;
            if (s.iceDip[idx]) {
              el.style.transform = `translate3d(0, ${(waveOffsetPx + 16).toFixed(1)}px, 0) rotate(${bobRot.toFixed(1)}deg) scale(0.9)`;
            } else if (s.icePhase === 'melting') {
              el.style.transform = `translate3d(0, ${(waveOffsetPx + 10).toFixed(1)}px, 0) rotate(${bobRot.toFixed(1)}deg) scale(0.15)`;
            } else {
              el.style.transform = `translate3d(0, ${waveOffsetPx.toFixed(1)}px, 0) rotate(${bobRot.toFixed(1)}deg)`;
            }
          }
        }
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, []);

  const surfacePercent = Math.max(8, Math.min(86, (1 - clamped) * 100));

  useEffect(() => {
    const shouldShow = heatActive && clamped >= 0.15;
    if (shouldShow) {
      if (icePhase === 'hidden' || icePhase === 'melting') {
        setIcePhase('dropping');
        setIceDropped(false);
        const raf = requestAnimationFrame(() => {
          requestAnimationFrame(() => setIceDropped(true));
        });
        const t = setTimeout(() => setIcePhase('floating'), 580);
        return () => {
          cancelAnimationFrame(raf);
          clearTimeout(t);
        };
      }
    } else if (icePhase === 'floating' || icePhase === 'dropping') {
      setIcePhase('melting');
      const t = setTimeout(() => {
        setIcePhase('hidden');
        setIceDropped(false);
      }, 460);
      return () => clearTimeout(t);
    }
    return undefined;
  }, [heatActive, clamped, icePhase]);

  const handleIceTap = (idx) => {
    if (navigator.vibrate) navigator.vibrate(15);
    setIceDip((prev) => {
      const next = [...prev];
      next[idx] = true;
      return next;
    });
    setTimeout(() => {
      setIceDip((prev) => {
        const next = [...prev];
        next[idx] = false;
        return next;
      });
    }, 320);
  };

  return (
    <div
      aria-hidden="true"
      className="absolute inset-[8px] overflow-hidden pointer-events-none"
    >
      <canvas
        ref={canvasRef}
        width={GRID_SIZE}
        height={GRID_SIZE}
        className="w-full h-full pixel-art block"
        style={{ imageRendering: 'pixelated' }}
      />

      {icePhase !== 'hidden' && (
        <>
          {[0, 1].map((idx) => {
            const isDropping = icePhase === 'dropping' && !iceDropped;
            const isMelting = icePhase === 'melting';
            const topValue = isDropping ? '-18px' : `calc(${surfacePercent}% - 6px)`;

            return (
              <button
                key={idx}
                ref={(el) => {
                  iceRefs.current[idx] = el;
                }}
                type="button"
                onClick={() => handleIceTap(idx)}
                aria-label="Tocar cubito de hielo"
                className="pointer-events-auto absolute w-4 h-4 bg-[#E0F7FA]/85 border-2 border-[#8AEBFF] cursor-pointer will-change-transform"
                style={{
                  top: topValue,
                  left: idx === 0 ? '20%' : '72%',
                  opacity: isMelting ? 0 : 1,
                  transition: [
                    `top ${idx === 0 ? '520ms' : '600ms'} cubic-bezier(0.34, 1.35, 0.64, 1)`,
                    isMelting
                      ? 'transform 450ms ease-in, opacity 450ms ease-in'
                      : iceDip[idx]
                      ? 'transform 160ms ease-out'
                      : 'opacity 200ms ease-out',
                  ].join(', '),
                }}
              />
            );
          })}
        </>
      )}
    </div>
  );
}

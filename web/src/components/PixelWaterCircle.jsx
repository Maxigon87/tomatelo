import { useEffect, useRef, useState } from 'react';

const GRID_SIZE = 36; // 36x36 bloques pixelados (~5px cada uno en 188px)

export function PixelWaterCircle({
  progress = 0,
  currentMl = 0,
  heatActive = false,
  pointerX = null,
}) {
  const [phase, setPhase] = useState(0);
  const [agitation, setAgitation] = useState(0);
  const [tiltSlope, setTiltSlope] = useState(0);
  const [iceDip, setIceDip] = useState([false, false]);
  const prevMlRef = useRef(currentMl);

  useEffect(() => {
    const handleOrientation = (e) => {
      if (typeof e.gamma !== 'number') return;
      // gamma: inclinación lateral (-90 a 90). Limitamos a +/-45 grados.
      const clampedGamma = Math.max(-45, Math.min(45, e.gamma));
      const normalized = clampedGamma / 45; // -1 a 1
      setTiltSlope((prev) => prev * 0.75 + normalized * 0.25);
    };
    window.addEventListener('deviceorientation', handleOrientation);
    return () => window.removeEventListener('deviceorientation', handleOrientation);
  }, []);

  useEffect(() => {
    let rafId;
    let last = performance.now();
    const tick = (now) => {
      const dt = (now - last) / 1000;
      last = now;
      setPhase((p) => (p + dt * 2.8) % (Math.PI * 2));
      rafId = requestAnimationFrame(tick);
    };
    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, []);

  useEffect(() => {
    if (currentMl > prevMlRef.current) {
      setAgitation(1);
      const t = setTimeout(() => setAgitation(0), 1000);
      prevMlRef.current = currentMl;
      return () => clearTimeout(t);
    }
    prevMlRef.current = currentMl;
    return undefined;
  }, [currentMl]);

  const clamped = Math.max(0, Math.min(1, progress));
  const waveAmp = agitation > 0 ? 1.8 : 0.85;
  const baseRow = GRID_SIZE * (1 - clamped);

  const columns = [];
  for (let x = 0; x < GRID_SIZE; x++) {
    const wave = Math.sin(phase + x * 0.45) * waveAmp;
    const tiltOffset = ((x - GRID_SIZE / 2) / (GRID_SIZE / 2)) * (tiltSlope * 4.5);
    let touchRipple = 0;
    if (pointerX !== null) {
      const dist = Math.abs(x / GRID_SIZE - pointerX);
      if (dist < 0.22) {
        touchRipple = Math.cos((dist / 0.22) * Math.PI) * 1.4;
      }
    }
    const surfaceY = Math.round(baseRow + wave + tiltOffset + touchRipple);
    if (surfaceY < GRID_SIZE) {
      const clampedY = Math.max(0, surfaceY);
      // Cuerpo del agua
      columns.push(
        <rect
          key={`w-${x}`}
          x={x}
          y={clampedY + 1}
          width={1}
          height={GRID_SIZE - clampedY - 1}
          fill="rgba(34, 211, 238, 0.34)"
        />
      );
      // Fila superior de espuma cian clara
      columns.push(
        <rect
          key={`f-${x}`}
          x={x}
          y={clampedY}
          width={1}
          height={1}
          fill="rgba(138, 235, 255, 0.72)"
        />
      );
    }
  }

  // Burbujas pixeladas pequeñas subiendo lentamente dentro del agua
  const bubbles = [
    { x: 9, speed: 3.2, offset: 0.1 },
    { x: 18, speed: 2.5, offset: 0.5 },
    { x: 26, speed: 3.8, offset: 0.8 },
  ];

  const bubbleRects = bubbles.map((b, idx) => {
    if (clamped <= 0.08) return null;
    const t = ((phase / (Math.PI * 2)) * b.speed + b.offset) % 1;
    const by = Math.round(GRID_SIZE - 1 - t * (GRID_SIZE * clamped - 2));
    if (by <= baseRow + 1 || by >= GRID_SIZE) return null;
    return (
      <rect
        key={`b-${idx}`}
        x={b.x}
        y={by}
        width={1}
        height={1}
        fill="rgba(224, 247, 250, 0.75)"
      />
    );
  });

  const surfacePercent = Math.max(8, Math.min(86, (1 - clamped) * 100));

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
      <svg
        viewBox={`0 0 ${GRID_SIZE} ${GRID_SIZE}`}
        className="w-full h-full pixel-art"
        shapeRendering="crispEdges"
        preserveAspectRatio="none"
      >
        {columns}
        {bubbleRects}
      </svg>

      {/* Cubitos de hielo pixelados flotando en la ola cuando Día caluroso está activo */}
      {heatActive && clamped >= 0.15 && (
        <>
          {[0, 1].map((idx) => {
            const iceGridX = idx === 0 ? 8 : 26;
            const waveOffsetPx = Math.sin(phase + iceGridX * 0.45) * waveAmp * 4.5;
            const bobRot = Math.sin(phase + idx * 1.7) * 6;
            return (
              <button
                key={idx}
                type="button"
                onClick={() => handleIceTap(idx)}
                aria-label="Tocar cubito de hielo"
                className="pointer-events-auto absolute w-4 h-4 bg-[#E0F7FA]/85 border-2 border-[#8AEBFF] cursor-pointer"
                style={{
                  top: `calc(${surfacePercent}% - 6px)`,
                  left: idx === 0 ? '20%' : '72%',
                  transform: iceDip[idx]
                    ? `translateY(${waveOffsetPx + 16}px) rotate(${bobRot}deg) scale(0.9)`
                    : `translateY(${waveOffsetPx}px) rotate(${bobRot}deg)`,
                  transition: iceDip[idx] ? 'transform 160ms ease-out' : 'none',
                }}
              />
            );
          })}
        </>
      )}
    </div>
  );
}


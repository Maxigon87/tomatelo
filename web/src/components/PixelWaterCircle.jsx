import { useEffect, useRef, useState } from 'react';

const GRID_SIZE = 96; // Grilla 96x96 pixel-art para mayor detalle en algas, peces y patito

// Burbujas base (0-49%: ocasionales) y burbujas extra (100%+: constantes)
const BASE_BUBBLES = [
  { x: 24, speed: 1.8, offset: 0.1 },
  { x: 64, speed: 1.4, offset: 0.55 },
];

const EXTRA_BUBBLES = [
  { x: 14, speed: 2.6, offset: 0.3 },
  { x: 38, speed: 3.1, offset: 0.72 },
  { x: 52, speed: 2.2, offset: 0.18 },
  { x: 76, speed: 2.9, offset: 0.85 },
  { x: 85, speed: 2.4, offset: 0.44 },
];

function drawPixelSeaweed(ctx, baseX, heightCells, phase, surfaceAtX, darkColor, mainColor, tipColor) {
  for (let i = 0; i < heightCells; i++) {
    const gy = GRID_SIZE - 1 - i;
    if (gy <= surfaceAtX) break;
    const sway = Math.round(Math.sin(phase * 1.1 + i * 0.25 + baseX * 0.15) * (i >= 4 ? 1.8 : 0));
    const gx = Math.max(2, Math.min(GRID_SIZE - 3, baseX + sway));
    const col = i >= heightCells - 2 ? tipColor : i % 3 === 0 ? darkColor : mainColor;
    ctx.fillStyle = col;
    ctx.fillRect(gx, gy, 2, 1);

    // Hojitas laterales detalladas cada ciertos segmentos
    if (i > 3 && i < heightCells - 1 && i % 5 === 0) {
      const dir = (i / 5) % 2 === 0 ? 1 : -1;
      ctx.fillStyle = mainColor;
      ctx.fillRect(gx + dir * 2, gy, 2, 1);
      ctx.fillStyle = tipColor;
      ctx.fillRect(gx + dir * 3, gy - 1, 1, 1);
    }
  }
}

function drawPixelFish(ctx, fx, fy, dir, bodyCol, finCol, shadeCol) {
  // Pececito pixel art detallado (~11x7) con contorno, aleta, ojo con brillo y cola
  const x = Math.round(fx);
  const y = Math.round(fy);
  const d = dir >= 0 ? 1 : -1;
  const px = (ox, oy, w, h, col) => {
    ctx.fillStyle = col;
    const drawX = d > 0 ? x + ox : x - ox - w + 1;
    ctx.fillRect(drawX, y + oy, w, h);
  };

  // Contorno oscuro sutil
  px(-2, -3, 5, 1, '#083344');
  px(-2, 3, 5, 1, '#083344');
  px(3, -2, 1, 5, '#083344');
  px(-3, -2, 1, 5, '#083344');

  // Cola articulada
  px(-5, -2, 2, 2, finCol);
  px(-5, 1, 2, 2, finCol);
  px(-4, -1, 1, 3, bodyCol);

  // Cuerpo principal
  px(-2, -2, 5, 5, bodyCol);
  px(-1, 1, 3, 2, shadeCol);
  px(-1, -2, 3, 1, finCol); // Brillo superior

  // Aleta dorsal y ventral
  px(-1, -4, 2, 1, finCol);
  px(0, 3, 2, 1, finCol);

  // Ojo con brillo blanco
  px(1, -1, 2, 2, '#0A0E13');
  px(1, -1, 1, 1, '#F8FAFC');
}

function drawRubberDuck(ctx, dx, surfaceY) {
  // Patito de goma pixel art detallado (~10x9) flotando en la superficie
  const x = Math.round(dx);
  const y = Math.round(surfaceY) - 6;
  if (y < 1 || y >= GRID_SIZE - 2) return;

  const px = (ox, oy, w, h, col) => {
    ctx.fillStyle = col;
    ctx.fillRect(x + ox, y + oy, w, h);
  };

  // Cuerpo amarillo redondeado
  px(0, 3, 8, 4, '#FACC15');
  px(1, 2, 6, 1, '#FACC15');
  px(1, 6, 6, 1, '#EAB308');
  // Colita levantada
  px(-1, 2, 2, 2, '#FACC15');
  // Alita
  px(2, 4, 3, 2, '#CA8A04');
  px(2, 4, 2, 1, '#FEF08A');
  // Cabeza
  px(4, -2, 4, 4, '#FEF08A');
  px(5, -3, 2, 1, '#FEF08A');
  // Ojito con brillo
  px(6, -1, 1, 1, '#0A0E13');
  // Piquito naranja
  px(8, 0, 2, 2, '#FB923C');
  px(8, 0, 1, 1, '#FDBA74');
}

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

  const animRef = useRef({
    phase: 0,
    swimTime: 0,
    tiltSlope: 0,
    agitationUntil: 0,
    clamped: Math.max(0, Math.min(1, progress)),
    rawProgress: Math.max(0, progress),
    pointerX,
    icePhase: heatActive && progress >= 0.15 ? 'floating' : 'hidden',
    iceDip: [false, false],
  });

  const clamped = Math.max(0, Math.min(1, progress));
  animRef.current.clamped = clamped;
  animRef.current.rawProgress = Math.max(0, progress);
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
    const surfaceCols = new Int16Array(GRID_SIZE);

    const tick = (now) => {
      if (typeof document !== 'undefined' && document.hidden) {
        last = now;
        rafId = requestAnimationFrame(tick);
        return;
      }

      // Limitar a ~30 FPS para estética pixel art fluida con mitad de carga CPU/GPU
      if (now - last < 33) {
        rafId = requestAnimationFrame(tick);
        return;
      }

      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;

      const s = animRef.current;
      s.phase = (s.phase + dt * 2.8) % (Math.PI * 2);
      s.swimTime += dt;

      const canvas = canvasRef.current;
      const ctx = canvas?.getContext('2d');
      if (ctx) {
        ctx.clearRect(0, 0, GRID_SIZE, GRID_SIZE);

        const c = s.clamped;
        const pct = Math.round(s.rawProgress * 100);
        const waveAmp = now < s.agitationUntil ? 4.2 : 2.1;
        const baseRow = GRID_SIZE * (1 - c);

        for (let x = 0; x < GRID_SIZE; x++) {
          const wave = Math.sin(s.phase + x * 0.17) * waveAmp;
          const tiltOffset = ((x - GRID_SIZE / 2) / (GRID_SIZE / 2)) * (s.tiltSlope * 11);
          let touchRipple = 0;
          if (s.pointerX !== null) {
            const dist = Math.abs(x / GRID_SIZE - s.pointerX);
            if (dist < 0.22) {
              touchRipple = Math.cos((dist / 0.22) * Math.PI) * 3.5;
            }
          }
          const surfaceY = Math.round(baseRow + wave + tiltOffset + touchRipple);
          surfaceCols[x] = surfaceY;
          if (surfaceY < GRID_SIZE) {
            const clampedY = Math.max(0, surfaceY);
            const bodyH = GRID_SIZE - clampedY - 2;
            if (bodyH > 0) {
              ctx.fillStyle = 'rgba(34, 211, 238, 0.34)';
              ctx.fillRect(x, clampedY + 2, 1, bodyH);
            }
            ctx.fillStyle = 'rgba(138, 235, 255, 0.72)';
            ctx.fillRect(x, clampedY, 1, 2);
          }
        }

        // === Ecosistema vivo progresivo (96x96 pixel art) ===
        if (pct >= 50 && c > 0.2) {
          drawPixelSeaweed(ctx, 13, 18, s.phase, surfaceCols[13], '#15803D', '#22C55E', '#86EFAC');
          drawPixelSeaweed(ctx, 81, 15, s.phase + 1.4, surfaceCols[81], '#0F766E', '#14B8A6', '#5EEAD4');

          if (pct >= 100) {
            drawPixelSeaweed(ctx, 24, 12, s.phase + 2.3, surfaceCols[24], '#166534', '#4ADE80', '#BBF7D0');
            drawPixelSeaweed(ctx, 70, 20, s.phase + 0.7, surfaceCols[70], '#15803D', '#22C55E', '#86EFAC');
            drawPixelSeaweed(ctx, 48, 13, s.phase + 3.1, surfaceCols[48], '#0F766E', '#2DD4BF', '#99F6E4');
          }
        }

        // 80% a 99% (racha asegurada): 1 pececito pixelado nadando despacio detrás de la mascota
        if (pct >= 80 && c > 0.35) {
          const fishCycle1 = (s.swimTime * 0.14) % 2;
          const dir1 = fishCycle1 < 1 ? 1 : -1;
          const normX1 = fishCycle1 < 1 ? fishCycle1 : 2 - fishCycle1;
          const fx1 = 14 + normX1 * 68;
          const col1 = Math.max(4, Math.min(GRID_SIZE - 5, Math.round(fx1)));
          const minFishY1 = Math.max(surfaceCols[col1] + 9, GRID_SIZE - 28);
          const fy1 = Math.min(GRID_SIZE - 10, minFishY1 + Math.sin(s.swimTime * 1.8) * 3.0);
          if (fy1 > surfaceCols[col1] + 6) {
            drawPixelFish(ctx, fx1, fy1, dir1, '#FB923C', '#FDBA74', '#EA580C');
          }
        }

        // 100%+: ecosistema completo con segundo pececito + patito de goma flotando
        if (pct >= 100 && c > 0.5) {
          const fishCycle2 = ((s.swimTime * 0.19) + 1.1) % 2;
          const dir2 = fishCycle2 < 1 ? 1 : -1;
          const normX2 = fishCycle2 < 1 ? fishCycle2 : 2 - fishCycle2;
          const fx2 = 16 + normX2 * 64;
          const col2 = Math.max(4, Math.min(GRID_SIZE - 5, Math.round(fx2)));
          const fy2 = Math.max(
            surfaceCols[col2] + 10,
            Math.min(GRID_SIZE - 16, Math.round(baseRow + (GRID_SIZE - baseRow) * 0.42 + Math.cos(s.swimTime * 2.1) * 3.2))
          );
          if (fy2 > surfaceCols[col2] + 6) {
            drawPixelFish(ctx, fx2, fy2, dir2, '#F472B6', '#FBCFE8', '#DB2777');
          }

          const duckX = 18 + (Math.sin(s.swimTime * 0.45) * 0.5 + 0.5) * 16;
          const duckCol = Math.max(6, Math.min(GRID_SIZE - 12, Math.round(duckX)));
          drawRubberDuck(ctx, duckCol, surfaceCols[duckCol]);
        }

        // Burbujas pixeladas 2x2
        if (c > 0.08) {
          ctx.fillStyle = 'rgba(224, 247, 250, 0.78)';
          const activeBubbles = pct >= 100 ? [...BASE_BUBBLES, ...EXTRA_BUBBLES] : BASE_BUBBLES;
          for (let i = 0; i < activeBubbles.length; i++) {
            const b = activeBubbles[i];
            const t = ((s.swimTime * 0.28 * b.speed) + b.offset) % 1;
            const by = Math.round(GRID_SIZE - 2 - t * (GRID_SIZE * c - 5));
            if (by > surfaceCols[b.x] + 3 && by < GRID_SIZE - 1) {
              ctx.fillRect(b.x, by, 2, 2);
            }
          }
        }

        if (s.icePhase !== 'hidden') {
          for (let idx = 0; idx < 2; idx++) {
            const el = iceRefs.current[idx];
            if (!el) continue;
            const iceGridX = idx === 0 ? 22 : 70;
            const waveOffsetPx = Math.sin(s.phase + iceGridX * 0.17) * waveAmp * 1.8;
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

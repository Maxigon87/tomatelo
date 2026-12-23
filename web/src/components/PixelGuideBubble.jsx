import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';

const PAD = 6;
const BUBBLE_W = 268;
const MARGIN = 12;

export function PixelGuideBubble({
  targetRef,
  step,
  totalSteps,
  title,
  text,
  position = 'bottom', // 'top' | 'bottom'
  onNext,
  onSkip,
  nextLabel,
}) {
  const [rect, setRect] = useState(null);
  const isLast = step >= totalSteps;
  const label = nextLabel || (isLast ? '¡LISTO!' : 'SIGUIENTE');

  useEffect(() => {
    const updateRect = () => {
      const el = targetRef?.current;
      if (!el) return;
      const r = el.getBoundingClientRect();
      setRect({
        top: r.top,
        left: r.left,
        width: r.width,
        height: r.height,
        bottom: r.bottom,
        right: r.right,
      });
    };

    // Medición inmediata + doble rAF + re-medición tras estabilización del layout
    updateRect();
    let raf2 = 0;
    const raf1 = requestAnimationFrame(() => {
      raf2 = requestAnimationFrame(updateRect);
    });
    const t1 = setTimeout(updateRect, 80);
    const t2 = setTimeout(updateRect, 280);

    let observer;
    if (typeof ResizeObserver !== 'undefined') {
      observer = new ResizeObserver(updateRect);
      if (targetRef?.current) observer.observe(targetRef.current);
      if (document.body) observer.observe(document.body);
    }

    window.addEventListener('resize', updateRect, { passive: true });
    window.addEventListener('scroll', updateRect, { capture: true, passive: true });

    return () => {
      cancelAnimationFrame(raf1);
      if (raf2) cancelAnimationFrame(raf2);
      clearTimeout(t1);
      clearTimeout(t2);
      if (observer) observer.disconnect();
      window.removeEventListener('resize', updateRect);
      window.removeEventListener('scroll', updateRect, { capture: true });
    };
  }, [targetRef, step]);

  if (typeof document === 'undefined' || !rect) return null;

  const vw = window.innerWidth;
  const vh = window.innerHeight;

  // Hueco del spotlight con pequeño margen
  const cutX = Math.max(0, rect.left - PAD);
  const cutY = Math.max(0, rect.top - PAD);
  const cutW = Math.min(vw - cutX, rect.width + PAD * 2);
  const cutH = Math.min(vh - cutY, rect.height + PAD * 2);

  // Ancho y posición horizontal del tooltip (siempre dentro del viewport)
  const bubbleW = Math.min(BUBBLE_W, vw - MARGIN * 2);
  const targetCenterX = cutX + cutW / 2;
  const bubbleLeft = Math.max(
    MARGIN,
    Math.min(vw - bubbleW - MARGIN, targetCenterX - bubbleW / 2)
  );

  // Posición vertical: usar preferencia, o invertir si no entra en pantalla
  const estimatedBubbleH = 165;
  const placeTop =
    position === 'top'
      ? cutY > estimatedBubbleH + 16
      : vh - (cutY + cutH) < estimatedBubbleH + 16 && cutY > estimatedBubbleH + 16;

  const bubbleStyle = {
    position: 'fixed',
    width: `${bubbleW}px`,
    left: `${Math.round(bubbleLeft)}px`,
    zIndex: 10000,
    ...(placeTop
      ? { bottom: `${Math.round(vh - cutY + 12)}px` }
      : { top: `${Math.round(cutY + cutH + 12)}px` }),
    boxShadow:
      '0 12px 30px rgba(0, 0, 0, 0.55), 0 0 22px rgba(34, 211, 238, 0.3)',
  };

  // Posición horizontal de la flecha apuntando al centro del objetivo
  const arrowLeft = Math.max(
    18,
    Math.min(bubbleW - 18, targetCenterX - bubbleLeft)
  );

  const maskId = `pixel-guide-mask-${step}`;

  return createPortal(
    <>
      {/* Backdrop a pantalla completa con recorte exacto SVG (cubre márgenes y navbar) */}
      <svg
        aria-hidden="true"
        className="pointer-events-auto"
        style={{
          position: 'fixed',
          inset: 0,
          width: '100vw',
          height: '100dvh',
          zIndex: 9998,
        }}
        viewBox={`0 0 ${vw} ${vh}`}
        preserveAspectRatio="none"
      >
        <defs>
          <mask id={maskId}>
            <rect x="0" y="0" width={vw} height={vh} fill="white" />
            <rect x={cutX} y={cutY} width={cutW} height={cutH} fill="black" />
          </mask>
        </defs>
        <rect
          x="0"
          y="0"
          width={vw}
          height={vh}
          fill="rgba(0, 0, 0, 0.7)"
          mask={`url(#${maskId})`}
        />
      </svg>

      {/* Borde de enfoque limpio alrededor del objetivo */}
      <div
        aria-hidden="true"
        className="pointer-events-none border-2 border-primary/90 shadow-[0_0_16px_rgba(34,211,238,0.45)]"
        style={{
          position: 'fixed',
          boxSizing: 'border-box',
          left: `${cutX}px`,
          top: `${cutY}px`,
          width: `${cutW}px`,
          height: `${cutH}px`,
          zIndex: 9999,
        }}
      />

      {/* Tooltip pixel-art flotante por encima de todo */}
      <div
        role="dialog"
        aria-live="polite"
        style={bubbleStyle}
        className="mc-panel !border-primary p-3.5 flex flex-col gap-3 pointer-events-auto"
      >
        <div
          aria-hidden="true"
          style={{ left: `${Math.round(arrowLeft)}px` }}
          className={`absolute -translate-x-1/2 w-0 h-0 border-[8px] ${
            placeTop
              ? 'top-full -mt-px border-t-primary border-l-transparent border-r-transparent border-b-transparent'
              : 'bottom-full -mb-px border-b-primary border-l-transparent border-r-transparent border-t-transparent'
          }`}
        />

        <div className="flex items-center justify-between gap-2">
          <span className="font-pixel text-[11px] text-primary uppercase">
            {title}
          </span>
          {totalSteps > 1 && (
            <span className="font-pixel text-[9px] text-on-surface-variant tabular-nums">
              {step}/{totalSteps}
            </span>
          )}
        </div>

        <p className="font-pixel text-[9.5px] leading-relaxed text-on-surface">
          {text}
        </p>

        <div className="flex items-center justify-between gap-2 pt-0.5">
          {onSkip ? (
            <button
              type="button"
              onClick={onSkip}
              className="font-pixel text-[9px] text-on-surface-variant hover:text-on-surface cursor-pointer"
            >
              SALTAR
            </button>
          ) : (
            <span />
          )}
          <button
            type="button"
            onClick={onNext}
            className="mc-btn mc-btn-primary px-3 py-1.5 font-pixel text-[10px]"
          >
            {label}
          </button>
        </div>
      </div>
    </>,
    document.body
  );
}

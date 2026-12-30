import { useEffect, useRef, useState } from 'react';
import { AxoSprite } from './AxoSprite';
import { PixelVesselSprite } from './PixelVesselSprite';

export function InteractivePet({
  mood,
  petType,
  petVariant = 'classic',
  primaryHex,
  secondaryHex,
  humanOutfit,
  humanSkinHex,
  humanGender,
  humanHairHex,
  underwater,
  animate = true,
  floating = false,
  roamRangeX = 68,
  drinkEvent = null, // { key: number, vessel: 'Vaso' | 'Botella' | 'Termo' | 'Otro' }
}) {
  const [animClass, setAnimClass] = useState('');
  const [particleKey, setParticleKey] = useState(0);
  const [isHit, setIsHit] = useState(false);
  const [isDizzy, setIsDizzy] = useState(false);
  const [specialAnim, setSpecialAnim] = useState(null); // 'jake' | 'finn' | 'spiderman'
  const [showDust, setShowDust] = useState(false);
  const [activeDrink, setActiveDrink] = useState(null); // { key, vessel }
  const drinkTimerRef = useRef(null);

  // Estados discretos para huesos SVG (solo cambian al iniciar/pausar caminata o mirar)
  const [isMoving, setIsMoving] = useState(false);
  const [isWaving, setIsWaving] = useState(false);
  const [lookDir, setLookDir] = useState(0);

  // Ref directo al DOM para mover a 60fps en GPU sin disparar re-renders de React
  const moverRef = useRef(null);
  const lookDirRef = useRef(0);
  const tapTimesRef = useRef([]);
  const timerRef = useRef(null);
  const hitTimerRef = useRef(null);
  const dustTimerRef = useRef(null);

  const aiRef = useRef({
    x: 0,
    y: 0,
    renderY: 0,
    targetX: 0,
    targetY: 0,
    waitUntil: performance.now() + 900,
    moving: false,
  });

  const applyTransform = (x, y) => {
    aiRef.current.renderY = y;
    if (moverRef.current) {
      moverRef.current.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0)`;
    }
  };

  const updateLookDir = (dir) => {
    if (lookDirRef.current !== dir) {
      lookDirRef.current = dir;
      setLookDir(dir);
    }
  };

  useEffect(() => {
    if (!animate) return undefined;
    let rafId;
    let waveTimeout;
    let last = performance.now();

    const step = (now) => {
      if (typeof document !== 'undefined' && document.hidden) {
        last = now;
        rafId = requestAnimationFrame(step);
        return;
      }

      // Limitar a ~30 FPS para reducir trabajo en CPU/GPU
      if (now - last < 33) {
        rafId = requestAnimationFrame(step);
        return;
      }

      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const ai = aiRef.current;

      if (mood === 'sleep') {
        ai.targetX = 0;
        ai.targetY = 0;
        const dx = ai.targetX - ai.x;
        const dy = ai.targetY - ai.y;
        if (Math.abs(dx) > 0.4 || Math.abs(dy) > 0.4) {
          ai.x += dx * Math.min(1, dt * 2.5);
          ai.y += dy * Math.min(1, dt * 2.5);
          applyTransform(ai.x, ai.y);
        }
        if (ai.moving) {
          ai.moving = false;
          setIsMoving(false);
          updateLookDir(0);
        }
        rafId = requestAnimationFrame(step);
        return;
      }

      if (isDizzy) {
        if (ai.moving) {
          ai.moving = false;
          setIsMoving(false);
        }
        rafId = requestAnimationFrame(step);
        return;
      }

      if (now < ai.waitUntil) {
        if (ai.moving) {
          ai.moving = false;
          setIsMoving(false);
        }
        if (underwater) {
          const floatOffset = Math.sin(now * 0.0024) * 3.2;
          applyTransform(ai.x, ai.y + floatOffset);
        }
        rafId = requestAnimationFrame(step);
        return;
      }

      const dx = ai.targetX - ai.x;
      const dy = ai.targetY - ai.y;
      const dist = Math.hypot(dx, dy);

      if (dist < 2.2) {
        ai.moving = false;
        setIsMoving(false);

        const pauseMs = 1100 + Math.random() * 1900;
        ai.waitUntil = now + pauseMs;

        if (Math.random() < 0.45) {
          updateLookDir(0);
          setIsWaving(true);
          clearTimeout(waveTimeout);
          waveTimeout = setTimeout(() => setIsWaving(false), 1150);
        } else {
          updateLookDir(Math.random() < 0.35 ? 0 : Math.random() < 0.5 ? -1 : 1);
        }

        const nextX = (Math.random() * 2 - 1) * roamRangeX;
        const maxFloatY = underwater ? 14 : floating ? 8 : 0;
        const nextY = maxFloatY > 0 ? (Math.random() * 2 - 1) * maxFloatY : 0;
        ai.targetX = Math.max(-roamRangeX, Math.min(roamRangeX, nextX));
        ai.targetY = nextY;
      } else {
        if (!ai.moving) {
          ai.moving = true;
          setIsMoving(true);
          setIsWaving(false);
        }
        const speed = underwater ? 31 : floating ? 36 : 44;
        const stepDist = Math.min(dist, speed * dt);
        ai.x += (dx / dist) * stepDist;
        ai.y += (dy / dist) * stepDist;

        const dir = Math.abs(dx) > 3 ? (dx > 0 ? 1 : -1) : 0;
        updateLookDir(dir);
        const swimWave = underwater ? Math.sin(now * 0.0035) * 2.5 : 0;
        applyTransform(ai.x, ai.y + swimWave);
      }

      rafId = requestAnimationFrame(step);
    };

    rafId = requestAnimationFrame(step);
    return () => {
      cancelAnimationFrame(rafId);
      clearTimeout(waveTimeout);
    };
  }, [animate, mood, isDizzy, floating, underwater, roamRangeX]);

  useEffect(() => {
    if (!drinkEvent || !drinkEvent.key) return undefined;
    if (drinkTimerRef.current) clearTimeout(drinkTimerRef.current);
    const variant = drinkEvent.variant || 'drink';
    const durMs = variant === 'bonk' ? 2550 : variant === 'shower' ? 2050 : 1800;
    setActiveDrink(drinkEvent);
    aiRef.current.waitUntil = Math.max(aiRef.current.waitUntil, performance.now() + durMs + 60);

    if (variant === 'bonk') {
      setIsDizzy(true);
      setIsHit(false);
    } else if (variant === 'shower') {
      setIsHit(true);
      updateLookDir(0);
    } else {
      updateLookDir(1);
    }

    setAnimClass('');
    const raf = requestAnimationFrame(() => {
      setAnimClass(
        variant === 'bonk'
          ? 'pet-anim-bonk'
          : variant === 'shower'
          ? 'pet-anim-shower'
          : 'pet-anim-drink'
      );
    });
    drinkTimerRef.current = setTimeout(() => {
      setActiveDrink(null);
      setIsDizzy(false);
      setIsHit(false);
      setAnimClass('');
      updateLookDir(0);
    }, durMs);
    return () => {
      cancelAnimationFrame(raf);
      if (drinkTimerRef.current) clearTimeout(drinkTimerRef.current);
    };
  }, [drinkEvent?.key]);

  const handleTap = () => {
    if (isDizzy || specialAnim) return;
    const now = Date.now();
    tapTimesRef.current = [...tapTimesRef.current.filter((t) => now - t < 1500), now];

    if (timerRef.current) clearTimeout(timerRef.current);
    if (hitTimerRef.current) clearTimeout(hitTimerRef.current);
    if (dustTimerRef.current) clearTimeout(dustTimerRef.current);

    if (tapTimesRef.current.length >= 4) {
      tapTimesRef.current = [];
      if (navigator.vibrate) navigator.vibrate([25, 45, 35]);
      setIsHit(false);
      setIsWaving(false);

      if (petType === 'jake' || petType === 'finn' || petType === 'spiderman') {
        setSpecialAnim(petType);
        setAnimClass(
          petType === 'jake'
            ? 'pet-anim-jake-wild'
            : petType === 'finn'
            ? 'pet-anim-finn-sword'
            : 'pet-anim-spiderman'
        );
        setParticleKey((k) => k + 1);
        const dur = petType === 'spiderman' ? 2050 : 1220;
        timerRef.current = setTimeout(() => {
          setSpecialAnim(null);
          setAnimClass('');
          aiRef.current.waitUntil = performance.now() + 450;
        }, dur);
        return;
      }

      setIsDizzy(true);
      setShowDust(false);
      setAnimClass(underwater ? 'pet-anim-dizzy-swim' : 'pet-anim-dizzy');
      setParticleKey((k) => k + 1);

      if (!underwater) {
        dustTimerRef.current = setTimeout(() => {
          setShowDust(true);
        }, 650);
      }

      timerRef.current = setTimeout(() => {
        setIsDizzy(false);
        setShowDust(false);
        setAnimClass('');
        aiRef.current.waitUntil = performance.now() + 600;
      }, 3050);
      return;
    }

    if (navigator.vibrate) navigator.vibrate(14);
    const hits = tapTimesRef.current.length;

    const push = (hits % 2 === 0 ? 1 : -1) * 6;
    aiRef.current.x = Math.max(-roamRangeX, Math.min(roamRangeX, aiRef.current.x + push));
    applyTransform(aiRef.current.x, aiRef.current.renderY);

    if (hits >= 2) {
      setIsHit(true);
      hitTimerRef.current = setTimeout(() => setIsHit(false), 310);
    }

    setAnimClass('');
    requestAnimationFrame(() => {
      setAnimClass(hits >= 2 ? 'pet-anim-hit' : `pet-anim-${petType || 'droplet'}`);
      setParticleKey((k) => k + 1);
    });

    timerRef.current = setTimeout(() => {
      setAnimClass('');
    }, 680);
  };

  const renderParticle = () => {
    if (isDizzy) {
      if (petType === 'bmo') {
        return (
          <span
            aria-hidden="true"
            className="pet-particle-float absolute -top-4 left-1/2 -translate-x-1/2 px-1.5 py-0.5 bg-[#1E3A8A] border border-[#8AEBFF] font-pixel text-[9px] text-[#F8FAFC] pointer-events-none z-30 whitespace-nowrap"
          >
            ERR 404
          </span>
        );
      }
      return (
        <div
          aria-hidden="true"
          className="absolute -top-3 left-1/2 -translate-x-1/2 w-12 h-6 pointer-events-none z-30"
          style={{ transform: underwater ? 'translate(0px, -2px)' : 'translate(22px, 6px)' }}
        >
          <span className="dizzy-star-1 absolute left-1/2 top-1 font-pixel text-[11px] text-[#FBBF24]">
            ★
          </span>
          <span className="dizzy-star-2 absolute left-1/2 top-1 font-pixel text-[10px] text-[#8AEBFF]">
            ★
          </span>
          <span className="dizzy-star-3 absolute left-1/2 top-1 font-pixel text-[11px] text-[#FFB957]">
            ★
          </span>
        </div>
      );
    }

    if (particleKey === 0) return null;
    if (isHit) {
      return (
        <span
          key={particleKey}
          className="pet-particle-float absolute -top-2 left-1/2 -translate-x-1/2 font-pixel text-[11px] text-[#FFB957] pointer-events-none"
        >
          ✦
        </span>
      );
    }

    switch (petType) {
      case 'cat':
        return (
          <span
            key={particleKey}
            className="pet-particle-float absolute -top-3 left-1/2 -translate-x-1/2 font-pixel text-[13px] text-[#FB7185] pointer-events-none"
          >
            ♥
          </span>
        );
      case 'human':
        return (
          <span
            key={particleKey}
            className="pet-particle-float absolute -top-3 left-1/2 -translate-x-1/2 font-pixel text-[13px] text-tertiary pointer-events-none"
          >
            !
          </span>
        );
      case 'blackhole':
        return (
          <span
            key={particleKey}
            className="pet-particle-float absolute -top-2 left-1/2 -translate-x-1/2 font-pixel text-[12px] text-secondary pointer-events-none"
          >
            ✦ ✧
          </span>
        );
      case 'star':
      case 'moon':
      case 'finn':
        return (
          <span
            key={particleKey}
            className="pet-particle-float absolute -top-3 left-1/2 -translate-x-1/2 font-pixel text-[12px] text-primary pointer-events-none"
          >
            ★
          </span>
        );
      case 'spiderman':
        return (
          <span
            key={particleKey}
            aria-hidden="true"
            className="pet-particle-float absolute -top-10 left-1/2 -translate-x-1/2 flex flex-col items-center pointer-events-none"
          >
            <span className="w-2 h-2 bg-white border border-[#0A0E13] inline-block" />
            <span className="w-0.5 h-8 bg-white/95 inline-block" />
          </span>
        );
      case 'astrocat':
        return (
          <span
            key={particleKey}
            className="pet-particle-float absolute -top-3 left-1/2 -translate-x-1/2 font-pixel text-[12px] text-[#22D3EE] pointer-events-none"
          >
            ✦ ★ ✦
          </span>
        );
      default:
        return (
          <span
            key={particleKey}
            className="pet-particle-float absolute -top-3 left-1/2 -translate-x-1/2 flex gap-1 pointer-events-none"
          >
            <span className="w-1.5 h-1.5 bg-primary inline-block" />
            <span className="w-1.5 h-1.5 bg-primary-container inline-block" />
            <span className="w-1.5 h-1.5 bg-primary inline-block" />
          </span>
        );
    }
  };

  return (
    <div
      ref={moverRef}
      className="relative w-28 h-28 flex items-center justify-center will-change-transform"
    >
      <button
        type="button"
        onClick={handleTap}
        aria-label="Interactuar con tu mascota"
        className="relative w-full h-full flex items-center justify-center cursor-pointer focus:outline-none select-none"
      >
        {renderParticle()}
        {activeDrink && (
          <PixelVesselSprite
            key={activeDrink.key}
            vessel={activeDrink.vessel}
            variant={activeDrink.variant || 'drink'}
          />
        )}

        {showDust && (
          <div aria-hidden="true" className="absolute bottom-1 left-1/2 pointer-events-none z-30">
            <span
              className="ko-dust absolute w-2.5 h-2.5 bg-white/80 inline-block"
              style={{ '--dx': '6px', '--dx2': '-14px' }}
            />
            <span
              className="ko-dust absolute w-3 h-3 bg-[#CBD5E1]/85 inline-block"
              style={{ '--dx': '28px', '--dx2': '44px' }}
            />
            <span
              className="ko-dust absolute w-2 h-2 bg-[#8AEBFF]/80 inline-block"
              style={{ '--dx': '20px', '--dx2': '32px' }}
            />
          </div>
        )}

        {specialAnim === 'finn' && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-4 top-4 z-30 w-10 h-10 finn-sword-slash-anim"
          >
            <svg viewBox="0 0 16 16" shapeRendering="crispEdges" className="w-10 h-10 pixel-art">
              {/* Estela blanca/cian */}
              <rect x="2" y="1" width="10" height="2" fill="#8AEBFF" />
              <rect x="4" y="3" width="8" height="1" fill="#FFFFFF" />
              {/* Hoja de espada */}
              <rect x="6" y="4" width="2" height="8" fill="#E2E8F0" />
              <rect x="6" y="4" width="1" height="8" fill="#FFFFFF" />
              {/* Guarda y mango */}
              <rect x="4" y="11" width="6" height="2" fill="#FACC15" />
              <rect x="6" y="13" width="2" height="2" fill="#78350F" />
            </svg>
          </div>
        )}

        {specialAnim === 'spiderman' && (
          <div
            aria-hidden="true"
            className="pointer-events-none fixed inset-x-0 top-24 z-40 flex justify-center spider-web-splat"
          >
            <svg
              viewBox="0 0 64 64"
              shapeRendering="crispEdges"
              className="w-44 h-44 pixel-art drop-shadow-[0_2px_0_rgba(10,14,19,0.55)]"
            >
              {/* Telaraña pixelada blanca pegada en pantalla */}
              <rect x="31" y="4" width="2" height="56" fill="#FFFFFF" />
              <rect x="4" y="31" width="56" height="2" fill="#FFFFFF" />
              <rect x="12" y="12" width="4" height="4" fill="#FFFFFF" />
              <rect x="18" y="18" width="4" height="4" fill="#FFFFFF" />
              <rect x="24" y="24" width="4" height="4" fill="#FFFFFF" />
              <rect x="36" y="36" width="4" height="4" fill="#FFFFFF" />
              <rect x="42" y="42" width="4" height="4" fill="#FFFFFF" />
              <rect x="48" y="48" width="4" height="4" fill="#FFFFFF" />
              <rect x="48" y="12" width="4" height="4" fill="#FFFFFF" />
              <rect x="42" y="18" width="4" height="4" fill="#FFFFFF" />
              <rect x="36" y="24" width="4" height="4" fill="#FFFFFF" />
              <rect x="24" y="36" width="4" height="4" fill="#FFFFFF" />
              <rect x="18" y="42" width="4" height="4" fill="#FFFFFF" />
              <rect x="12" y="48" width="4" height="4" fill="#FFFFFF" />
              {/* Anillo interior */}
              <rect x="22" y="20" width="20" height="2" fill="#E0F2FE" />
              <rect x="22" y="42" width="20" height="2" fill="#E0F2FE" />
              <rect x="20" y="22" width="2" height="20" fill="#E0F2FE" />
              <rect x="42" y="22" width="2" height="20" fill="#E0F2FE" />
              {/* Anillo exterior */}
              <rect x="14" y="10" width="36" height="2" fill="#F8FAFC" />
              <rect x="14" y="52" width="36" height="2" fill="#F8FAFC" />
              <rect x="10" y="14" width="2" height="36" fill="#F8FAFC" />
              <rect x="52" y="14" width="2" height="36" fill="#F8FAFC" />
            </svg>
          </div>
        )}

        <div className={`w-full h-full pixel-art ${animClass}`}>
          <AxoSprite
            mood={mood}
            petType={petType}
            petVariant={petVariant}
            primaryHex={primaryHex}
            secondaryHex={secondaryHex}
            humanOutfit={humanOutfit}
            humanSkinHex={humanSkinHex}
            humanGender={humanGender}
            humanHairHex={humanHairHex}
            underwater={underwater}
            animate={animate}
            floating={floating}
            isMoving={isMoving}
            isWaving={isWaving}
            isHit={isHit}
            isDizzy={isDizzy}
            lookDir={lookDir}
          />
        </div>
      </button>
    </div>
  );
}

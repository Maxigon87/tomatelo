import { useEffect, useRef, useState } from 'react';
import { AxoSprite } from './AxoSprite';

export function InteractivePet({
  mood,
  petType,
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
}) {
  const [animClass, setAnimClass] = useState('');
  const [particleKey, setParticleKey] = useState(0);
  const [isHit, setIsHit] = useState(false);
  const [isDizzy, setIsDizzy] = useState(false);
  const [showDust, setShowDust] = useState(false);

  // Estado de movimiento autónomo libre dentro del tanque
  const [pos, setPos] = useState({ x: 0, y: 0 });
  const [isMoving, setIsMoving] = useState(false);
  const [isWaving, setIsWaving] = useState(false);
  const [lookDir, setLookDir] = useState(0);

  const tapTimesRef = useRef([]);
  const timerRef = useRef(null);
  const hitTimerRef = useRef(null);
  const dustTimerRef = useRef(null);

  const aiRef = useRef({
    x: 0,
    y: 0,
    targetX: 0,
    targetY: 0,
    waitUntil: performance.now() + 900,
    moving: false,
  });

  useEffect(() => {
    if (!animate) return;
    let rafId;
    let waveTimeout;
    let last = performance.now();

    const step = (now) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const ai = aiRef.current;

      if (mood === 'sleep') {
        // Al dormir vuelve suave al centro y descansa
        ai.targetX = 0;
        ai.targetY = 0;
        const dx = ai.targetX - ai.x;
        const dy = ai.targetY - ai.y;
        if (Math.abs(dx) > 0.4 || Math.abs(dy) > 0.4) {
          ai.x += dx * Math.min(1, dt * 2.5);
          ai.y += dy * Math.min(1, dt * 2.5);
          setPos({ x: ai.x, y: ai.y });
        }
        if (ai.moving) {
          ai.moving = false;
          setIsMoving(false);
          setLookDir(0);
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
          setPos({ x: ai.x, y: ai.y + floatOffset });
        }
        rafId = requestAnimationFrame(step);
        return;
      }

      const dx = ai.targetX - ai.x;
      const dy = ai.targetY - ai.y;
      const dist = Math.hypot(dx, dy);

      if (dist < 2.2) {
        // Llegó al destino: pausa, mira alrededor o saluda, y elige próximo destino
        ai.moving = false;
        setIsMoving(false);

        const pauseMs = 1100 + Math.random() * 1900;
        ai.waitUntil = now + pauseMs;

        // Mirada curiosa o saludo al usuario
        if (Math.random() < 0.45) {
          setLookDir(0);
          setIsWaving(true);
          clearTimeout(waveTimeout);
          waveTimeout = setTimeout(() => setIsWaving(false), 1150);
        } else {
          setLookDir(Math.random() < 0.35 ? 0 : Math.random() < 0.5 ? -1 : 1);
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
        const speed = underwater ? 31 : floating ? 36 : 44; // px/seg (nado suave en agua)
        const stepDist = Math.min(dist, speed * dt);
        ai.x += (dx / dist) * stepDist;
        ai.y += (dy / dist) * stepDist;

        const dir = Math.abs(dx) > 3 ? (dx > 0 ? 1 : -1) : 0;
        setLookDir(dir);
        const swimWave = underwater ? Math.sin(now * 0.0035) * 2.5 : 0;
        setPos({ x: ai.x, y: ai.y + swimWave });
      }

      rafId = requestAnimationFrame(step);
    };

    rafId = requestAnimationFrame(step);
    return () => {
      cancelAnimationFrame(rafId);
      clearTimeout(waveTimeout);
    };
  }, [animate, mood, isDizzy, floating, underwater, roamRangeX]);

  const handleTap = () => {
    if (isDizzy) return;
    const now = Date.now();
    // Ventana cómoda para encadenar los 5 golpes seguidos
    tapTimesRef.current = [...tapTimesRef.current.filter((t) => now - t < 2200), now];

    if (timerRef.current) clearTimeout(timerRef.current);
    if (hitTimerRef.current) clearTimeout(hitTimerRef.current);
    if (dustTimerRef.current) clearTimeout(dustTimerRef.current);

    if (tapTimesRef.current.length >= 5) {
      tapTimesRef.current = [];
      if (navigator.vibrate) navigator.vibrate([25, 45, 35]);
      setIsHit(false);
      setIsWaving(false);
      setIsDizzy(true);
      setShowDust(false);
      setAnimClass(underwater ? 'pet-anim-dizzy-swim' : 'pet-anim-dizzy');
      setParticleKey((k) => k + 1);

      if (!underwater) {
        // Polvareda exacta cuando golpea el piso (~23% de 3000ms = ~680ms)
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

    // Empujoncito físico lateral al golpearlo
    const push = (hits % 2 === 0 ? 1 : -1) * 6;
    aiRef.current.x = Math.max(-roamRangeX, Math.min(roamRangeX, aiRef.current.x + push));
    setPos({ x: aiRef.current.x, y: aiRef.current.y });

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
      return (
        <div
          aria-hidden="true"
          className="absolute -top-3 left-1/2 -translate-x-1/2 w-12 h-6 pointer-events-none z-30"
          style={{ transform: 'translate(22px, 6px)' }}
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
        return (
          <span
            key={particleKey}
            className="pet-particle-float absolute -top-3 left-1/2 -translate-x-1/2 font-pixel text-[12px] text-primary pointer-events-none"
          >
            ★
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
      className="relative w-28 h-28 flex items-center justify-center will-change-transform"
      style={{
        transform: `translate3d(${pos.x.toFixed(1)}px, ${pos.y.toFixed(1)}px, 0)`,
      }}
    >
      <button
        type="button"
        onClick={handleTap}
        aria-label="Interactuar con tu mascota"
        className="relative w-full h-full flex items-center justify-center cursor-pointer focus:outline-none select-none"
      >
        {renderParticle()}

        {/* Polvareda pixelada al estrellarse contra el suelo en el KO */}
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

        <div className={`w-full h-full pixel-art ${animClass}`}>
          <AxoSprite
            mood={mood}
            petType={petType}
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

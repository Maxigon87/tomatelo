import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { AxoSprite } from './AxoSprite';

export function FirstTimeIntroOverlay({ store, petAnchorRef, onIntroVisibilityChange }) {
  const { state, updateField } = store;
  const needsIntro = Boolean(state.hasCompletedOnboarding && !state.introPlayed);
  const needsGuidePrompt = Boolean(
    state.hasCompletedOnboarding && state.introPlayed && !state.guideChoiceMade
  );

  // Fases: 'init' -> 'walk' -> 'search' -> 'angry' -> 'reveal' -> 'done'
  const [phase, setPhase] = useState(() => (needsIntro ? 'init' : 'done'));
  const [lookDir, setLookDir] = useState(1);
  const [anchor, setAnchor] = useState(null);
  const [showGuidePrompt, setShowGuidePrompt] = useState(false);

  // Medir la posición exacta donde vive el pet real dentro del tanque para que el empalme sea invisible
  useEffect(() => {
    if (!needsIntro) return undefined;

    const measure = () => {
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      const el = petAnchorRef?.current;
      if (el) {
        const r = el.getBoundingClientRect();
        if (r.width > 0 && r.height > 0) {
          setAnchor({
            cx: r.left + r.width / 2,
            cy: r.top + r.height / 2,
            vw,
            vh,
          });
          return;
        }
      }
      setAnchor({ cx: vw / 2, cy: Math.min(vh * 0.36, 250), vw, vh });
    };

    measure();
    const raf = requestAnimationFrame(measure);
    window.addEventListener('resize', measure, { passive: true });
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', measure);
    };
  }, [needsIntro, petAnchorRef]);

  // Coreografía completa de la presentación en blanco
  useEffect(() => {
    if (!needsIntro) {
      setPhase('done');
      onIntroVisibilityChange?.({ hideRealPet: false, revealingHub: false });
      return undefined;
    }

    onIntroVisibilityChange?.({ hideRealPet: true, revealingHub: false });
    setPhase('init');
    setLookDir(1);

    // Arrancar caminata sonriente desde la izquierda
    const tWalk = setTimeout(() => {
      setPhase('walk');
    }, 70);

    // Llega al centro y busca agua a ambos lados (?)
    const tSearchL = setTimeout(() => {
      setPhase('search');
      setLookDir(-1);
    }, 1950);

    const tSearchR = setTimeout(() => {
      setLookDir(1);
    }, 2420);

    // No encuentra agua y se enoja (!)
    const tAngry = setTimeout(() => {
      setPhase('angry');
      setLookDir(0);
    }, 2920);

    // Aparece suavemente todo el Hub alrededor del pet
    const tReveal = setTimeout(() => {
      setPhase('reveal');
      onIntroVisibilityChange?.({ hideRealPet: false, revealingHub: true });
    }, 4100);

    // Termina la cortina blanca y queda guardado en la cuenta
    const tDone = setTimeout(() => {
      setPhase('done');
      onIntroVisibilityChange?.({ hideRealPet: false, revealingHub: false });
      updateField({ introPlayed: true });
    }, 5250);

    return () => {
      clearTimeout(tWalk);
      clearTimeout(tSearchL);
      clearTimeout(tSearchR);
      clearTimeout(tAngry);
      clearTimeout(tReveal);
      clearTimeout(tDone);
    };
  }, [needsIntro]);

  // Menú flotante 2 segundos después de que aparece el Hub completo
  useEffect(() => {
    if (!needsGuidePrompt) {
      setShowGuidePrompt(false);
      return undefined;
    }
    const timer = setTimeout(() => {
      setShowGuidePrompt(true);
    }, 2000);
    return () => clearTimeout(timer);
  }, [needsGuidePrompt]);

  if (typeof document === 'undefined') return null;

  const handleAcceptGuides = () => {
    setShowGuidePrompt(false);
    updateField({
      guideChoiceMade: true,
      guidesAccepted: true,
      guideInicioDone: false,
      guideHistorialDone: false,
      guideAjustesDone: false,
    });
  };

  const handleDeclineGuides = () => {
    setShowGuidePrompt(false);
    updateField({
      guideChoiceMade: true,
      guidesAccepted: false,
      guideInicioDone: true,
      guideHistorialDone: true,
      guideAjustesDone: true,
    });
  };

  // 1) Escena inicial sobre fondo 100% blanco
  if (needsIntro && phase !== 'done' && anchor) {
    const startOffset = -(anchor.cx + 96);
    const isAtStart = phase === 'init';
    const isWalking = phase === 'walk';
    const isSearching = phase === 'search';
    const isAngry = phase === 'angry';
    const isRevealing = phase === 'reveal';

    const spriteMood = isWalking || isAtStart ? 'radiant' : isSearching ? 'steady' : 'thirsty';

    return createPortal(
      <div
        aria-label="Presentación inicial"
        style={{
          position: 'fixed',
          inset: 0,
          width: '100vw',
          height: '100dvh',
          zIndex: 9996,
          backgroundColor: '#FFFFFF',
          opacity: isRevealing ? 0 : 1,
          transition: 'opacity 1150ms cubic-bezier(0.22, 1, 0.36, 1)',
          pointerEvents: isRevealing ? 'none' : 'auto',
        }}
      >
        {/* Contenedor posicionado exactamente sobre el slot real del pet */}
        <div
          style={{
            position: 'fixed',
            left: `${Math.round(anchor.cx - 56)}px`,
            top: `${Math.round(anchor.cy - 56)}px`,
            width: '112px',
            height: '112px',
            transform: isAtStart ? `translate3d(${Math.round(startOffset)}px, 0, 0)` : 'translate3d(0, 0, 0)',
            transition: isAtStart
              ? 'none'
              : 'transform 1850ms cubic-bezier(0.22, 1, 0.36, 1)',
          }}
          className="flex flex-col items-center justify-center"
        >
          {/* Globo reactivo sobre el pet durante búsqueda y enojo */}
          {isSearching && (
            <div className="absolute -top-8 left-1/2 -translate-x-1/2 px-2.5 py-1 bg-white border-2 border-[#0F172A] shadow-[0_3px_0_rgba(15,23,42,0.18)] whitespace-nowrap">
              <span className="font-pixel text-[11px] text-[#0284C7]">¿AGUA?</span>
            </div>
          )}

          {isAngry && (
            <div className="absolute -top-8 left-1/2 -translate-x-1/2 px-2.5 py-1 bg-[#FFF1F2] border-2 border-[#E11D48] shadow-[0_3px_0_rgba(225,29,72,0.2)] whitespace-nowrap">
              <span className="font-pixel text-[10px] text-[#E11D48]">¡TENGO SED!</span>
            </div>
          )}

          <div className={`w-28 h-28 pixel-art ${isAngry ? 'pet-anim-hit' : ''}`}>
            <AxoSprite
              mood={spriteMood}
              petType={state.petType}
              primaryHex={state.petPrimaryColor}
              secondaryHex={state.petSecondaryColor}
              humanOutfit={state.humanOutfit}
              humanSkinHex={state.humanSkinColor}
              humanGender={state.humanGender}
              humanHairHex={state.humanHairColor}
              underwater={false}
              animate={true}
              floating={false}
              isMoving={isWalking}
              isWaving={false}
              isHit={false}
              isDizzy={false}
              lookDir={lookDir}
            />
          </div>

          {/* Sombra sutil sobre el piso blanco antes de revelar el tanque */}
          <div
            aria-hidden="true"
            style={{
              opacity: isRevealing ? 0 : 1,
              transition: 'opacity 450ms ease-out',
            }}
            className="w-14 h-1.5 bg-slate-900/10 -mt-1"
          />
        </div>
      </div>,
      document.body
    );
  }

  // 2) Menú flotante 2 segundos después de aparecer el Hub preguntando si quiere ver las guías
  if (needsGuidePrompt && showGuidePrompt) {
    return createPortal(
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Guía rápida de bienvenida"
        style={{
          position: 'fixed',
          inset: 0,
          width: '100vw',
          height: '100dvh',
          zIndex: 9998,
        }}
        className="flex items-center justify-center bg-black/50 backdrop-blur-[1px] px-5"
      >
        <div
          style={{
            boxShadow:
              '0 16px 36px rgba(0, 0, 0, 0.45), 0 0 24px rgba(34, 211, 238, 0.25)',
          }}
          className="mc-panel !border-primary w-full max-w-[320px] p-5 flex flex-col items-center text-center gap-4 pixel-drop-in"
        >
          <div className="w-14 h-14">
            <AxoSprite
              mood="steady"
              petType={state.petType}
              primaryHex={state.petPrimaryColor}
              secondaryHex={state.petSecondaryColor}
              humanOutfit={state.humanOutfit}
              humanSkinHex={state.humanSkinColor}
              humanGender={state.humanGender}
              humanHairHex={state.humanHairColor}
              animate={true}
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <h2 className="font-pixel text-[13px] text-primary uppercase">
              ¿Querés ver las guías?
            </h2>
            <p className="font-pixel text-[9.5px] leading-relaxed text-on-surface-variant">
              Te explicamos en segundos cómo cuidar a tu mascota, sumar agua, mantener tu racha y activar avisos.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-2.5 w-full pt-1">
            <button
              type="button"
              onClick={handleDeclineGuides}
              className="mc-btn py-2.5 px-2 font-pixel text-[10px] text-on-surface-variant"
            >
              AHORA NO
            </button>
            <button
              type="button"
              onClick={handleAcceptGuides}
              className="mc-btn mc-btn-primary py-2.5 px-2 font-pixel text-[10px]"
            >
              VER GUÍAS
            </button>
          </div>
        </div>
      </div>,
      document.body
    );
  }

  return null;
}


import { useRef, useState } from 'react';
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
  animate,
}) {
  const [animClass, setAnimClass] = useState('');
  const [particleKey, setParticleKey] = useState(0);
  const [isDizzy, setIsDizzy] = useState(false);
  const tapTimesRef = useRef([]);
  const timerRef = useRef(null);

  const handleTap = () => {
    if (isDizzy) return;
    const now = Date.now();
    tapTimesRef.current = [...tapTimesRef.current.filter((t) => now - t < 1500), now];

    if (timerRef.current) clearTimeout(timerRef.current);

    if (tapTimesRef.current.length >= 3) {
      tapTimesRef.current = [];
      setIsDizzy(true);
      setAnimClass('pet-anim-dizzy');
      setParticleKey((k) => k + 1);
      timerRef.current = setTimeout(() => {
        setIsDizzy(false);
        setAnimClass('');
      }, 1150);
      return;
    }

    setAnimClass('');
    requestAnimationFrame(() => {
      setAnimClass(`pet-anim-${petType || 'droplet'}`);
      setParticleKey((k) => k + 1);
    });

    timerRef.current = setTimeout(() => {
      setAnimClass('');
    }, 850);
  };

  const renderParticle = () => {
    if (particleKey === 0) return null;
    if (isDizzy) {
      return (
        <span
          key={particleKey}
          className="pet-particle-float absolute -top-3 left-1/2 -translate-x-1/2 font-pixel text-[12px] text-tertiary pointer-events-none"
        >
          @.@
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
    <button
      type="button"
      onClick={handleTap}
      aria-label="Interactuar con tu mascota"
      className="relative w-full h-full flex items-center justify-center cursor-pointer focus:outline-none select-none"
    >
      {renderParticle()}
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
        />
      </div>
    </button>
  );
}


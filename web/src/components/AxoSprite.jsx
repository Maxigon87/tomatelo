import { useEffect, useState } from 'react';

export const PET_CATALOG = [
  { id: 'droplet', label: 'Gotita', defaultHex: '#22D3EE', name: 'Axo' },
  { id: 'cat', label: 'Gato', defaultHex: '#FFB957', name: 'Michi' },
  { id: 'dog', label: 'Perro', defaultHex: '#D97706', name: 'Toby' },
  { id: 'human', label: 'Humano', defaultHex: '#22D3EE', name: 'Sofía' },
  { id: 'crocodile', label: 'Cocodrilo', defaultHex: '#4ADE80', name: 'Coco' },
  { id: 'blackhole', label: 'Agujero Negro', defaultHex: '#A855F7', name: 'Vórtice' },
  { id: 'star', label: 'Estrella', defaultHex: '#FBBF24', name: 'Nova' },
  { id: 'moon', label: 'Luna', defaultHex: '#CEBDFF', name: 'Luna' },
];

export const PET_COLOR_PALETTE = [
  '#22D3EE',
  '#CEBDFF',
  '#4ADE80',
  '#FFB957',
  '#FB7185',
  '#F8FAFC',
  '#38BDF8',
  '#A855F7',
];

export const HUMAN_SKIN_PALETTE = [
  '#FFDDB5',
  '#F5C29B',
  '#D2996C',
  '#8D5524',
  '#523218',
];

function adjustHex(hex, amount) {
  const clean = (hex || '#22D3EE').replace('#', '');
  const num = parseInt(clean.length === 6 ? clean : '22D3EE', 16);
  const clamp = (v) => Math.max(0, Math.min(255, Math.round(v)));
  const r = clamp(((num >> 16) & 255) + amount);
  const g = clamp(((num >> 8) & 255) + amount);
  const b = clamp((num & 255) + amount);
  return `#${((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1)}`;
}

export function AxoSprite({
  mood = 'steady',
  petType = 'droplet',
  primaryHex = '#22D3EE',
  secondaryHex = '#CEBDFF',
  humanOutfit = 'hoodie',
  humanSkinHex = '#FFDDB5',
  humanGender = 'male',
  humanHairHex = '#3B2F2F',
  underwater = false,
  animate = true,
}) {
  const [isBlinking, setIsBlinking] = useState(false);
  const [animFrame, setAnimFrame] = useState(0);

  useEffect(() => {
    if (!animate || mood === 'sleep') {
      setIsBlinking(false);
      return;
    }
    let blinkTimeout;
    const interval = setInterval(() => {
      setIsBlinking(true);
      blinkTimeout = setTimeout(() => setIsBlinking(false), 140);
    }, 3200);
    return () => {
      clearInterval(interval);
      clearTimeout(blinkTimeout);
    };
  }, [animate, mood]);

  useEffect(() => {
    if (!animate || mood === 'sleep') {
      setAnimFrame(0);
      return;
    }
    const interval = setInterval(() => {
      setAnimFrame((f) => (f + 1) % 4);
    }, 450);
    return () => clearInterval(interval);
  }, [animate, mood]);

  const base = mood === 'thirsty' ? adjustHex(primaryHex, -45) : primaryHex;
  const light = adjustHex(base, 54);
  const dark = adjustHex(base, -56);
  const outline = adjustHex(base, -95);
  const accent = secondaryHex || '#CEBDFF';
  const accentDark = adjustHex(accent, -50);
  const skin = humanSkinHex || '#FFDDB5';
  const eye = '#0A0E13';
  const white = '#F8FAFC';

  const rects = [];
  let keyCounter = 0;
  const px = (x, y, w, h, fill) => {
    rects.push(
      <rect
        key={keyCounter++}
        x={x}
        y={y}
        width={w}
        height={h}
        fill={fill}
      />
    );
  };

  const drawSparkles = () => {
    if (mood === 'radiant') {
      px(2, 4, 1, 3, '#CEBDFF');
      px(1, 5, 3, 1, '#CEBDFF');
      px(28, 3, 1, 3, '#8AEBFF');
      px(27, 4, 3, 1, '#8AEBFF');
      px(28, 10, 2, 2, '#FFB957');
    } else if (mood === 'thirsty') {
      px(27, 6, 2, 3, '#FFB957');
      px(27, 9, 2, 1, '#B45309');
    }
  };

  const drawCuteEyesAndMouth = (lx, rx, ey, my, faceCol = eye) => {
    if (mood === 'sleep' || isBlinking) {
      // Ojos cerrados durmiendo o pestañeando
      px(lx, ey + 1, 3, 1, faceCol);
      px(rx - 1, ey + 1, 3, 1, faceCol);
      if (mood === 'sleep') {
        px(Math.floor((lx + rx) / 2) + 1, my, 2, 1, faceCol);
      } else {
        px(Math.floor((lx + rx) / 2), my, 4, 1, faceCol);
      }
    } else if (mood === 'thirsty') {
      px(lx, ey + 1, 3, 1, faceCol);
      px(rx - 1, ey + 1, 3, 1, faceCol);
      px(Math.floor((lx + rx) / 2), my + 1, 4, 1, faceCol);
    } else if (mood === 'radiant') {
      px(lx, ey + 1, 1, 1, faceCol);
      px(lx + 1, ey, 2, 1, faceCol);
      px(lx + 3, ey + 1, 1, 1, faceCol);
      px(rx - 1, ey + 1, 1, 1, faceCol);
      px(rx, ey, 2, 1, faceCol);
      px(rx + 2, ey + 1, 1, 1, faceCol);
      px(lx + 2, my, Math.max(4, rx - lx - 1), 1, faceCol);
      px(lx + 3, my + 1, Math.max(2, rx - lx - 3), 1, faceCol);
    } else {
      px(lx, ey, 2, 3, faceCol);
      px(lx, ey, 1, 1, white);
      px(rx, ey, 2, 3, faceCol);
      px(rx, ey, 1, 1, white);
      px(Math.floor((lx + rx) / 2), my, 4, 1, faceCol);
    }
  };

  switch (petType) {
    case 'cat':
      px(5, 4, 3, 4, outline);
      px(24, 4, 3, 4, outline);
      px(6, 5, 2, 3, dark);
      px(24, 5, 2, 3, dark);
      px(7, 6, 2, 2, accent);
      px(23, 6, 2, 2, accent);
      px(6, 7, 20, 17, outline);
      px(7, 8, 18, 15, base);
      px(8, 8, 16, 3, light);
      px(7, 20, 18, 3, dark);
      px(8, 23, 16, 2, accent);
      px(14, 24, 4, 2, '#FFB957');
      px(8, 25, 5, 3, dark);
      px(19, 25, 5, 3, dark);
      px(25, 20, 3, 5, outline);
      px(26, 21, 2, 3, base);
      px(2, 15, 4, 1, light);
      px(2, 17, 4, 1, light);
      px(26, 15, 4, 1, light);
      px(26, 17, 4, 1, light);
      px(15, 16, 2, 2, '#FB7185');
      drawCuteEyesAndMouth(10, 20, 12, 19);
      drawSparkles();
      break;

    case 'dog':
      px(4, 8, 4, 11, outline);
      px(5, 9, 2, 9, dark);
      px(24, 8, 4, 11, outline);
      px(25, 9, 2, 9, dark);
      px(7, 5, 18, 19, outline);
      px(8, 6, 16, 17, base);
      px(10, 6, 12, 3, light);
      px(11, 15, 10, 6, light);
      px(14, 15, 4, 2, eye);
      if (mood !== 'thirsty') {
        px(14, 21, 4, 3, '#FB7185');
      }
      px(8, 24, 16, 2, accent);
      px(8, 26, 5, 3, dark);
      px(19, 26, 5, 3, dark);
      drawCuteEyesAndMouth(10, 20, 11, 19);
      drawSparkles();
      break;

    case 'human': {
      const activeHair = humanGender === 'female' ? (humanHairHex || '#3B2F2F') : dark;
      px(9, 2, 14, 14, outline);
      px(10, 3, 12, 4, activeHair);
      if (humanGender === 'female') {
        px(7, 6, 3, 11, activeHair);
        px(22, 6, 3, 11, activeHair);
      }
      px(10, 7, 12, 9, skin);
      px(12, 10, 2, 2, eye);
      px(12, 10, 1, 1, white);
      px(18, 10, 2, 2, eye);
      px(18, 10, 1, 1, white);
      if (mood === 'radiant') {
        px(13, 14, 6, 1, eye);
      } else {
        px(14, 14, 4, 1, mood === 'thirsty' ? eye : '#B45309');
      }
      px(7, 16, 18, 9, outline);
      if (humanOutfit === 'armor') {
        px(8, 17, 16, 7, base);
        px(7, 17, 3, 3, light);
        px(22, 17, 3, 3, light);
        px(12, 19, 8, 3, accent);
      } else if (humanOutfit === 'hoodie') {
        px(8, 17, 16, 7, base);
        px(6, 17, 2, 6, dark);
        px(24, 17, 2, 6, dark);
        px(13, 17, 1, 4, white);
        px(18, 17, 1, 4, white);
      } else {
        px(8, 17, 16, 7, base);
        px(6, 17, 2, 6, skin);
        px(24, 17, 2, 6, skin);
      }
      px(10, 25, 12, 4, accent);
      px(10, 29, 4, 2, eye);
      px(18, 29, 4, 2, eye);
      drawSparkles();
      break;
    }

    case 'crocodile':
      px(9, 4, 3, 2, outline);
      px(15, 4, 3, 2, outline);
      px(10, 5, 2, 1, dark);
      px(16, 5, 2, 1, dark);
      px(7, 6, 15, 8, outline);
      px(5, 13, 23, 9, outline);
      px(8, 7, 13, 7, base);
      px(6, 14, 21, 7, base);
      px(8, 21, 18, 5, light);
      px(9, 20, 2, 2, white);
      px(15, 20, 2, 2, white);
      px(21, 20, 2, 2, white);
      px(9, 7, 4, 4, white);
      px(17, 7, 4, 4, white);
      px(11, 8, 2, 2, eye);
      px(19, 8, 2, 2, eye);
      px(8, 26, 4, 3, dark);
      px(19, 26, 4, 3, dark);
      drawSparkles();
      break;

    case 'blackhole':
      px(2, 15, 28, 3, base);
      px(4, 13, 24, 2, light);
      px(5, 18, 22, 2, accent);
      px(9, 5, 14, 22, outline);
      px(8, 7, 16, 18, '#05070A');
      px(9, 6, 14, 20, '#05070A');
      px(8, 9, 1, 14, base);
      px(23, 9, 1, 14, base);
      px(10, 6, 12, 1, light);
      px(10, 25, 12, 1, accent);
      px(3, 9, 2, 2, light);
      px(27, 21, 2, 2, accent);
      drawCuteEyesAndMouth(11, 19, 13, 19, light);
      drawSparkles();
      break;

    case 'star':
      px(14, 2, 4, 4, outline);
      px(15, 3, 2, 3, light);
      px(12, 6, 8, 4, base);
      px(4, 10, 24, 6, base);
      px(6, 10, 6, 2, light);
      px(8, 16, 16, 6, base);
      px(6, 22, 6, 4, dark);
      px(20, 22, 6, 4, dark);
      px(4, 26, 4, 2, outline);
      px(24, 26, 4, 2, outline);
      px(8, 16, 2, 2, accent);
      px(22, 16, 2, 2, accent);
      drawCuteEyesAndMouth(11, 19, 12, 18);
      drawSparkles();
      break;

    case 'moon':
      px(9, 3, 14, 2, outline);
      px(6, 5, 20, 4, outline);
      px(4, 9, 24, 14, outline);
      px(6, 23, 20, 4, outline);
      px(9, 27, 14, 2, outline);
      px(10, 4, 12, 24, base);
      px(7, 6, 18, 20, base);
      px(5, 10, 22, 12, base);
      px(8, 7, 5, 3, light);
      px(19, 20, 4, 4, dark);
      px(7, 18, 3, 3, accentDark);
      px(21, 9, 2, 2, accent);
      drawCuteEyesAndMouth(10, 19, 12, 18);
      drawSparkles();
      break;

    case 'droplet':
    default:
      px(14, 2, 4, 2, outline);
      px(12, 4, 8, 3, outline);
      px(10, 7, 12, 4, outline);
      px(8, 11, 16, 4, outline);
      px(6, 15, 20, 9, outline);
      px(8, 24, 16, 4, outline);
      px(11, 28, 10, 2, outline);
      px(13, 4, 6, 3, base);
      px(11, 7, 10, 4, base);
      px(9, 11, 14, 4, base);
      px(7, 15, 18, 9, base);
      px(9, 24, 14, 3, base);
      px(11, 27, 10, 1, dark);
      px(4, 16, 2, 4, accent);
      px(26, 16, 2, 4, accent);
      px(10, 10, 2, 4, light);
      px(12, 8, 2, 2, light);
      px(10, 10, 1, 2, white);
      drawCuteEyesAndMouth(10, 20, 16, 21);
      drawSparkles();
      break;
  }

  // Mochila / tubo de oxígeno y máscara de buzo cuando está bajo el agua (excepto Gotita y Cocodrilo)
  if (underwater && petType !== 'droplet' && petType !== 'crocodile') {
    // Mochila / tanque de oxígeno por detrás (lado izquierdo)
    px(2, 13, 4, 10, '#334155');
    px(3, 14, 2, 8, '#94A3B8');
    px(3, 12, 2, 1, '#FFB957');
    // Snorkel lateral derecho
    px(24, 7, 2, 11, '#FFB957');
    px(23, 17, 2, 2, '#0A0E13');
    // Marco de máscara de buzo + visor cian translúcido
    px(8, 10, 16, 6, '#0F172A');
    px(9, 11, 14, 4, 'rgba(138, 235, 255, 0.45)');
    px(10, 11, 3, 1, 'rgba(255, 255, 255, 0.85)');
  }

  return (
    <svg
      viewBox="0 0 32 32"
      className={`w-full h-full pixel-art ${animate ? 'axo-bob' : ''}`}
      shapeRendering="crispEdges"
      role="img"
      aria-label="Mascota pixel art"
    >
      {rects}
    </svg>
  );
}

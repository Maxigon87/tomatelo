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
  animate = true,
}) {
  const base = mood === 'thirsty' ? adjustHex(primaryHex, -45) : primaryHex;
  const light = adjustHex(base, 52);
  const dark = adjustHex(base, -55);
  const accent = secondaryHex || '#CEBDFF';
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
      px(1, 2, 1, 1, '#CEBDFF');
      px(14, 2, 1, 1, '#8AEBFF');
      px(14, 5, 1, 1, '#FFB957');
    } else if (mood === 'thirsty') {
      px(14, 3, 1, 2, '#FFB957');
    }
  };

  const drawFace = (lx, rx, ey, my, faceCol = eye) => {
    if (mood === 'thirsty') {
      px(lx, ey, 2, 1, faceCol);
      px(rx - 1, ey, 2, 1, faceCol);
      px(Math.floor((lx + rx) / 2), my + 1, 2, 1, faceCol);
    } else if (mood === 'radiant') {
      px(lx, ey, 1, 1, faceCol);
      px(lx + 1, ey - 1, 1, 1, faceCol);
      px(rx - 1, ey - 1, 1, 1, faceCol);
      px(rx, ey, 1, 1, faceCol);
      px(lx + 1, my, Math.max(2, rx - lx - 1), 1, faceCol);
    } else {
      px(lx, ey, 1, 2, faceCol);
      px(rx, ey, 1, 2, faceCol);
      px(Math.floor((lx + rx) / 2), my, 2, 1, faceCol);
    }
  };

  switch (petType) {
    case 'cat':
      px(3, 2, 2, 2, dark);
      px(4, 3, 1, 1, accent);
      px(11, 2, 2, 2, dark);
      px(11, 3, 1, 1, accent);
      px(3, 4, 10, 8, base);
      px(4, 3, 8, 1, base);
      px(4, 12, 8, 2, dark);
      px(4, 12, 8, 1, accent);
      px(7, 13, 2, 1, '#FFB957');
      px(1, 8, 2, 1, light);
      px(13, 8, 2, 1, light);
      px(7, 8, 2, 1, '#FB7185');
      drawFace(5, 10, 6, 10);
      drawSparkles();
      break;

    case 'dog':
      px(2, 4, 2, 5, dark);
      px(12, 4, 2, 5, dark);
      px(4, 3, 8, 9, base);
      px(5, 2, 6, 1, light);
      px(6, 8, 4, 3, light);
      px(7, 8, 2, 1, eye);
      if (mood !== 'thirsty') {
        px(7, 11, 2, 2, '#FB7185');
      }
      px(4, 12, 8, 1, accent);
      px(4, 13, 3, 2, dark);
      px(9, 13, 3, 2, dark);
      drawFace(5, 10, 6, 10);
      drawSparkles();
      break;

    case 'human':
      px(5, 1, 6, 2, dark);
      px(4, 2, 8, 2, dark);
      px(5, 4, 6, 4, skin);
      px(6, 5, 1, 1, eye);
      px(9, 5, 1, 1, eye);
      if (mood === 'radiant') {
        px(6, 7, 4, 1, eye);
      } else {
        px(7, 7, 2, 1, mood === 'thirsty' ? eye : '#B45309');
      }
      if (humanOutfit === 'armor') {
        px(3, 8, 10, 4, base);
        px(3, 8, 2, 2, light);
        px(11, 8, 2, 2, light);
        px(6, 9, 4, 2, accent);
      } else if (humanOutfit === 'hoodie') {
        px(4, 8, 8, 4, base);
        px(3, 8, 1, 3, dark);
        px(12, 8, 1, 3, dark);
        px(6, 8, 1, 2, white);
        px(9, 8, 1, 2, white);
      } else {
        px(4, 8, 8, 4, base);
        px(3, 8, 1, 3, skin);
        px(12, 8, 1, 3, skin);
      }
      px(5, 12, 6, 2, accent);
      px(5, 14, 2, 1, eye);
      px(9, 14, 2, 1, eye);
      drawSparkles();
      break;

    case 'crocodile':
      px(5, 2, 2, 1, dark);
      px(8, 2, 2, 1, dark);
      px(4, 3, 7, 4, base);
      px(3, 7, 11, 4, base);
      px(4, 11, 9, 3, light);
      px(5, 10, 1, 1, white);
      px(8, 10, 1, 1, white);
      px(11, 10, 1, 1, white);
      px(5, 4, 2, 2, white);
      px(9, 4, 2, 2, white);
      px(6, 5, 1, 1, eye);
      px(10, 5, 1, 1, eye);
      px(12, 7, 1, 1, dark);
      if (mood === 'radiant') px(6, 12, 5, 1, dark);
      drawSparkles();
      break;

    case 'blackhole':
      px(1, 8, 14, 2, base);
      px(2, 7, 12, 1, light);
      px(3, 10, 10, 1, accent);
      px(5, 3, 6, 1, dark);
      px(5, 12, 6, 1, dark);
      px(4, 4, 8, 8, '#05070A');
      px(5, 3, 6, 10, '#05070A');
      px(4, 5, 1, 6, base);
      px(11, 5, 1, 6, base);
      px(5, 4, 6, 1, light);
      px(5, 11, 6, 1, accent);
      drawFace(6, 9, 7, 9, light);
      drawSparkles();
      break;

    case 'star':
      px(7, 1, 2, 2, light);
      px(6, 3, 4, 2, base);
      px(2, 5, 12, 3, base);
      px(3, 5, 3, 1, light);
      px(4, 8, 8, 3, base);
      px(3, 11, 3, 2, dark);
      px(10, 11, 3, 2, dark);
      px(2, 13, 2, 1, dark);
      px(12, 13, 2, 1, dark);
      px(4, 8, 1, 1, accent);
      px(11, 8, 1, 1, accent);
      drawFace(6, 9, 6, 9);
      drawSparkles();
      break;

    case 'moon':
      px(5, 2, 6, 1, light);
      px(3, 3, 9, 2, base);
      px(2, 5, 10, 6, base);
      px(3, 11, 9, 2, base);
      px(5, 13, 6, 1, dark);
      px(4, 4, 2, 2, light);
      px(9, 10, 2, 2, dark);
      px(3, 9, 1, 1, accent);
      px(10, 8, 1, 1, accent);
      drawFace(5, 9, 6, 9);
      drawSparkles();
      break;

    case 'droplet':
    default:
      px(7, 1, 2, 1, dark);
      px(6, 2, 4, 1, base);
      px(5, 3, 6, 2, base);
      px(4, 5, 8, 2, base);
      px(3, 7, 10, 5, base);
      px(4, 12, 8, 2, base);
      px(5, 14, 6, 1, dark);
      px(2, 8, 1, 2, accent);
      px(13, 8, 1, 2, accent);
      px(5, 5, 1, 2, light);
      px(6, 4, 1, 1, light);
      drawFace(5, 10, 8, 10);
      drawSparkles();
      break;
  }

  return (
    <svg
      viewBox="0 0 16 16"
      className={`w-full h-full pixel-art ${animate ? 'axo-bob' : ''}`}
      shapeRendering="crispEdges"
      role="img"
      aria-label="Mascota pixel art"
    >
      {rects}
    </svg>
  );
}

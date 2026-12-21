import { memo, useEffect, useState } from 'react';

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

export const AxoSprite = memo(function AxoSprite({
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
  floating = false,
  isMoving = false,
  isWaving = false,
  isHit = false,
  isDizzy = false,
  lookDir = 0, // -1 izquierda, 0 centro, 1 derecha
}) {
  const [isBlinking, setIsBlinking] = useState(false);
  const [plasmaTick, setPlasmaTick] = useState(0);

  // Pestañeo natural cada 3 segundos exactos (con doble pestañeo ocasional)
  useEffect(() => {
    if (!animate || mood === 'sleep' || isDizzy) {
      setIsBlinking(false);
      return;
    }
    const timeouts = [];
    const triggerBlink = () => {
      setIsBlinking(true);
      timeouts.push(
        setTimeout(() => {
          setIsBlinking(false);
          if (Math.random() < 0.28) {
            timeouts.push(
              setTimeout(() => {
                setIsBlinking(true);
                timeouts.push(setTimeout(() => setIsBlinking(false), 120));
              }, 150)
            );
          }
        }, 145)
      );
    };
    const interval = setInterval(triggerBlink, 3000);
    return () => {
      clearInterval(interval);
      timeouts.forEach(clearTimeout);
    };
  }, [animate, mood, isDizzy]);

  // Pulso fluido solo cuando el pet/estado realmente anima píxeles internos
  const needsPlasmaTick =
    petType === 'blackhole' ||
    petType === 'cat' ||
    petType === 'dog' ||
    mood === 'radiant' ||
    mood === 'thirsty' ||
    (underwater && petType !== 'droplet' && petType !== 'crocodile');

  useEffect(() => {
    if (!animate || mood === 'sleep' || !needsPlasmaTick) return;
    const id = setInterval(() => {
      if (typeof document !== 'undefined' && document.hidden) return;
      setPlasmaTick((t) => (t + 1) % 8);
    }, 220);
    return () => clearInterval(id);
  }, [animate, mood, needsPlasmaTick]);

  const base = mood === 'thirsty' ? adjustHex(primaryHex, -42) : primaryHex;
  const lighter = adjustHex(base, 82);
  const light = adjustHex(base, 46);
  const midDark = adjustHex(base, -28);
  const dark = adjustHex(base, -58);
  const outline = adjustHex(base, -105);

  const accent = secondaryHex || '#CEBDFF';
  const accentLight = adjustHex(accent, 42);
  const accentDark = adjustHex(accent, -48);

  const skin = humanSkinHex || '#FFDDB5';
  const skinShadow = adjustHex(skin, -28);
  const skinLight = adjustHex(skin, 22);

  const eye = '#0A0E13';
  const white = '#F8FAFC';
  const blush = '#FB7185';

  // Capas articuladas por hueso
  const layers = {
    orbitBack: [],
    tail: [],
    backExtra: [],
    legL: [],
    legR: [],
    body: [],
    earL: [],
    earR: [],
    head: [],
    armL: [],
    armR: [],
    frontDisk: [],
    orbitFront: [],
    gear: [],
  };

  let keyCounter = 0;
  const addRect = (layerName, x, y, w, h, fill) => {
    layers[layerName].push(
      <rect key={keyCounter++} x={x} y={y} width={w} height={h} fill={fill} />
    );
  };

  const pBody = (x, y, w, h, fill) => addRect('body', x, y, w, h, fill);
  const pHead = (x, y, w, h, fill) => addRect('head', x, y, w, h, fill);
  const pTail = (x, y, w, h, fill) => addRect('tail', x, y, w, h, fill);
  const pArmL = (x, y, w, h, fill) => addRect('armL', x, y, w, h, fill);
  const pArmR = (x, y, w, h, fill) => addRect('armR', x, y, w, h, fill);
  const pLegL = (x, y, w, h, fill) => addRect('legL', x, y, w, h, fill);
  const pLegR = (x, y, w, h, fill) => addRect('legR', x, y, w, h, fill);
  const pEarL = (x, y, w, h, fill) => addRect('earL', x, y, w, h, fill);
  const pEarR = (x, y, w, h, fill) => addRect('earR', x, y, w, h, fill);

  const isSleeping = mood === 'sleep';
  const activeAnim = animate && !isSleeping && !isDizzy;

  // Pivotes por defecto (se ajustan por especie)
  let pivots = {
    body: '32px 50px',
    head: '32px 32px',
    tail: '46px 44px',
    armL: '14px 36px',
    armR: '50px 36px',
    legL: '21px 49px',
    legR: '43px 49px',
    earL: '16px 15px',
    earR: '48px 15px',
    disk: '32px 32px',
  };

  const drawSparkles64 = () => {
    const tw = plasmaTick % 2;
    if (mood === 'radiant' && !isDizzy) {
      addRect('orbitFront', 5, 8 + tw, 1, 5, '#CEBDFF');
      addRect('orbitFront', 3, 10 + tw, 5, 1, '#CEBDFF');
      addRect('orbitFront', 5, 10 + tw, 1, 1, white);
      addRect('orbitFront', 56, 6 - tw, 1, 5, '#8AEBFF');
      addRect('orbitFront', 54, 8 - tw, 5, 1, '#8AEBFF');
      addRect('orbitFront', 56, 8 - tw, 1, 1, white);
      addRect('orbitFront', 55, 20 + tw, 2, 2, '#FFB957');
    } else if (mood === 'thirsty' && !isDizzy && !isSleeping) {
      addRect('orbitFront', 54, 11 + tw, 3, 6, '#FFB957');
      addRect('orbitFront', 54, 19 + tw, 3, 2, '#B45309');
    }
  };

  // Rostro expresivo 64x64 con seguimiento de mirada, golpe (> <) y mareo/KO (X X)
  const drawFace64 = (lx, rx, ey, my, faceCol = eye, showBlush = true, targetLayer = 'head') => {
    const f = (x, y, w, h, fill) => addRect(targetLayer, x, y, w, h, fill);
    const midX = Math.floor((lx + rx + 5) / 2);
    const gx = Math.round(lookDir); // -1, 0, 1

    if (showBlush && mood !== 'thirsty' && !isDizzy) {
      f(lx - 3, ey + 6, 3, 2, blush);
      f(rx + 5, ey + 6, 3, 2, blush);
    }

    if (isDizzy) {
      // Ojos noqueados X X + lengüita afuera
      f(lx, ey, 2, 2, faceCol);
      f(lx + 3, ey, 2, 2, faceCol);
      f(lx + 1, ey + 2, 3, 2, faceCol);
      f(lx, ey + 4, 2, 2, faceCol);
      f(lx + 3, ey + 4, 2, 2, faceCol);

      f(rx, ey, 2, 2, faceCol);
      f(rx + 3, ey, 2, 2, faceCol);
      f(rx + 1, ey + 2, 3, 2, faceCol);
      f(rx, ey + 4, 2, 2, faceCol);
      f(rx + 3, ey + 4, 2, 2, faceCol);

      f(midX - 4, my + 1, 8, 2, faceCol);
      f(midX + 1, my + 3, 3, 3, blush);
      return;
    }

    if (isHit) {
      // Ojos achicados por impacto > <
      f(lx, ey, 2, 2, faceCol);
      f(lx + 2, ey + 2, 3, 2, faceCol);
      f(lx, ey + 4, 2, 2, faceCol);

      f(rx + 3, ey, 2, 2, faceCol);
      f(rx, ey + 2, 3, 2, faceCol);
      f(rx + 3, ey + 4, 2, 2, faceCol);

      f(midX - 2, my, 5, 4, faceCol);
      f(midX - 1, my + 1, 3, 2, blush);
      return;
    }

    if (isSleeping || isBlinking) {
      f(lx, ey + 3, 5, 2, faceCol);
      f(lx - 1, ey + 2, 1, 1, faceCol);
      f(rx, ey + 3, 5, 2, faceCol);
      f(rx + 5, ey + 2, 1, 1, faceCol);
      if (isSleeping) {
        f(midX - 1, my + 1, 3, 2, faceCol);
      } else {
        f(midX - 3, my, 6, 2, faceCol);
      }
    } else if (mood === 'thirsty') {
      f(lx - 1, ey - 2, 3, 2, faceCol);
      f(lx + 2, ey - 1, 3, 2, faceCol);
      f(rx + 3, ey - 2, 3, 2, faceCol);
      f(rx, ey - 1, 3, 2, faceCol);

      f(lx + 1 + gx, ey + 1, 4, 4, faceCol);
      f(lx + 1 + gx, ey + 1, 1, 1, white);
      f(rx + gx, ey + 1, 4, 4, faceCol);
      f(rx + gx, ey + 1, 1, 1, white);

      f(midX - 3, my + 1, 6, 2, faceCol);
      f(midX - 5, my + 2, 2, 2, faceCol);
      f(midX + 3, my + 2, 2, 2, faceCol);
    } else if (mood === 'radiant') {
      f(lx, ey + 3, 1, 2, faceCol);
      f(lx + 1, ey + 1, 1, 2, faceCol);
      f(lx + 2, ey, 2, 2, faceCol);
      f(lx + 4, ey + 1, 1, 2, faceCol);
      f(lx + 5, ey + 3, 1, 2, faceCol);

      f(rx, ey + 3, 1, 2, faceCol);
      f(rx + 1, ey + 1, 1, 2, faceCol);
      f(rx + 2, ey, 2, 2, faceCol);
      f(rx + 4, ey + 1, 1, 2, faceCol);
      f(rx + 5, ey + 3, 1, 2, faceCol);

      f(midX - 5, my, 10, 2, faceCol);
      f(midX - 4, my + 2, 8, 3, faceCol);
      f(midX - 2, my + 3, 4, 2, blush);
    } else {
      f(lx + gx, ey, 5, 6, faceCol);
      f(lx + 1 + gx, ey + 1, 2, 2, white);
      f(lx + 3 + gx, ey + 4, 1, 1, lighter);

      f(rx + gx, ey, 5, 6, faceCol);
      f(rx + 1 + gx, ey + 1, 2, 2, white);
      f(rx + 3 + gx, ey + 4, 1, 1, lighter);

      f(midX - 4, my, 1, 1, faceCol);
      f(midX - 3, my + 1, 6, 2, faceCol);
      f(midX + 3, my, 1, 1, faceCol);
    }
  };

  switch (petType) {
    case 'cat': {
      pivots = {
        ...pivots,
        tail: '47px 43px',
        armL: '14px 39px',
        armR: '50px 39px',
        legL: '20px 49px',
        legR: '44px 49px',
        earL: '16px 16px',
        earR: '48px 16px',
      };

      // Cola articulada
      pTail(47, 36, 6, 12, outline);
      pTail(50, 30, 6, 9, outline);
      pTail(52, 26, 5, 6, outline);
      pTail(48, 37, 4, 10, dark);
      pTail(51, 31, 4, 7, base);
      pTail(53, 27, 3, 4, light);

      // Orejas articuladas
      pEarL(11, 7, 9, 10, outline);
      pEarL(13, 5, 5, 3, outline);
      pEarL(13, 7, 6, 9, dark);
      pEarL(14, 9, 4, 6, accent);

      pEarR(44, 7, 9, 10, outline);
      pEarR(46, 5, 5, 3, outline);
      pEarR(45, 7, 6, 9, dark);
      pEarR(46, 9, 4, 6, accent);

      // Cuerpo, pancita y collar
      pBody(12, 15, 40, 32, outline);
      pBody(10, 18, 44, 26, outline);
      pBody(14, 16, 36, 30, base);
      pBody(12, 19, 40, 24, base);
      pBody(20, 36, 24, 9, lighter);
      pBody(14, 43, 36, 3, midDark);
      pBody(15, 45, 34, 4, accent);
      pBody(15, 48, 34, 1, accentDark);
      pBody(29, 46, 6, 5, outline);
      pBody(30, 47, 4, 3, '#FBBF24');
      pBody(31, 47, 1, 1, white);

      // Cabeza / frente con rayitas y bigotes
      pHead(16, 16, 32, 4, light);
      pHead(26, 16, 2, 5, dark);
      pHead(31, 16, 2, 6, dark);
      pHead(36, 16, 2, 5, dark);
      const wy = plasmaTick % 2 === 0 ? 0 : 1;
      pHead(4, 29 + wy, 7, 1, outline);
      pHead(3, 32, 8, 1, outline);
      pHead(5, 35 - wy, 6, 1, outline);
      pHead(53, 29 + wy, 7, 1, outline);
      pHead(53, 32, 8, 1, outline);
      pHead(53, 35 - wy, 6, 1, outline);
      pHead(30, 31, 4, 2, blush);
      pHead(31, 33, 2, 1, blush);
      drawFace64(19, 40, 24, 35);

      // Brazos articulados
      pArmL(7, 37, 7, 9, outline);
      pArmL(8, 38, 5, 7, base);
      pArmL(8, 42, 3, 3, lighter);

      pArmR(50, 37, 7, 9, outline);
      pArmR(51, 38, 5, 7, base);
      pArmR(53, 42, 3, 3, lighter);

      // Piernas articuladas
      pLegL(15, 49, 11, 9, outline);
      pLegL(16, 50, 9, 7, dark);
      pLegL(18, 54, 2, 2, lighter);
      pLegL(21, 54, 2, 2, lighter);

      pLegR(38, 49, 11, 9, outline);
      pLegR(39, 50, 9, 7, dark);
      pLegR(41, 54, 2, 2, lighter);
      pLegR(44, 54, 2, 2, lighter);

      drawSparkles64();
      break;
    }

    case 'dog': {
      pivots = {
        ...pivots,
        tail: '47px 41px',
        armL: '14px 39px',
        armR: '50px 39px',
        legL: '20px 50px',
        legR: '44px 50px',
        earL: '14px 16px',
        earR: '50px 16px',
      };

      // Cola articulada
      pTail(47, 33, 8, 12, outline);
      pTail(51, 29, 6, 8, outline);
      pTail(48, 34, 6, 10, base);
      pTail(52, 30, 4, 6, light);

      // Orejas caídas articuladas
      pEarL(6, 14, 9, 23, outline);
      pEarL(7, 15, 7, 21, dark);
      pEarL(8, 16, 4, 15, midDark);

      pEarR(49, 14, 9, 23, outline);
      pEarR(50, 15, 7, 21, dark);
      pEarR(52, 16, 4, 15, midDark);

      // Cuerpo y collar
      pBody(14, 10, 36, 38, outline);
      pBody(12, 14, 40, 31, outline);
      pBody(15, 12, 34, 35, base);
      pBody(14, 15, 36, 29, base);
      pBody(15, 46, 34, 4, accent);
      pBody(30, 49, 4, 4, '#FBBF24');

      // Cabeza, hocico y lengua jadeando
      pHead(28, 13, 8, 9, lighter);
      pHead(18, 12, 28, 3, light);
      pHead(20, 29, 24, 13, lighter);
      pHead(27, 28, 10, 6, outline);
      pHead(28, 29, 8, 4, eye);
      pHead(29, 29, 3, 1, white);
      if (mood !== 'thirsty' && !isSleeping && !isDizzy) {
        const tongueH = plasmaTick % 2 === 0 ? 6 : 4;
        pHead(29, 39, 6, tongueH, '#E11D48');
        pHead(30, 39, 4, tongueH - 1, blush);
      }
      drawFace64(19, 40, 20, 36);

      // Brazos / patitas delanteras articuladas
      pArmL(8, 38, 7, 9, outline);
      pArmL(9, 39, 5, 7, base);
      pArmL(9, 44, 4, 2, lighter);

      pArmR(49, 38, 7, 9, outline);
      pArmR(50, 39, 5, 7, base);
      pArmR(51, 44, 4, 2, lighter);

      // Piernas traseras articuladas
      pLegL(15, 50, 11, 8, outline);
      pLegL(16, 51, 9, 6, dark);
      pLegL(18, 55, 5, 2, lighter);

      pLegR(38, 50, 11, 8, outline);
      pLegR(39, 51, 9, 6, dark);
      pLegR(41, 55, 5, 2, lighter);

      drawSparkles64();
      break;
    }

    case 'human': {
      pivots = {
        ...pivots,
        head: '32px 30px',
        armL: '16px 34px',
        armR: '48px 34px',
        legL: '25px 48px',
        legR: '39px 48px',
      };
      const activeHair = humanGender === 'female' ? (humanHairHex || '#3B2F2F') : dark;
      const hairLight = adjustHex(activeHair, 38);
      const hairOutline = adjustHex(activeHair, -70);

      if (humanGender === 'female') {
        addRect('backExtra', 13, 14, 38, 24, hairOutline);
        addRect('backExtra', 14, 15, 36, 22, activeHair);
      }

      // Torso y ropa
      pBody(16, 32, 32, 17, outline);
      pBody(18, 33, 28, 15, base);
      pBody(19, 33, 26, 3, light);

      if (humanOutfit === 'armor') {
        pBody(13, 32, 8, 7, outline);
        pBody(14, 33, 6, 5, lighter);
        pBody(43, 32, 8, 7, outline);
        pBody(44, 33, 6, 5, lighter);
        pBody(25, 37, 14, 7, accent);
        pBody(28, 39, 8, 3, white);
      } else if (humanOutfit === 'hoodie') {
        pBody(26, 34, 2, 8, white);
        pBody(36, 34, 2, 8, white);
        pBody(23, 42, 18, 5, midDark);
      } else {
        pBody(27, 33, 10, 3, accent);
      }

      // Cabeza articulada
      pHead(17, 5, 30, 27, outline);
      pHead(18, 6, 28, 10, activeHair);
      pHead(21, 7, 14, 3, hairLight);
      pHead(19, 14, 26, 17, skin);
      pHead(19, 28, 26, 3, skinShadow);
      pHead(20, 14, 8, 2, skinLight);
      pHead(16, 19, 3, 6, skinShadow);
      pHead(45, 19, 3, 6, skinShadow);

      if (humanGender === 'female') {
        pHead(14, 12, 5, 21, activeHair);
        pHead(45, 12, 5, 21, activeHair);
        pHead(15, 14, 2, 10, hairLight);
      } else {
        pHead(18, 12, 4, 5, activeHair);
        pHead(42, 12, 4, 5, activeHair);
      }
      drawFace64(22, 37, 19, 27, eye, true, 'head');

      // Brazos articulados desde el hombro
      pArmL(10, 33, 6, 15, outline);
      pArmL(11, 34, 4, 9, humanOutfit === 'tee' ? base : dark);
      pArmL(11, 43, 4, 4, skin);

      pArmR(48, 33, 6, 15, outline);
      pArmR(49, 34, 4, 9, humanOutfit === 'tee' ? base : dark);
      pArmR(49, 43, 4, 4, skin);

      // Piernas articuladas desde la cadera
      pLegL(20, 48, 10, 9, outline);
      pLegL(21, 49, 8, 7, accent);
      pLegL(19, 56, 11, 4, eye);
      pLegL(20, 57, 4, 1, white);

      pLegR(34, 48, 10, 9, outline);
      pLegR(35, 49, 8, 7, accent);
      pLegR(34, 56, 11, 4, eye);
      pLegR(35, 57, 4, 1, white);

      drawSparkles64();
      break;
    }

    case 'crocodile': {
      pivots = {
        ...pivots,
        tail: '47px 44px',
        armL: '14px 36px',
        armR: '48px 36px',
        legL: '21px 48px',
        legR: '41px 48px',
      };

      // Cola escamada articulada
      pTail(47, 40, 13, 10, outline);
      pTail(48, 42, 11, 7, base);
      pTail(50, 38, 3, 3, accent);
      pTail(55, 39, 3, 3, accent);

      // Cuerpo robusto y crestas
      pBody(12, 16, 3, 5, accent);
      pBody(11, 24, 3, 5, accent);
      pBody(11, 32, 3, 5, accent);
      pBody(13, 15, 36, 33, outline);
      pBody(15, 16, 33, 30, base);

      // Cabeza, protuberancias oculares y mandíbula con dientes
      pHead(16, 9, 11, 7, outline);
      pHead(31, 9, 11, 7, outline);
      pHead(17, 10, 9, 6, base);
      pHead(32, 10, 9, 6, base);
      pHead(10, 24, 46, 18, outline);
      pHead(12, 25, 42, 15, base);
      pHead(18, 25, 34, 3, light);
      pHead(48, 26, 2, 2, outline);
      pHead(51, 26, 2, 2, outline);
      pHead(16, 38, 36, 9, lighter);
      pHead(20, 41, 26, 1, midDark);
      pHead(20, 44, 24, 1, midDark);
      pHead(21, 37, 3, 3, white);
      pHead(31, 37, 3, 3, white);
      pHead(41, 37, 3, 3, white);
      pHead(48, 37, 3, 3, white);

      const gx = Math.round(lookDir);
      if (isDizzy) {
        pHead(19, 12, 5, 2, eye);
        pHead(21, 10, 2, 6, eye);
        pHead(34, 12, 5, 2, eye);
        pHead(36, 10, 2, 6, eye);
      } else if (isSleeping || isBlinking || isHit) {
        pHead(19, 14, 6, 2, eye);
        pHead(34, 14, 6, 2, eye);
      } else {
        pHead(18, 11, 7, 6, white);
        pHead(33, 11, 7, 6, white);
        pHead(21 + gx, 12, 3, 4, eye);
        pHead(36 + gx, 12, 3, 4, eye);
        pHead(21 + gx, 12, 1, 1, white);
        pHead(36 + gx, 12, 1, 1, white);
        if (mood === 'thirsty') {
          pHead(18, 10, 7, 2, dark);
          pHead(33, 10, 7, 2, dark);
        }
      }

      // Brazos articulados con garritas
      pArmL(7, 34, 7, 8, outline);
      pArmL(8, 35, 5, 6, dark);
      pArmL(7, 40, 2, 2, white);

      pArmR(47, 34, 7, 8, outline);
      pArmR(48, 35, 5, 6, dark);
      pArmR(52, 40, 2, 2, white);

      // Piernas articuladas
      pLegL(16, 47, 11, 9, outline);
      pLegL(17, 48, 9, 7, dark);
      pLegL(17, 54, 2, 2, white);
      pLegL(21, 54, 2, 2, white);

      pLegR(36, 47, 11, 9, outline);
      pLegR(37, 48, 9, 7, dark);
      pLegR(37, 54, 2, 2, white);
      pLegR(41, 54, 2, 2, white);

      drawSparkles64();
      break;
    }

    case 'blackhole': {
      pivots = {
        ...pivots,
        armL: '11px 34px',
        armR: '53px 34px',
        legL: '24px 51px',
        legR: '40px 51px',
        disk: '32px 32px',
      };

      // Partículas orbitando 360 grados alrededor del vórtice
      addRect('orbitBack', 6, 14, 3, 3, lighter);
      addRect('orbitBack', 7, 15, 1, 1, white);
      addRect('orbitBack', 55, 47, 3, 3, accentLight);
      addRect('orbitBack', 52, 12, 2, 2, '#8AEBFF');
      addRect('orbitBack', 9, 49, 2, 2, '#CEBDFF');

      // Disco de acreción trasero (en capa articulada disk)
      addRect('backExtra', 5, 26, 54, 6, outline);
      addRect('backExtra', 7, 27, 50, 4, dark);
      addRect('backExtra', 11, 25, 42, 3, accent);

      // Núcleo gravitacional
      pBody(17, 11, 30, 42, outline);
      pBody(13, 15, 38, 34, outline);
      pBody(18, 12, 28, 40, base);
      pBody(14, 16, 36, 32, base);
      pBody(19, 15, 26, 34, '#05070A');
      pBody(16, 18, 32, 28, '#05070A');
      pBody(20, 14, 24, 2, lighter);
      pBody(20, 48, 24, 2, accentLight);

      // Manitos cósmicas flotantes y patitas gravitacionales articuladas
      pArmL(4, 32, 6, 6, outline);
      pArmL(5, 33, 4, 4, accentLight);
      pArmR(54, 32, 6, 6, outline);
      pArmR(55, 33, 4, 4, lighter);

      pLegL(21, 51, 6, 6, outline);
      pLegL(22, 52, 4, 4, dark);
      pLegR(37, 51, 6, 6, outline);
      pLegR(38, 52, 4, 4, dark);

      drawFace64(21, 38, 23, 39, lighter, false, 'head');

      // Disco de acreción frontal con corriente continua de plasma
      addRect('frontDisk', 2, 31, 60, 6, base);
      addRect('frontDisk', 4, 32, 56, 4, light);
      addRect('frontDisk', 8, 35, 48, 3, accent);
      const hotX1 = 6 + plasmaTick * 6;
      const hotX2 = (hotX1 + 24) % 48 + 6;
      addRect('frontDisk', hotX1, 32, 8, 2, white);
      addRect('frontDisk', hotX2, 34, 6, 2, accentLight);

      drawSparkles64();
      break;
    }

    case 'star': {
      pivots = {
        ...pivots,
        armL: '16px 26px',
        armR: '48px 26px',
        legL: '22px 44px',
        legR: '42px 44px',
      };

      // Estrellitas orbitando 360°
      addRect('orbitBack', 7, 10, 3, 3, accentLight);
      addRect('orbitBack', 54, 51, 2, 2, white);
      addRect('orbitBack', 53, 12, 2, 2, '#8AEBFF');

      // Brazos laterales de estrella articulados
      pArmL(5, 20, 14, 10, outline);
      pArmL(7, 22, 12, 7, base);
      pArmL(8, 22, 8, 3, lighter);

      pArmR(45, 20, 14, 10, outline);
      pArmR(45, 22, 12, 7, base);
      pArmR(48, 22, 7, 3, light);

      // Piernas / puntas inferiores articuladas
      pLegL(11, 43, 16, 9, outline);
      pLegL(9, 51, 11, 6, outline);
      pLegL(13, 43, 13, 8, midDark);
      pLegL(11, 50, 8, 5, dark);

      pLegR(37, 43, 16, 9, outline);
      pLegR(44, 51, 11, 6, outline);
      pLegR(38, 43, 13, 8, midDark);
      pLegR(45, 50, 8, 5, dark);

      // Punta superior y cuerpo central
      pBody(29, 4, 6, 5, outline);
      pBody(26, 9, 12, 6, outline);
      pBody(22, 15, 20, 6, outline);
      pBody(15, 20, 34, 24, outline);
      pBody(30, 6, 4, 5, lighter);
      pBody(27, 10, 10, 6, light);
      pBody(24, 16, 16, 6, base);
      pBody(17, 21, 30, 22, base);
      pBody(19, 21, 12, 3, lighter);

      drawFace64(21, 38, 25, 36);
      drawSparkles64();
      break;
    }

    case 'moon': {
      pivots = {
        ...pivots,
        armL: '11px 34px',
        armR: '53px 34px',
        legL: '23px 53px',
        legR: '41px 53px',
      };

      // Polvo estelar en órbita 360°
      addRect('orbitBack', 5, 13, 3, 3, '#FBBF24');
      addRect('orbitBack', 56, 48, 3, 3, '#8AEBFF');
      addRect('orbitBack', 54, 15, 2, 2, white);

      // Manitos y botitas cósmicas flotantes articuladas
      pArmL(4, 32, 6, 7, outline);
      pArmL(5, 33, 4, 5, lighter);
      pArmR(54, 32, 6, 7, outline);
      pArmR(55, 33, 4, 5, light);

      pLegL(19, 53, 8, 6, outline);
      pLegL(20, 54, 6, 4, dark);
      pLegR(37, 53, 8, 6, outline);
      pLegR(38, 54, 6, 4, dark);

      // Esfera lunar y cráteres
      pBody(21, 6, 22, 48, outline);
      pBody(15, 9, 34, 42, outline);
      pBody(10, 14, 44, 32, outline);
      pBody(8, 20, 48, 20, outline);

      pBody(22, 8, 20, 44, base);
      pBody(16, 11, 32, 38, base);
      pBody(12, 16, 40, 28, base);
      pBody(10, 21, 44, 18, base);

      pBody(38, 12, 10, 36, midDark);
      pBody(44, 18, 8, 24, dark);
      pBody(14, 14, 10, 6, lighter);
      pBody(11, 20, 6, 10, light);

      pBody(16, 15, 7, 5, midDark);
      pBody(17, 16, 5, 3, dark);
      pBody(16, 19, 5, 1, lighter);
      pBody(39, 37, 8, 6, dark);
      pBody(40, 38, 6, 4, outline);
      pBody(39, 36, 5, 1, light);

      drawFace64(19, 37, 24, 35);
      drawSparkles64();
      break;
    }

    case 'droplet':
    default: {
      pivots = {
        ...pivots,
        armL: '14px 35px',
        armR: '50px 35px',
        legL: '23px 54px',
        legR: '41px 54px',
      };

      // Branquias / bracitos de agua articulados a ambos lados
      pArmL(5, 28, 8, 3, accentDark);
      pArmL(6, 29, 7, 2, accent);
      pArmL(3, 34, 10, 4, accentDark);
      pArmL(4, 35, 9, 2, accentLight);
      pArmL(6, 40, 7, 3, accentDark);
      pArmL(7, 41, 6, 2, accent);

      pArmR(51, 28, 8, 3, accentDark);
      pArmR(51, 29, 7, 2, accent);
      pArmR(51, 34, 10, 4, accentDark);
      pArmR(51, 35, 9, 2, accentLight);
      pArmR(51, 40, 7, 3, accentDark);
      pArmR(51, 41, 6, 2, accent);

      // Piecitos articulados
      pLegL(18, 53, 9, 6, outline);
      pLegL(19, 54, 7, 4, dark);
      pLegL(20, 54, 3, 2, light);

      pLegR(37, 53, 9, 6, outline);
      pLegR(38, 54, 7, 4, dark);
      pLegR(41, 54, 3, 2, light);

      // Cuerpo de gota 64x64
      pBody(29, 4, 6, 4, outline);
      pBody(26, 8, 12, 5, outline);
      pBody(22, 13, 20, 6, outline);
      pBody(18, 19, 28, 7, outline);
      pBody(14, 26, 36, 8, outline);
      pBody(12, 34, 40, 14, outline);
      pBody(15, 48, 34, 6, outline);
      pBody(20, 53, 24, 3, outline);

      pBody(30, 6, 4, 4, light);
      pBody(27, 9, 10, 5, base);
      pBody(24, 14, 16, 6, base);
      pBody(20, 20, 24, 7, base);
      pBody(16, 27, 32, 8, base);
      pBody(14, 35, 36, 13, base);
      pBody(17, 48, 30, 5, midDark);
      pBody(21, 51, 22, 3, dark);

      // Reflejo cristalino
      pBody(24, 15, 3, 5, lighter);
      pBody(20, 20, 4, 7, lighter);
      pBody(18, 27, 3, 6, light);
      pBody(21, 21, 2, 4, white);
      pBody(19, 35, 2, 2, white);

      drawFace64(20, 39, 32, 43);
      drawSparkles64();
      break;
    }
  }

  // Equipo de buceo en 64x64 cuando está bajo el agua (excepto Gotita y Cocodrilo)
  if (underwater && petType !== 'droplet' && petType !== 'crocodile') {
    addRect('backExtra', 4, 25, 8, 20, '#1E293B');
    addRect('backExtra', 5, 27, 6, 16, '#64748B');
    addRect('backExtra', 6, 28, 2, 14, '#CBD5E1');
    addRect('backExtra', 6, 23, 4, 2, '#FFB957');

    addRect('gear', 49, 13, 4, 22, '#D97706');
    addRect('gear', 50, 14, 2, 20, '#FFB957');
    addRect('gear', 47, 33, 4, 4, '#0A0E13');
    const bShift = plasmaTick % 6;
    addRect('gear', 51, 11 - bShift, 2, 2, '#8AEBFF');

    addRect('gear', 13, 22, 38, 4, '#0F172A');
    addRect('gear', 16, 19, 32, 12, '#0F172A');
    addRect('gear', 18, 21, 28, 8, 'rgba(138, 235, 255, 0.42)');
    addRect('gear', 20, 22, 6, 2, 'rgba(255, 255, 255, 0.85)');
    addRect('gear', 27, 22, 2, 2, 'rgba(255, 255, 255, 0.7)');
  }

  // Clases esqueléticas según estado vivo (caminata en seco vs nado/flotación bajo el agua)
  const breatheCls = isSleeping
    ? 'rig-breathe-sleep'
    : animate && !isDizzy
    ? underwater
      ? 'rig-swim-float'
      : 'rig-breathe'
    : '';
  const headCls = activeAnim ? 'rig-head' : '';
  const earLCls = activeAnim ? 'rig-ear-l' : '';
  const earRCls = activeAnim ? 'rig-ear-r' : '';
  const tailCls = activeAnim
    ? underwater
      ? 'rig-tail-swim'
      : isMoving || mood === 'radiant'
      ? 'rig-tail-fast'
      : 'rig-tail'
    : '';
  const armLCls = activeAnim
    ? underwater
      ? isMoving
        ? 'rig-arm-swim-l'
        : 'rig-arm-tread-l'
      : isMoving
      ? 'rig-arm-walk-l'
      : 'rig-arm-l'
    : '';
  const armRCls = activeAnim
    ? isWaving
      ? 'rig-arm-wave'
      : underwater
      ? isMoving
        ? 'rig-arm-swim-r'
        : 'rig-arm-tread-r'
      : isMoving
      ? 'rig-arm-walk-r'
      : 'rig-arm-r'
    : '';
  const legLCls = activeAnim
    ? underwater
      ? isMoving
        ? 'rig-leg-swim-l'
        : 'rig-leg-tread-l'
      : isMoving
      ? 'rig-leg-walk-l'
      : 'rig-leg-l'
    : '';
  const legRCls = activeAnim
    ? underwater
      ? isMoving
        ? 'rig-leg-swim-r'
        : 'rig-leg-tread-r'
      : isMoving
      ? 'rig-leg-walk-r'
      : 'rig-leg-r'
    : '';
  const diskCls = activeAnim && petType === 'blackhole' ? 'rig-disk' : '';
  const orbitCls = activeAnim ? 'rig-orbit' : '';
  const swimTiltDeg = underwater && isMoving && activeAnim ? lookDir * 13 : 0;

  return (
    <svg
      viewBox="0 0 64 64"
      className={`w-full h-full pixel-art overflow-visible ${
        floating && !underwater && !isDizzy ? 'axo-bob' : ''
      }`}
      style={{
        transform: swimTiltDeg !== 0 ? `rotate(${swimTiltDeg}deg)` : undefined,
        transition: 'transform 380ms ease-out',
      }}
      shapeRendering="crispEdges"
      role="img"
      aria-label="Mascota pixel art"
    >
      {layers.orbitBack.length > 0 && (
        <g className={`svg-bone ${orbitCls}`} style={{ transformOrigin: '32px 32px' }}>
          {layers.orbitBack}
        </g>
      )}

      {layers.tail.length > 0 && (
        <g className={`svg-bone ${tailCls}`} style={{ transformOrigin: pivots.tail }}>
          {layers.tail}
        </g>
      )}

      {layers.backExtra.length > 0 && (
        <g className={`svg-bone ${diskCls}`} style={{ transformOrigin: pivots.disk }}>
          {layers.backExtra}
        </g>
      )}

      {layers.legL.length > 0 && (
        <g className={`svg-bone ${legLCls}`} style={{ transformOrigin: pivots.legL }}>
          {layers.legL}
        </g>
      )}

      {layers.legR.length > 0 && (
        <g className={`svg-bone ${legRCls}`} style={{ transformOrigin: pivots.legR }}>
          {layers.legR}
        </g>
      )}

      <g className={`svg-bone ${breatheCls}`} style={{ transformOrigin: pivots.body }}>
        {layers.body}

        {layers.earL.length > 0 && (
          <g className={`svg-bone ${earLCls}`} style={{ transformOrigin: pivots.earL }}>
            {layers.earL}
          </g>
        )}

        {layers.earR.length > 0 && (
          <g className={`svg-bone ${earRCls}`} style={{ transformOrigin: pivots.earR }}>
            {layers.earR}
          </g>
        )}

        <g className={`svg-bone ${headCls}`} style={{ transformOrigin: pivots.head }}>
          {layers.head}
          {layers.gear}
        </g>

        {layers.armL.length > 0 && (
          <g className={`svg-bone ${armLCls}`} style={{ transformOrigin: pivots.armL }}>
            {layers.armL}
          </g>
        )}

        {layers.armR.length > 0 && (
          <g className={`svg-bone ${armRCls}`} style={{ transformOrigin: pivots.armR }}>
            {layers.armR}
          </g>
        )}
      </g>

      {layers.frontDisk.length > 0 && (
        <g className={`svg-bone ${diskCls}`} style={{ transformOrigin: pivots.disk }}>
          {layers.frontDisk}
        </g>
      )}

      {layers.orbitFront.length > 0 && <g>{layers.orbitFront}</g>}
    </svg>
  );
});

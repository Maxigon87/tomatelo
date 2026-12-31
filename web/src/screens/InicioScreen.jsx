import { useEffect, useRef, useState } from 'react';
import ModalPortal from '../components/ModalPortal';
import AdminPanelModal from '../components/AdminPanelModal';
import { InteractivePet } from '../components/InteractivePet';
import { PixelWaterCircle } from '../components/PixelWaterCircle';
import { StreakBadge, PixelSwitch, ThemeToggleButton } from '../components/CommonUI';
import { StreakModal } from '../components/StreakModal';
import { PixelGuideBubble } from '../components/PixelGuideBubble';
import { FirstTimeIntroOverlay } from '../components/FirstTimeIntroOverlay';
import { triggerPixelWaterSplash, triggerHeartBurst } from '../utils/pixelWaterSplash';

function formatSpanishDate(dt) {
  const weekdays = ['Domingo', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado'];
  const months = [
    'enero',
    'febrero',
    'marzo',
    'abril',
    'mayo',
    'junio',
    'julio',
    'agosto',
    'septiembre',
    'octubre',
    'noviembre',
    'diciembre',
  ];
  return `${weekdays[dt.getDay()]}, ${dt.getDate()} de ${months[dt.getMonth()]}`;
}

function getVesselIcon(label) {
  if (label === 'Vaso') return 'local_drink';
  if (label === 'Botella') return 'water_bottle';
  if (label === 'Termo') return 'water_full';
  return 'water_drop';
}

export function InicioScreen({ store }) {
  const {
    state,
    petDisplayName,
    effectiveGoalMl,
    heatBoostMl,
    currentMl,
    progressRatio,
    progressPercent,
    streakDays,
    addWater,
    todaySpreadOk,
    recent30MinMl,
    hasGoodPaceToday,
    undoLastWater,
    removeLogAt,
    toggleHeat,
  } = store;

  const [showCustomModal, setShowCustomModal] = useState(false);
  const [showStreakModal, setShowStreakModal] = useState(false);
  const [showAdminModal, setShowAdminModal] = useState(false);
  const [customMl, setCustomMl] = useState('350');
  const [customError, setCustomError] = useState('');
  const [rapidPending, setRapidPending] = useState(null);
  const [rapidTime, setRapidTime] = useState('');
  const [rapidNotice, setRapidNotice] = useState(false);
  const lastQuickTapRef = useRef(0);
  const [pointerX, setPointerX] = useState(null);
  const [confettiKey, setConfettiKey] = useState(0);
  const [customPhraseIdx, setCustomPhraseIdx] = useState(null);
  const [fishCaught, setFishCaught] = useState(false);
  const [undoFlash, setUndoFlash] = useState(false);
  const [drinkEvent, setDrinkEvent] = useState(null); // { key, vessel }
  const [historyOpen, setHistoryOpen] = useState(false);
  const [guideStep, setGuideStep] = useState(0); // 0=pet, 1=envases, 2=rachas
  const [introVis, setIntroVis] = useState(() => ({
    hideRealPet: Boolean(state.hasCompletedOnboarding && !state.introPlayed),
    revealingHub: false,
  }));
  const historySectionRef = useRef(null);
  const petSectionRef = useRef(null);
  const petAnchorRef = useRef(null);
  const presetsSectionRef = useRef(null);
  const streakRef = useRef(null);
  const showInicioGuide = Boolean(
    state.hasCompletedOnboarding &&
    state.introPlayed &&
    state.guidesAccepted &&
    !state.guideInicioDone
  );

  const finishInicioGuide = () => {
    store.updateField({ guideInicioDone: true });
  };
  const prevPctRef = useRef(progressPercent);

  useEffect(() => {
    if (!historyOpen) return;
    const handleOutside = (e) => {
      if (historySectionRef.current && !historySectionRef.current.contains(e.target)) {
        setHistoryOpen(false);
      }
    };
    document.addEventListener('pointerdown', handleOutside);
    return () => document.removeEventListener('pointerdown', handleOutside);
  }, [historyOpen]);

  useEffect(() => {
    const prev = prevPctRef.current;
    if ((prev < 80 && progressPercent >= 80) || (prev < 100 && progressPercent >= 100)) {
      setConfettiKey((k) => k + 1);
      if (navigator.vibrate) navigator.vibrate([20, 40, 20]);
      const t = setTimeout(() => setConfettiKey(0), 1500);
      prevPctRef.current = progressPercent;
      return () => clearTimeout(t);
    }
    prevPctRef.current = progressPercent;
    return undefined;
  }, [progressPercent]);

  const now = new Date();
  const nowMin = now.getHours() * 60 + now.getMinutes();
  const parseMin = (hhmm, fb) => {
    const [h, m] = (hhmm || '').split(':').map(Number);
    return Number.isFinite(h) && Number.isFinite(m) ? h * 60 + m : fb;
  };
  const wakeMin = parseMin(state.wakeTime, 7 * 60 + 30);
  const sleepMin = parseMin(state.sleepTime, 23 * 60);
  const isSleepTime =
    wakeMin < sleepMin
      ? nowMin < wakeMin || nowMin >= sleepMin
      : nowMin >= sleepMin && nowMin < wakeMin;

  const extraPhrases = [
    `¡Sigue así, ${state.userName}! Cada sorbo cuenta.`,
    `${petDisplayName} te cuida la racha hoy.`,
    'Hidratarse mejora tu energía y enfoque.',
    '¡Un vasito más y sumamos puntos!',
    `¡Qué buen ritmo llevas, ${state.userName}!`,
    `${petDisplayName} está orgulloso de tu constancia.`,
    'El agua es el mejor combustible para tu día.',
    'Pequeños sorbos, grandes resultados.',
    `¡Hoy es un gran día para cuidar a ${petDisplayName}!`,
    'Tu cuerpo te lo agradece en cada vaso.',
    '¡Más agua, menos cansancio!',
    `¡Vamos ${state.userName}, esa racha se ve increíble!`,
    'Pausa de 5 segundos: respira y toma agua.',
    `${petDisplayName} dice: ¡salud con agüita fresca!`,
    'Cada gota suma para tu mejor versión.',
    '¡Nivel de hidratación subiendo!',
    'No esperes a tener sed para tomar un sorbo.',
    `¡Eres imparable, ${state.userName}!`,
    `${petDisplayName} baila de felicidad con cada vaso.`,
    'Agua = mente clara y cuerpo activo.',
    '¡Un brindis por tu salud de hoy!',
    'Recarga tu tanque, recarga tu energía.',
    `${petDisplayName} te manda un abrazo acuático.`,
    '¡Vas directo hacia el 100%!',
  ];

  let mood = 'steady';
  let moodText = `${petDisplayName} está contento. ¡Un par de sorbos más!`;
  if (isSleepTime) {
    mood = 'steady';
    moodText = 'Z z z... ¡A dormir, mañana seguimos!';
  } else if (progressPercent < 40) {
    mood = 'thirsty';
    moodText = `${petDisplayName} tiene un poco de sed. ¡Toma un vaso!`;
  } else if (progressPercent >= 100) {
    mood = 'radiant';
    moodText = `¡Meta cumplida! ${petDisplayName} está radiante hoy.`;
  } else if (progressPercent >= 80) {
    mood = 'radiant';
    moodText = '¡Racha asegurada! Vas por el 100%';
  }

  if (customPhraseIdx !== null) {
    moodText = extraPhrases[customPhraseIdx % extraPhrases.length];
  }

  const isFloatingPet = ['moon', 'blackhole', 'star', 'astrocat'].includes(state.petType);
  const isInWater = progressRatio >= 0.45;
  const shouldFloat = isFloatingPet || isInWater;
  const canUndo = state.todayHistoryStack.length > 0;

  const streakTargetMl = Math.round(effectiveGoalMl * 0.8);
  const remainingForStreakL = Math.max(0, (streakTargetMl - currentMl) / 1000).toFixed(1);
  const subCounterText =
    progressPercent >= 80
      ? `${progressPercent}% • ¡Racha asegurada!`
      : `${progressPercent}% • Faltan ${remainingForStreakL} L para racha`;

  const quickPresets = [
    { label: 'Vaso', ml: state.presetVaso, icon: 'local_drink' },
    { label: 'Botella', ml: state.presetBotella, icon: 'water_bottle' },
    { label: 'Termo', ml: state.presetTermo, icon: 'water_full' },
  ];

  const triggerDrinkAnim = (vesselLabel) => {
    const r = Math.random();
    const bonkThreshold = vesselLabel === 'Termo' ? 0.72 : 0.88;
    let variant = 'drink'; // ~60%
    if (r >= bonkThreshold) {
      variant = 'bonk'; // ~15% (más frecuente en Termo)
      if (navigator.vibrate) navigator.vibrate([18, 35, 22]);
    } else if (r >= 0.60) {
      variant = 'shower'; // ~25%
    }
    setDrinkEvent({
      key: Date.now() + Math.random(),
      vessel: vesselLabel || 'Vaso',
      variant,
    });
  };

  const commitWater = (ml, label, customTs = null, isRapid = false) => {
    if (navigator.vibrate) navigator.vibrate(15);
    triggerDrinkAnim(label);
    addWater(ml, label, customTs);
    if (isRapid) {
      setRapidNotice(true);
      setTimeout(() => setRapidNotice(false), 3500);
    }
  };

  const handleQuickAdd = (e, ml, label) => {
    const nowMs = Date.now();
    if (nowMs - lastQuickTapRef.current < 2000) return;
    lastQuickTapRef.current = nowMs;
    triggerPixelWaterSplash(e);
    if (recent30MinMl + ml > 750) {
      const d = new Date(nowMs - 60 * 60 * 1000);
      setRapidTime(
        `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`,
      );
      setRapidPending({ ml, label });
      return;
    }
    commitWater(ml, label);
  };

  const handleUndo = () => {
    if (navigator.vibrate) navigator.vibrate(12);
    setUndoFlash(true);
    setTimeout(() => setUndoFlash(false), 600);
    undoLastWater();
  };

  const handleAddCustom = (e) => {
    e.preventDefault();
    const val = parseInt(customMl, 10);
    if (!Number.isFinite(val) || val <= 0) return;
    if (val > 1500) {
      setCustomError('Máximo 1500 ml por carga. ¡Dividilo en dos tomas para hidratarte mejor!');
      return;
    }
    setCustomError('');
    setShowCustomModal(false);
    if (recent30MinMl + val > 750) {
      const d = new Date(Date.now() - 60 * 60 * 1000);
      setRapidTime(
        `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`,
      );
      setRapidPending({ ml: val, label: 'Otro' });
      return;
    }
    commitWater(val, 'Otro');
  };

  const logs = Array.isArray(state.todayLogs) ? state.todayLogs : [];

  return (
    <>
      <header className="pixel-drop-in relative flex items-center justify-between gap-gutter-md">
        <div className="flex flex-col gap-0.5 min-w-0 flex-1">
          <h1 className="font-pixel text-[17px] text-on-surface truncate">
            ¡Hola, {state.userName}!
          </h1>
          <p className="font-body text-body-sm text-on-surface-variant tabular-nums">
            {formatSpanishDate(new Date())}
          </p>
        </div>
        <div ref={streakRef} className="relative flex items-center gap-2 shrink-0">
          {store.accountEmail === 'maxgonn7@gmail.com' && (
            <button
              type="button"
              onClick={() => setShowAdminModal(true)}
              className="mc-btn px-2 py-1.5 flex items-center gap-1 font-pixel text-[9px] text-tertiary"
              title="Panel Admin"
            >
              <span className="material-symbols-outlined text-[15px]" aria-hidden="true">
                admin_panel_settings
              </span>
              <span>Admin</span>
            </button>
          )}
          <ThemeToggleButton isDark={store.effectiveIsDarkMode} onToggle={store.toggleTheme} />
          <StreakBadge days={streakDays} onClick={() => setShowStreakModal(true)} />
        </div>
      </header>

      <main className="flex flex-col items-center gap-5">
        {/* Tanque de agua pixelada + línea 80% RACHA + recuadro de frase */}
        <section
          ref={petSectionRef}
          aria-label="Progreso diario de hidratación"
          className="relative w-full mc-panel-low p-3.5 flex flex-col gap-3"
        >
          <div
            onMouseMove={(e) => {
              const rect = e.currentTarget.getBoundingClientRect();
              setPointerX((e.clientX - rect.left) / rect.width);
            }}
            onMouseLeave={() => setPointerX(null)}
            onTouchMove={(e) => {
              if (!e.touches[0]) return;
              const rect = e.currentTarget.getBoundingClientRect();
              setPointerX((e.touches[0].clientX - rect.left) / rect.width);
            }}
            onTouchEnd={() => setPointerX(null)}
            className="relative w-full h-[316px] flex flex-col items-center justify-between py-3 border-[4px] border-surface-container-highest bg-[#F3DFB8] dark:bg-[#2B2318] overflow-hidden"
          >
            <PixelWaterCircle
              progress={progressRatio}
              currentMl={currentMl}
              heatActive={state.heatActiveToday}
              pointerX={pointerX}
            />

            {/* Confeti pixelado al cruzar 80% o 100% */}
            {confettiKey > 0 && (
              <div
                key={confettiKey}
                aria-hidden="true"
                className="absolute inset-0 z-30 pointer-events-none overflow-hidden"
              >
                {[
                  { left: '8%', color: '#22D3EE', w: 6, h: 6, delay: '0ms', rot: '18deg' },
                  { left: '16%', color: '#FACC15', w: 5, h: 9, delay: '90ms', rot: '-25deg' },
                  { left: '25%', color: '#A855F7', w: 7, h: 5, delay: '40ms', rot: '32deg' },
                  { left: '34%', color: '#4ADE80', w: 6, h: 6, delay: '140ms', rot: '-14deg' },
                  { left: '43%', color: '#FB7185', w: 5, h: 8, delay: '20ms', rot: '22deg' },
                  { left: '52%', color: '#38BDF8', w: 7, h: 5, delay: '110ms', rot: '-28deg' },
                  { left: '61%', color: '#FBBF24', w: 6, h: 6, delay: '60ms', rot: '15deg' },
                  { left: '70%', color: '#CEBDFF', w: 5, h: 9, delay: '160ms', rot: '-20deg' },
                  { left: '79%', color: '#22D3EE', w: 6, h: 5, delay: '30ms', rot: '26deg' },
                  { left: '88%', color: '#F8FAFC', w: 5, h: 7, delay: '120ms', rot: '-16deg' },
                  { left: '21%', color: '#FACC15', w: 5, h: 5, delay: '190ms', rot: '40deg' },
                  { left: '66%', color: '#4ADE80', w: 6, h: 5, delay: '180ms', rot: '-35deg' },
                ].map((c, idx) => (
                  <span
                    key={idx}
                    className="confetti-fall absolute top-0 inline-block"
                    style={{
                      left: c.left,
                      width: `${c.w}px`,
                      height: `${c.h}px`,
                      backgroundColor: c.color,
                      animationDelay: c.delay,
                      rotate: c.rot,
                    }}
                  />
                ))}
              </div>
            )}

            {/* Easter egg pececito al 100% */}
            {progressPercent >= 100 && (
              <button
                type="button"
                onClick={() => {
                  if (navigator.vibrate) navigator.vibrate(15);
                  setFishCaught(true);
                  setTimeout(() => setFishCaught(false), 900);
                }}
                aria-label="Tocar pececito"
                className="absolute bottom-6 left-4 z-20 font-pixel text-[12px] text-primary animate-pulse cursor-pointer"
              >
                {fishCaught ? '♥' : '🐟'}
              </button>
            )}

            {/* Modo sueño Zzz o Deshacer ! */}
            {(isSleepTime || undoFlash) && (
              <span className="absolute top-6 right-16 z-30 font-pixel text-[11px] text-secondary animate-bounce pointer-events-none">
                {undoFlash ? '!' : 'Z z z'}
              </span>
            )}

            {/* Mascota con movimiento libre y articulado */}
            <div
              className="relative z-20 w-full h-32 flex items-center justify-center transition-transform duration-500 mt-2"
              style={{
                transform: isInWater
                  ? `translateY(${Math.round((0.45 - progressRatio) * 34)}px)`
                  : shouldFloat
                    ? `translateY(${Math.round((0.5 - progressRatio) * 10)}px)`
                    : 'translateY(6px)',
              }}
            >
              <div
                ref={petAnchorRef}
                className={`w-28 h-28 flex items-center justify-center transition-opacity duration-300 ${introVis.hideRealPet ? 'opacity-0 pointer-events-none' : 'opacity-100'
                  }`}
              >
                <InteractivePet
                  mood={isSleepTime ? 'sleep' : mood}
                  petType={state.petType}
                  petVariant={state.petVariant || 'classic'}
                  primaryHex={state.petPrimaryColor}
                  secondaryHex={state.petSecondaryColor}
                  humanOutfit={state.humanOutfit}
                  humanSkinHex={state.humanSkinColor}
                  humanGender={state.humanGender}
                  humanHairHex={state.humanHairColor}
                  underwater={isInWater}
                  animate={!introVis.hideRealPet}
                  floating={shouldFloat}
                  drinkEvent={drinkEvent}
                />
              </div>
            </div>

            {/* Contador 1.0 / 3.0 L */}
            <div className="relative z-20 flex flex-col items-center gap-1 px-3">
              <div className="inline-flex items-baseline gap-1 px-3 py-0.5 bg-surface/85 border-2 border-outline-variant/80">
                <span className="font-mono text-mono-lg text-on-surface tabular-nums">
                  {(currentMl / 1000).toFixed(1)}
                </span>
                <span className="font-mono text-mono-sm text-on-surface-variant tabular-nums">
                  / {(effectiveGoalMl / 1000).toFixed(1)} L
                </span>
              </div>
            </div>
          </div>

          {/* Recuadro inferior con frase de la mascota (tocable para rotar frases) */}
          <button
            type="button"
            onClick={(e) => {
              if (navigator.vibrate) navigator.vibrate(12);
              triggerHeartBurst(e);
              setCustomPhraseIdx((prev) => (prev === null ? 0 : prev + 1));
            }}
            className="w-full px-3 py-2 bg-surface-container-lowest border-2 border-outline-variant text-center cursor-pointer hover:brightness-110"
          >
            <p className="font-body text-body-sm font-medium text-on-surface">
              {moodText}
            </p>
            {hasGoodPaceToday && (
              <span className="inline-block mt-1 px-2 py-0.5 bg-primary/15 border border-primary/40 text-primary font-pixel text-[9px]">
                ✨ Buen ritmo constante hoy
              </span>
            )}
            {progressPercent >= 80 && !todaySpreadOk && (
              <p className="mt-1 px-2 py-0.5 bg-[#643F00]/80 border border-[#FFB957] text-[#FFDDB5] font-body text-[11px]">
                Casi listo: repartí tu hidratación en otro momento del día para asegurar la racha
              </p>
            )}
            {rapidNotice && (
              <span className="inline-block mt-1 px-2 py-0.5 bg-secondary-container border border-secondary text-on-secondary-container font-pixel text-[9px]">
                💧 Toma rápida registrada
              </span>
            )}
          </button>
        </section>

        {/* Registro rápido (4 columnas: Vaso, Botella, Termo, + OTRO) */}
        <section
          ref={presetsSectionRef}
          aria-label="Registro rápido de agua"
          className="relative w-full flex flex-col gap-2.5"
        >
          <div className="flex items-center justify-between">
            <h2 className="font-pixel text-[13px] text-on-surface">Registro rápido</h2>

            <button
              type="button"
              disabled={!canUndo}
              onClick={handleUndo}
              className={`mc-btn inline-flex items-center justify-center gap-1 text-on-surface-variant px-2.5 py-1.5 font-pixel text-[10px] ${!canUndo ? 'opacity-40 cursor-not-allowed' : ''
                }`}
            >
              <span className="material-symbols-outlined text-[15px]" aria-hidden="true">
                undo
              </span>
              <span>Deshacer</span>
            </button>
          </div>

          <div className="grid grid-cols-4 gap-2 items-stretch">
            {quickPresets.map((item) => (
              <button
                key={item.label}
                type="button"
                onClick={(e) => handleQuickAdd(e, item.ml, item.label)}
                className="mc-btn h-full flex flex-col items-center justify-center gap-1 px-1.5 py-3 text-center"
              >
                <span
                  className="material-symbols-outlined text-[20px] text-primary"
                  aria-hidden="true"
                >
                  {item.icon}
                </span>
                <span className="font-pixel text-[11px] text-primary tabular-nums">
                  +{item.ml} ml
                </span>
                <span className="font-body text-[11px] text-on-surface-variant">{item.label}</span>
              </button>
            ))}

            <button
              type="button"
              onClick={() => setShowCustomModal(true)}
              className="mc-btn h-full flex flex-col items-center justify-center gap-1 px-1.5 py-3 text-center"
            >
              <span
                className="material-symbols-outlined text-[20px] text-secondary"
                aria-hidden="true"
              >
                add
              </span>
              <span className="font-pixel text-[11px] text-secondary">OTRO</span>
              <span className="font-body text-[10px] text-on-surface-variant">Personalizado</span>
            </button>
          </div>
        </section>

        {/* Toggle rápido: Día caluroso / Entrené */}
        <section aria-label="Ajuste de meta por calor o ejercicio" className="w-full">
          <div
            className={`mc-panel flex items-center justify-between gap-4 px-3.5 py-3 w-full transition-all duration-300 ${state.heatActiveToday ? 'heat-glow-breathe' : ''
              }`}
          >
            <div className="flex items-center gap-3">
              <span
                className={`inline-flex items-center justify-center w-9 h-9 bg-surface-container-high border-2 text-tertiary shrink-0 transition-all duration-300 ${state.heatActiveToday
                    ? 'border-tertiary/70 shadow-[0_0_10px_rgba(255,185,87,0.28)]'
                    : 'border-outline-variant'
                  }`}
                aria-hidden="true"
              >
                <span className="material-symbols-outlined text-title-md">wb_sunny</span>
              </span>
              <div className="flex flex-col">
                <span className="font-body text-body-md font-semibold text-on-surface">
                  Día caluroso / Entrené
                </span>
                <span className="font-body text-body-sm text-on-surface-variant">
                  {state.climateMode === 'heat'
                    ? 'Modo verano/calor activo en tu meta'
                    : `Suma +${heatBoostMl || 400} ml extra (~25 °C+)`}
                </span>
              </div>
            </div>

            <PixelSwitch checked={state.heatActiveToday} onChange={toggleHeat} />
          </div>
        </section>

        {/* Bloque HOY • HISTORIAL (desplegable) */}
        <section
          ref={historySectionRef}
          aria-label="Historial de hoy"
          className="w-full flex flex-col gap-2"
        >
          <button
            type="button"
            onClick={() => setHistoryOpen((o) => !o)}
            aria-expanded={historyOpen}
            className="mc-panel px-3.5 py-2.5 w-full flex items-center justify-between gap-2 cursor-pointer"
          >
            <div className="flex items-center gap-2 min-w-0">
              <span className="material-symbols-outlined text-primary text-[16px]" aria-hidden="true">
                water_drop
              </span>
              <h2 className="font-pixel text-[11px] text-on-surface">HOY • HISTORIAL</h2>
            </div>
            <div className="flex items-center gap-1.5 shrink-0">
              <span className="font-mono text-[11px] text-on-surface-variant tabular-nums">
                {logs.length === 0
                  ? 'Sin tomas'
                  : logs.length === 1
                    ? '1 toma'
                    : `${logs.length} tomas`}
              </span>
              <span
                className="material-symbols-outlined text-[18px] text-on-surface-variant transition-transform duration-200"
                style={{ transform: historyOpen ? 'rotate(180deg)' : 'rotate(0deg)' }}
                aria-hidden="true"
              >
                expand_more
              </span>
            </div>
          </button>

          <div
            className={`grid transition-all duration-300 ease-in-out ${historyOpen ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0 pointer-events-none'
              }`}
          >
            <div className="overflow-hidden">
              <div className="mc-panel p-3 flex flex-col gap-2">
                {logs.length === 0 ? (
                  <p className="font-body text-body-sm text-on-surface-variant text-center py-1">
                    Aún no registraste tomas hoy
                  </p>
                ) : (
                  [...logs]
                    .map((log, originalIdx) => ({ ...log, originalIdx }))
                    .reverse()
                    .slice(0, 8)
                    .map((log) => (
                      <div
                        key={`${log.originalIdx}-${log.time}`}
                        className="flex items-center justify-between gap-2 py-1.5 border-b border-outline-variant/40 last:border-b-0"
                      >
                        <div className="flex items-center gap-2 min-w-0">
                          <span
                            className="material-symbols-outlined text-[16px] text-primary shrink-0"
                            aria-hidden="true"
                          >
                            {getVesselIcon(log.label)}
                          </span>
                          <span className="font-mono text-mono-sm text-on-surface truncate tabular-nums">
                            {log.time} • {log.label} +{log.ml} ml
                          </span>
                        </div>
                        <button
                          type="button"
                          aria-label="Eliminar toma"
                          onClick={() => removeLogAt(log.originalIdx)}
                          className="text-on-surface-variant hover:text-on-surface px-1.5 font-mono text-[14px]"
                        >
                          ×
                        </button>
                      </div>
                    ))
                )}
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Modal + OTRO (Personalizado) */}
      {showCustomModal && (
        <ModalPortal>
          <div
            role="dialog"
            aria-modal="true"
            className="fixed inset-0 w-screen h-screen z-[100] flex items-center justify-center bg-black/70 px-5"
          >
            <form
              onSubmit={handleAddCustom}
              className="mc-panel w-full max-w-[320px] p-5 flex flex-col gap-4 screen-anim-right"
            >
              <h2 className="font-pixel text-[14px] text-on-surface">Cantidad personalizada</h2>
              <label className="flex flex-col gap-1.5">
                <span className="font-body text-body-sm text-on-surface-variant">
                  Mililitros (ml)
                </span>
                <input
                  type="number"
                  min="10"
                  max="3000"
                  step="10"
                  autoFocus
                  value={customMl}
                  onChange={(e) => {
                    setCustomMl(e.target.value);
                    if (customError) setCustomError('');
                  }}
                  className="mc-input w-full px-3 py-2.5 font-mono text-mono-lg text-on-surface text-center"
                />
              </label>
              {customError && (
                <p className="font-body text-[12px] text-error bg-error/10 border border-error/40 px-2.5 py-1.5">
                  {customError}
                </p>
              )}
              <div className="grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() => setShowCustomModal(false)}
                  className="mc-btn py-2.5 font-pixel text-[10px] text-on-surface-variant"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="mc-btn mc-btn-primary py-2.5 font-pixel text-[10px]"
                >
                  AGREGAR
                </button>
              </div>
            </form>
          </div>
        </ModalPortal>
      )}

      {/* Modal de Cooldown suave (> 750 ml en 30 min) */}
      {rapidPending && (
        <ModalPortal>
          <div
            role="dialog"
            aria-modal="true"
            className="fixed inset-0 w-screen h-screen z-[100] flex items-center justify-center bg-black/75 px-4"
          >
            <div className="mc-panel w-full max-w-[350px] p-5 flex flex-col gap-3.5 screen-anim-right">
              <h2 className="font-pixel text-[13px] text-primary">
                💧 ¡Ey, más despacio!
              </h2>
              <p className="font-body text-body-sm text-on-surface leading-snug">
                Tu cuerpo absorbe mejor el agua de a poco. ¿Te lo tomaste recién o estás anotando algo de antes?
              </p>

              <div className="mc-panel-low p-3 flex flex-col gap-2">
                <span className="font-pixel text-[9px] text-on-surface-variant">
                  FUE DE ANTES (ELEGIR HORA)
                </span>
                <div className="grid grid-cols-3 gap-1.5">
                  {[1, 2, 3].map((hrs) => (
                    <button
                      key={hrs}
                      type="button"
                      onClick={() => {
                        const ts = Date.now() - hrs * 60 * 60 * 1000;
                        commitWater(rapidPending.ml, rapidPending.label, ts, false);
                        setRapidPending(null);
                      }}
                      className="mc-btn py-1.5 px-1 font-pixel text-[9px] text-primary"
                    >
                      Hace {hrs} h
                    </button>
                  ))}
                </div>
                <div className="flex items-center gap-2 mt-1">
                  <input
                    type="time"
                    value={rapidTime}
                    onChange={(e) => setRapidTime(e.target.value)}
                    className="mc-input flex-1 px-2 py-1.5 font-mono text-mono-sm text-on-surface"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      const [hh, mm] = (rapidTime || '12:00').split(':').map(Number);
                      const now = new Date();
                      const chosen = new Date(
                        now.getFullYear(),
                        now.getMonth(),
                        now.getDate(),
                        hh || 0,
                        mm || 0,
                      );
                      const ts = chosen.getTime() > now.getTime() ? now.getTime() : chosen.getTime();
                      commitWater(rapidPending.ml, rapidPending.label, ts, false);
                      setRapidPending(null);
                    }}
                    className="mc-btn mc-btn-primary px-3 py-1.5 font-pixel text-[9px]"
                  >
                    USAR HORA
                  </button>
                </div>
              </div>

              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setRapidPending(null)}
                  className="mc-btn flex-1 py-2 font-pixel text-[9px] text-on-surface-variant"
                >
                  CANCELAR
                </button>
                <button
                  type="button"
                  onClick={() => {
                    commitWater(rapidPending.ml, rapidPending.label, null, true);
                    setRapidPending(null);
                  }}
                  className="mc-btn flex-1 py-2 font-pixel text-[9px] text-secondary"
                >
                  SÍ, RECIÉN
                </button>
              </div>
            </div>
          </div>
        </ModalPortal>
      )}
      <StreakModal
        open={showStreakModal}
        onClose={() => setShowStreakModal(false)}
        store={store}
      />

      <FirstTimeIntroOverlay
        store={store}
        petAnchorRef={petAnchorRef}
        onIntroVisibilityChange={setIntroVis}
      />

      {showInicioGuide && guideStep === 0 && (
        <PixelGuideBubble
          targetRef={petSectionRef}
          step={1}
          totalSteps={3}
          title="Tu mascota"
          text="Para que tu mascota esté feliz y radiante, tomá agua durante el día. ¡También podés tocarla!"
          position="bottom"
          onNext={() => setGuideStep(1)}
          onSkip={finishInicioGuide}
        />
      )}
      {showInicioGuide && guideStep === 1 && (
        <PixelGuideBubble
          targetRef={presetsSectionRef}
          step={2}
          totalSteps={3}
          title="Envases rápidos"
          text="Tocá Vaso, Botella, Termo u Otro para sumar agua en un segundo. Podés cambiar sus ml en Ajustes."
          position="top"
          onNext={() => setGuideStep(2)}
          onSkip={finishInicioGuide}
        />
      )}
      {showInicioGuide && guideStep === 2 && (
        <PixelGuideBubble
          targetRef={streakRef}
          step={3}
          totalSteps={3}
          title="Tus rachas"
          text="Al llegar al 80% de tu meta asegurás tu racha diaria. Empezás con 2 escudos que salvan tu racha si un día fallás."
          position="bottom"
          onNext={finishInicioGuide}
          onSkip={finishInicioGuide}
        />
      )}
      <AdminPanelModal open={showAdminModal} onClose={() => setShowAdminModal(false)} />
    </>
  );
}

import { InteractivePet } from '../components/InteractivePet';
import { PixelWaterCircle } from '../components/PixelWaterCircle';
import { StreakBadge, PixelSwitch, ThemeToggleButton } from '../components/CommonUI';
import { triggerPixelWaterSplash } from '../utils/pixelWaterSplash';

const CIRCUMFERENCE = 590.62;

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

export function InicioScreen({ store }) {
  const {
    state,
    petDisplayName,
    effectiveGoalMl,
    currentMl,
    progressRatio,
    progressPercent,
    streakDays,
    addWater,
    undoLastWater,
    toggleHeat,
  } = store;

  let mood = 'steady';
  let moodText = `${petDisplayName} está contento. ¡Un par de sorbos más!`;
  if (progressPercent < 40) {
    mood = 'thirsty';
    moodText = `${petDisplayName} tiene un poco de sed. ¡Toma un vaso!`;
  } else if (progressPercent >= 100) {
    mood = 'radiant';
    moodText = `¡Meta cumplida! ${petDisplayName} está radiante hoy.`;
  } else if (progressPercent >= 80) {
    mood = 'radiant';
    moodText = '¡Racha asegurada! Vas por el 100%';
  }

  const isFloatingPet = ['moon', 'blackhole', 'star'].includes(state.petType);
  const isInWater = progressRatio >= 0.45;
  const shouldFloat = isFloatingPet || isInWater;
  const canUndo = state.todayHistoryStack.length > 0;

  const quickPresets = [
    { label: 'Vaso', ml: state.presetVaso, icon: 'local_drink' },
    { label: 'Botella', ml: state.presetBotella, icon: 'water_bottle' },
    { label: 'Termo', ml: state.presetTermo, icon: 'water_full' },
  ];

  const handleQuickAdd = (e, ml) => {
    triggerPixelWaterSplash(e);
    addWater(ml);
  };

  return (
    <>
      <header className="flex items-center justify-between gap-gutter-md">
        <div className="flex flex-col gap-0.5">
          <h1 className="font-pixel text-[19px] text-on-surface text-balance">
            ¡Hola, {state.userName}!
          </h1>
          <p className="font-body text-body-sm text-on-surface-variant tabular-nums">
            {formatSpanishDate(new Date())}
          </p>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <ThemeToggleButton isDark={store.effectiveIsDarkMode} onToggle={store.toggleTheme} />
          <StreakBadge days={streakDays} />
        </div>
      </header>

      <main className="flex flex-col items-center gap-gutter-xl">
        {/* Centro: Tanque cuadrado completo de agua pixelada + Mascota flotando */}
        <section
          aria-label="Progreso diario de hidratación"
          className="w-full mc-panel-low p-4 flex flex-col items-center gap-3"
        >
          <div className="relative w-full h-[232px] flex items-center justify-center border-[4px] border-surface-container-highest bg-surface-container-lowest overflow-hidden">
            <PixelWaterCircle progress={progressRatio} currentMl={currentMl} />

            <div className="relative z-20 flex flex-col items-center justify-center gap-1.5 text-center px-6">
              <div
                className="w-24 h-24 flex items-center justify-center transition-transform duration-500"
                style={{
                  transform: shouldFloat
                    ? `translateY(${Math.round((0.5 - progressRatio) * 14)}px)`
                    : 'translateY(8px)',
                }}
              >
                <InteractivePet
                  mood={mood}
                  petType={state.petType}
                  primaryHex={state.petPrimaryColor}
                  secondaryHex={state.petSecondaryColor}
                  humanOutfit={state.humanOutfit}
                  humanSkinHex={state.humanSkinColor}
                  humanGender={state.humanGender}
                  humanHairHex={state.humanHairColor}
                  underwater={isInWater}
                  animate={shouldFloat}
                />
              </div>

              <div className="inline-flex items-baseline gap-1 mt-1 px-3 py-1 bg-surface/85 border-2 border-outline-variant/80">
                <span className="font-mono text-mono-lg text-on-surface tabular-nums">
                  {(currentMl / 1000).toFixed(1)}
                </span>
                <span className="font-mono text-mono-sm text-on-surface-variant tabular-nums">
                  / {(effectiveGoalMl / 1000).toFixed(1)} L
                </span>
              </div>
            </div>
          </div>

          <p className="font-body text-body-md text-on-surface-variant text-center text-pretty">
            {moodText}
          </p>
        </section>

        {/* Registro rápido + Deshacer */}
        <section aria-label="Registro rápido de agua" className="w-full flex flex-col gap-gutter-md">
          <div className="flex items-center justify-between">
            <h2 className="font-pixel text-[13px] text-on-surface">Registro rápido</h2>

            <button
              type="button"
              disabled={!canUndo}
              onClick={undoLastWater}
              className={`mc-btn inline-flex items-center justify-center gap-1 text-on-surface-variant px-2.5 py-1.5 font-pixel text-[10px] ${!canUndo ? 'opacity-40 cursor-not-allowed' : ''
                }`}
            >
              <span className="material-symbols-outlined text-[15px]" aria-hidden="true">
                undo
              </span>
              <span>Deshacer</span>
            </button>
          </div>

          <div className="grid grid-cols-3 gap-2.5 items-stretch">
            {quickPresets.map((item) => (
              <button
                key={item.label}
                type="button"
                onClick={(e) => handleQuickAdd(e, item.ml)}
                className="mc-btn h-full flex flex-col items-center justify-center gap-1.5 px-2.5 py-3.5 text-center"
              >
                <span
                  className="material-symbols-outlined text-[22px] text-primary"
                  aria-hidden="true"
                >
                  {item.icon}
                </span>
                <span className="font-pixel text-[14px] text-primary tabular-nums">
                  +{item.ml} ml
                </span>
                <span className="font-body text-body-sm text-on-surface-variant">{item.label}</span>
              </button>
            ))}
          </div>
        </section>

        {/* Toggle rápido: Día caluroso / Entrené */}
        <section aria-label="Ajuste de meta por calor o ejercicio" className="w-full">
          <div className="mc-panel flex items-center justify-between gap-4 px-3.5 py-3 w-full">
            <div className="flex items-center gap-3">
              <span
                className="inline-flex items-center justify-center w-9 h-9 bg-surface-container-high border-2 border-outline-variant text-tertiary shrink-0"
                aria-hidden="true"
              >
                <span className="material-symbols-outlined text-title-md">wb_sunny</span>
              </span>
              <div className="flex flex-col">
                <span className="font-body text-body-md font-semibold text-on-surface">
                  Día caluroso / Entrené
                </span>
                <span className="font-body text-body-sm text-on-surface-variant">
                  Suma +500 ml extra a tu meta
                </span>
              </div>
            </div>

            <PixelSwitch checked={state.heatActiveToday} onChange={toggleHeat} />
          </div>
        </section>

        {/* Mini lista HOY con borde de 2px estilo bloques */}
        <section aria-label="Registros de hoy" className="w-full mc-panel p-3.5 flex flex-col gap-2">
          <div className="flex items-center justify-between">
            <span className="font-pixel text-[11px] text-on-surface">HOY</span>
            <span className="font-mono text-mono-sm text-on-surface-variant tabular-nums">
              {state.todayHistoryStack.length}{' '}
              {state.todayHistoryStack.length === 1 ? 'registro' : 'registros'}
            </span>
          </div>
          {state.todayHistoryStack.length === 0 ? (
            <p className="font-body text-body-sm text-on-surface-variant">
              Aún no sumaste agua hoy. ¡Toca un botón arriba!
            </p>
          ) : (
            <div className="flex flex-wrap gap-1.5">
              {state.todayHistoryStack
                .slice(-6)
                .reverse()
                .map((ml, idx) => (
                  <span
                    key={`${idx}-${ml}`}
                    className="px-2 py-1 bg-surface-container-lowest border-2 border-outline-variant font-mono text-mono-sm text-primary tabular-nums"
                  >
                    +{ml} ml
                  </span>
                ))}
            </div>
          )}
        </section>
      </main>
    </>
  );
}

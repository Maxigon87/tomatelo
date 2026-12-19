import { AxoSprite } from '../components/AxoSprite';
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
  } else if (progressPercent >= 80) {
    mood = 'radiant';
    moodText =
      progressPercent >= 100
        ? `¡Meta cumplida! ${petDisplayName} está radiante hoy.`
        : `¡${petDisplayName} está radiante! Ya casi llegas a tu meta.`;
  }

  const dashOffset = (CIRCUMFERENCE * (1 - progressRatio)).toFixed(2);
  const canUndo = state.todayHistoryStack.length > 0;

  const quickPresets = [
    { label: 'Vaso', ml: state.presetVaso, icon: 'local_drink' },
    { label: 'Botella', ml: state.presetBotella, icon: 'water_drop' },
    { label: 'Termo', ml: state.presetTermo, icon: 'local_cafe' },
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
          <ThemeToggleButton isDark={state.isDarkMode} onToggle={store.toggleTheme} />
          <StreakBadge days={streakDays} />
        </div>
      </header>

      <main className="flex flex-col items-center gap-gutter-xl">
        {/* Centro: Contador circular + Mascota Pixel Art personalizable */}
        <section
          aria-label="Progreso diario de hidratación"
          className="w-full mc-panel-low p-6 flex flex-col items-center gap-gutter-md"
        >
          <div className="relative w-[228px] h-[228px] flex items-center justify-center">
            <svg className="w-full h-full -rotate-90" viewBox="0 0 220 220" aria-hidden="true">
              <circle
                cx="110"
                cy="110"
                r="94"
                fill="none"
                stroke="currentColor"
                strokeWidth="14"
                className="text-surface-container-highest"
              />
              <circle
                cx="110"
                cy="110"
                r="94"
                fill="none"
                stroke="currentColor"
                strokeWidth="14"
                strokeLinecap="butt"
                strokeDasharray={CIRCUMFERENCE}
                strokeDashoffset={dashOffset}
                className="text-primary-container transition-all duration-ring-fill ease-ring-fill"
              />
            </svg>

            <div className="absolute inset-0 flex flex-col items-center justify-center gap-1 text-center px-6">
              <div className="w-20 h-20 flex items-center justify-center">
                <AxoSprite
                  mood={mood}
                  petType={state.petType}
                  primaryHex={state.petPrimaryColor}
                  secondaryHex={state.petSecondaryColor}
                  humanOutfit={state.humanOutfit}
                  humanSkinHex={state.humanSkinColor}
                />
              </div>

              <div className="flex items-baseline gap-1 mt-0.5">
                <span className="font-mono text-mono-lg text-on-surface tabular-nums">
                  {(currentMl / 1000).toFixed(1)}
                </span>
                <span className="font-mono text-mono-sm text-on-surface-variant tabular-nums">
                  / {(effectiveGoalMl / 1000).toFixed(1)} L
                </span>
              </div>

              <span className="inline-flex items-center bg-surface-container-high border border-outline-variant px-2.5 py-0.5 font-pixel text-[11px] text-primary tabular-nums">
                {progressPercent}%
              </span>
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
              className={`mc-btn inline-flex items-center justify-center gap-1 text-on-surface-variant px-2.5 py-1.5 font-pixel text-[10px] ${
                !canUndo ? 'opacity-40 cursor-not-allowed' : ''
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
                <span className="font-pixel text-[12px] text-primary tabular-nums">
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
      </main>
    </>
  );
}

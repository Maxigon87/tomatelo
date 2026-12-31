import { createPortal } from 'react-dom';
import { StreakBadgeIcon } from './StreakBadgeIcon';

const STREAK_TIERS = [
  {
    id: '3d',
    minDays: 3,
    shortLabel: '3D',
    name: 'Inicial',
    unlockedBorder: 'border-cyan-400/50 shadow-[0_0_8px_rgba(34,211,238,0.12)]',
    unlockedText: 'text-cyan-600 dark:text-cyan-300',
  },
  {
    id: '7d',
    minDays: 7,
    shortLabel: '7D',
    name: 'Bronce',
    unlockedBorder: 'border-amber-600/55 shadow-[0_0_8px_rgba(217,119,6,0.15)]',
    unlockedText: 'text-amber-600 dark:text-amber-400',
  },
  {
    id: '20d',
    minDays: 20,
    shortLabel: '20D',
    name: 'Plata',
    unlockedBorder: 'border-slate-400/55 shadow-[0_0_8px_rgba(226,232,240,0.14)]',
    unlockedText: 'text-slate-600 dark:text-slate-200',
  },
  {
    id: '30d',
    minDays: 30,
    shortLabel: '30D',
    name: 'Oro',
    unlockedBorder: 'border-yellow-500/60 shadow-[0_0_10px_rgba(250,204,21,0.18)]',
    unlockedText: 'text-yellow-600 dark:text-yellow-300',
  },
];

export function StreakModal({ open, onClose, store }) {
  if (!open) return null;
  const { streakDays, bestStreakDays, streakLives, savedDates } = store;

  let tierName = 'Inicial';
  let nextGoal = 10;
  if (streakDays >= 30) {
    tierName = 'Oro';
    nextGoal = null;
  } else if (streakDays >= 20) {
    tierName = 'Plata';
    nextGoal = 30;
  } else if (streakDays >= 10) {
    tierName = 'Bronce';
    nextGoal = 20;
  }

  const maxStreakReached = Math.max(Number(streakDays) || 0, Number(bestStreakDays) || 0);
  const currentTierId =
    streakDays >= 30
      ? '30d'
      : streakDays >= 20
        ? '20d'
        : streakDays >= 7
          ? '7d'
          : streakDays >= 3
            ? '3d'
            : null;

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      className="fixed inset-0 w-screen h-screen z-[100] flex items-center justify-center bg-black/75 px-5"
    >
      <div className="mc-panel w-full max-w-[340px] p-5 flex flex-col gap-4 screen-anim-right">
        <div className="flex items-center justify-between">
          <h2 className="font-pixel text-[15px] text-on-surface">
            Racha: {streakDays} {streakDays === 1 ? 'día' : 'días'}
          </h2>
          <span className="px-2 py-0.5 bg-secondary-container text-on-secondary-container font-pixel text-[10px] border border-secondary/40">
            {tierName}
          </span>
        </div>

        {store.hasGoodPaceToday && (
          <div className="px-2.5 py-1 bg-primary/15 border border-primary/40 text-primary font-pixel text-[9.5px] text-center">
            ✨ Buen ritmo constante hoy
          </div>
        )}

        <div className="mc-panel-low p-3 flex flex-col gap-2">
          <div className="flex items-center justify-between">
            <span className="font-body text-body-sm text-on-surface-variant">
              Escudos de agua
            </span>
            <span className="inline-flex items-center gap-1.5 font-mono text-mono-sm text-primary tabular-nums">
              {streakLives} / 5
              <svg
                viewBox="0 0 16 16"
                shapeRendering="crispEdges"
                aria-hidden="true"
                className="w-3.5 h-3.5 pixel-art shrink-0"
              >
                <rect x="3" y="2" width="10" height="6" fill="#083344" />
                <rect x="4" y="8" width="8" height="3" fill="#083344" />
                <rect x="6" y="11" width="4" height="2" fill="#083344" />
                <rect x="7" y="13" width="2" height="1" fill="#083344" />
                <rect x="4" y="3" width="8" height="5" fill="#22d3ee" />
                <rect x="5" y="8" width="6" height="2" fill="#38bdf8" />
                <rect x="7" y="10" width="2" height="2" fill="#0284c7" />
                <rect x="4" y="3" width="4" height="1" fill="#cffafe" />
                <rect x="4" y="4" width="1" height="3" fill="#e0f2fe" />
              </svg>
            </span>
          </div>
          <p className="font-body text-[11px] text-on-surface-variant">
            Si un día no llegas al 80%, se usa 1 escudo automáticamente para salvar tu racha.
          </p>
        </div>

        {/* Fila horizontal compacta con los 4 rangos de racha */}
        <div
          aria-label="Rangos de racha"
          className="grid grid-cols-4 gap-2"
        >
          {STREAK_TIERS.map((t) => {
            const unlocked = maxStreakReached >= t.minDays;
            const isCurrent = currentTierId === t.id;

            let cardStyle = 'border-outline-variant/30 bg-surface-container-low/40';
            if (isCurrent) {
              cardStyle =
                'border-cyan-400 ring-1 ring-violet-500/45 bg-surface-container-high/80 shadow-[0_0_12px_rgba(34,211,238,0.2)]';
            } else if (unlocked) {
              cardStyle = `bg-surface-container-low/80 ${t.unlockedBorder}`;
            }

            return (
              <div
                key={t.id}
                title={`${t.minDays} días (${t.name})`}
                className={`relative flex flex-col items-center justify-center gap-1 py-2 px-1 border transition-all duration-200 ${cardStyle}`}
              >
                <StreakBadgeIcon tier={t.id} unlocked={unlocked} className="w-6 h-6" />
                <span
                  className={`font-pixel text-[10px] leading-none tabular-nums ${isCurrent
                      ? 'text-primary'
                      : unlocked
                        ? t.unlockedText
                        : 'text-on-surface-variant/40'
                    }`}
                >
                  {t.shortLabel}
                </span>
                <span
                  className={`font-body text-[9px] leading-none truncate max-w-full ${unlocked ? 'text-on-surface-variant' : 'text-on-surface-variant/35'
                    }`}
                >
                  {t.name}
                </span>
              </div>
            );
          })}
        </div>

        <div className="grid grid-cols-2 gap-2 text-center">
          <div className="mc-panel-low p-2.5">
            <div className="font-body text-[11px] text-on-surface-variant">Mejor racha</div>
            <div className="font-pixel text-[13px] text-tertiary mt-1">
              {bestStreakDays} d
            </div>
          </div>
          <div className="mc-panel-low p-2.5">
            <div className="font-body text-[11px] text-on-surface-variant">Próximo nivel</div>
            <div className="font-pixel text-[13px] text-primary mt-1">
              {nextGoal ? `${nextGoal - streakDays} d` : '¡Máximo!'}
            </div>
          </div>
        </div>

        {savedDates.length > 0 && (
          <p className="font-body text-[11px] text-on-surface-variant text-center">
            Días salvados con escudo: {savedDates.length}
          </p>
        )}

        <button
          type="button"
          onClick={onClose}
          className="mc-btn mc-btn-primary py-2.5 font-pixel text-[11px]"
        >
          ENTENDIDO
        </button>
      </div>
    </div>,
    document.body
  );
}


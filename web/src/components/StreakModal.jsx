import { createPortal } from 'react-dom';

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

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 px-5"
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

        <div className="mc-panel-low p-3 flex flex-col gap-2">
          <div className="flex items-center justify-between">
            <span className="font-body text-body-sm text-on-surface-variant">
              Escudos de agua
            </span>
            <span className="font-mono text-mono-sm text-primary">
              {streakLives} / 3 🛡️
            </span>
          </div>
          <p className="font-body text-[11px] text-on-surface-variant">
            Si un día no llegas al 80%, se usa 1 escudo automáticamente para salvar tu racha.
          </p>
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


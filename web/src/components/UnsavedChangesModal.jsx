import ModalPortal from './ModalPortal';

export function UnsavedChangesModal({ open, onCancel, onDiscard }) {
  if (!open) return null;

  return (
    <ModalPortal>
      <div
        role="dialog"
        aria-modal="true"
        className="fixed inset-0 w-screen h-screen z-[100] flex items-center justify-center bg-black/70 px-5"
      >
      <div className="mc-panel w-full max-w-[330px] p-5 flex flex-col gap-4 screen-anim-right">
        <div className="flex flex-col gap-1.5">
          <h2 className="font-pixel text-[14px] text-on-surface">
            ¿Salir sin guardar?
          </h2>
          <p className="font-body text-body-sm text-on-surface-variant">
            Tienes cambios sin guardar. Si sales ahora se perderán.
          </p>
        </div>

        <div className="grid grid-cols-2 gap-2.5 pt-1">
          <button
            type="button"
            onClick={onCancel}
            className="mc-btn mc-btn-primary py-2.5 font-pixel text-[10px]"
          >
            Seguir editando
          </button>
          <button
            type="button"
            onClick={onDiscard}
            className="mc-btn py-2.5 font-pixel text-[10px] text-secondary"
          >
            Descartar
          </button>
        </div>
      </div>
      </div>
    </ModalPortal>
  );
}


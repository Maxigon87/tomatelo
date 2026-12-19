import { useState, useMemo } from 'react';
import { UnsavedChangesModal } from '../components/UnsavedChangesModal';

export function WaterCalcScreen({ store, onBack }) {
  const { state, updateField } = store;

  const [weight, setWeight] = useState(state.weightKg);
  const [height, setHeight] = useState(state.heightCm);
  const [activity, setActivity] = useState(state.activityBonus);
  const [vaso, setVaso] = useState(state.presetVaso);
  const [botella, setBotella] = useState(state.presetBotella);
  const [termo, setTermo] = useState(state.presetTermo);
  const [savedMsg, setSavedMsg] = useState(false);
  const [showUnsavedModal, setShowUnsavedModal] = useState(false);

  const previewGoalMl = useMemo(() => {
    const w = Math.max(30, Number(weight) || 68);
    const h = Math.max(120, Number(height) || 172);
    const raw = Math.round((w * 32 + (h - 150) * 2 + (Number(activity) || 0)) / 50) * 50;
    return Math.max(1500, raw);
  }, [weight, height, activity]);

  const hasChanges =
    Number(weight) !== Number(state.weightKg) ||
    Number(height) !== Number(state.heightCm) ||
    Number(activity) !== Number(state.activityBonus) ||
    Number(vaso) !== Number(state.presetVaso) ||
    Number(botella) !== Number(state.presetBotella) ||
    Number(termo) !== Number(state.presetTermo);

  const handleBack = () => {
    if (!hasChanges) {
      onBack();
      return;
    }
    setShowUnsavedModal(true);
  };

  const handleSave = () => {
    updateField({
      weightKg: Math.max(30, Number(weight) || 68),
      heightCm: Math.max(120, Number(height) || 172),
      activityBonus: Number(activity) || 0,
      presetVaso: Math.max(50, Number(vaso) || 250),
      presetBotella: Math.max(50, Number(botella) || 500),
      presetTermo: Math.max(50, Number(termo) || 750),
    });
    setSavedMsg(true);
  };

  const activityOptions = [
    { label: 'Ligera', bonus: 0 },
    { label: 'Moderada', bonus: 300 },
    { label: 'Intensa', bonus: 600 },
  ];

  return (
    <>
      <header className="flex items-center gap-gutter-md">
        <button
          type="button"
          onClick={handleBack}
          aria-label="Volver a Configuración"
          className="mc-btn inline-flex items-center justify-center w-10 h-10 text-on-surface shrink-0"
        >
          <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
            arrow_back
          </span>
        </button>
        <div className="flex flex-col gap-0.5">
          <h1 className="font-pixel text-[19px] text-on-surface text-balance">
            Calcular agua
          </h1>
          <p className="font-body text-body-sm text-on-surface-variant">
            Calculadora de meta y botones rápidos
          </p>
        </div>
      </header>

      <main className="flex flex-col gap-gutter-xl">
        <article className="mc-panel-cyan p-5 flex items-center justify-between gap-4">
          <div className="flex flex-col gap-0.5">
            <span className="font-body text-body-sm text-on-surface-variant">
              Meta diaria recomendada
            </span>
            <span className="font-pixel text-[22px] text-primary tabular-nums">
              {previewGoalMl.toLocaleString('en-US')} ml
            </span>
          </div>
          <span className="inline-flex items-center bg-primary-container/18 border border-primary text-primary px-2.5 py-1 font-pixel text-[11px] tabular-nums">
            {(previewGoalMl / 1000).toFixed(1)} L
          </span>
        </article>

        <section
          aria-label="Calculadora de hidratación"
          className="mc-panel p-5 flex flex-col gap-gutter-lg"
        >
          <h2 className="font-pixel text-[13px] text-on-surface">Calculadora de meta</h2>

          <div className="grid grid-cols-2 gap-gutter-md">
            <label className="flex flex-col gap-1.5">
              <span className="font-label text-body-md text-on-surface">Peso (kg)</span>
              <input
                type="number"
                min="30"
                max="220"
                value={weight}
                onChange={(e) => {
                  setWeight(e.target.value);
                  setSavedMsg(false);
                }}
                className="mc-input w-full px-3 py-2.5 font-mono text-mono-md text-on-surface tabular-nums"
              />
            </label>

            <label className="flex flex-col gap-1.5">
              <span className="font-label text-body-md text-on-surface">Altura (cm)</span>
              <input
                type="number"
                min="120"
                max="230"
                value={height}
                onChange={(e) => {
                  setHeight(e.target.value);
                  setSavedMsg(false);
                }}
                className="mc-input w-full px-3 py-2.5 font-mono text-mono-md text-on-surface tabular-nums"
              />
            </label>
          </div>

          <div className="flex flex-col gap-2">
            <span className="font-label text-body-md text-on-surface">Nivel de actividad</span>
            <div className="grid grid-cols-3 gap-2" role="radiogroup" aria-label="Nivel de actividad">
              {activityOptions.map((opt) => {
                const active = Number(activity) === opt.bonus;
                return (
                  <button
                    key={opt.label}
                    type="button"
                    aria-pressed={active}
                    onClick={() => {
                      setActivity(opt.bonus);
                      setSavedMsg(false);
                    }}
                    className={`mc-btn py-2 px-2 font-pixel text-[10px] ${
                      active ? 'mc-btn-primary' : 'text-on-surface-variant'
                    }`}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>
          </div>
        </section>

        <section
          aria-label="Tamaños de botones rápidos"
          className="mc-panel p-5 flex flex-col gap-gutter-lg"
        >
          <div className="flex flex-col gap-0.5">
            <h2 className="font-pixel text-[13px] text-on-surface">Botones rápidos (ml)</h2>
            <p className="font-body text-body-sm text-on-surface-variant">
              Personaliza el volumen de tus 3 accesos directos
            </p>
          </div>

          <div className="grid grid-cols-3 gap-2.5">
            <label className="flex flex-col gap-1.5">
              <span className="font-body text-body-sm text-on-surface-variant">Vaso</span>
              <input
                type="number"
                step="50"
                min="50"
                value={vaso}
                onChange={(e) => {
                  setVaso(e.target.value);
                  setSavedMsg(false);
                }}
                className="mc-input w-full px-2.5 py-2 font-mono text-mono-sm text-on-surface tabular-nums"
              />
            </label>

            <label className="flex flex-col gap-1.5">
              <span className="font-body text-body-sm text-on-surface-variant">Botella</span>
              <input
                type="number"
                step="50"
                min="50"
                value={botella}
                onChange={(e) => {
                  setBotella(e.target.value);
                  setSavedMsg(false);
                }}
                className="mc-input w-full px-2.5 py-2 font-mono text-mono-sm text-on-surface tabular-nums"
              />
            </label>

            <label className="flex flex-col gap-1.5">
              <span className="font-body text-body-sm text-on-surface-variant">Termo</span>
              <input
                type="number"
                step="50"
                min="50"
                value={termo}
                onChange={(e) => {
                  setTermo(e.target.value);
                  setSavedMsg(false);
                }}
                className="mc-input w-full px-2.5 py-2 font-mono text-mono-sm text-on-surface tabular-nums"
              />
            </label>
          </div>
        </section>

        {savedMsg && !hasChanges && (
          <p className="text-center font-body text-body-sm text-success">
            Cambios guardados en la nube.
          </p>
        )}

        {hasChanges && (
          <button
            type="button"
            onClick={handleSave}
            className="mc-btn mc-btn-primary py-3 font-pixel text-[11px]"
          >
            GUARDAR CAMBIOS
          </button>
        )}
      </main>

      <UnsavedChangesModal
        open={showUnsavedModal}
        onCancel={() => setShowUnsavedModal(false)}
        onDiscard={onBack}
      />
    </>
  );
}

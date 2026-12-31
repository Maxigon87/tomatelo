import { useState, useMemo } from 'react';
import { UnsavedChangesModal } from '../components/UnsavedChangesModal';
import { calculateWaterGoalMl } from '../hooks/useAxoStore';

export function WaterCalcScreen({ store, onBack }) {
  const { state, updateField } = store;

  const [weight, setWeight] = useState(state.weightKg);
  const [height, setHeight] = useState(state.heightCm);
  const [sex, setSex] = useState(state.userSex || state.humanGender || 'male');
  const [activity, setActivity] = useState(state.activityBonus);
  const [climate, setClimate] = useState(state.climateMode || 'normal');
  const [climateAuto, setClimateAuto] = useState(state.climateAuto !== false);
  const [customGoalMl, setCustomGoalMl] = useState(
    Number.isFinite(Number(state.customGoalMl)) && Number(state.customGoalMl) >= 1000
      ? Math.round(Number(state.customGoalMl) / 100) * 100
      : null
  );
  const [vaso, setVaso] = useState(state.presetVaso);
  const [botella, setBotella] = useState(state.presetBotella);
  const [termo, setTermo] = useState(state.presetTermo);
  const [savedMsg, setSavedMsg] = useState(false);
  const [vesselErrors, setVesselErrors] = useState({ vaso: '', botella: '', termo: '' });
  const [showUnsavedModal, setShowUnsavedModal] = useState(false);

  const recommendedGoalMl = useMemo(() => {
    return calculateWaterGoalMl({
      weightKg: weight,
      heightCm: height,
      sex,
      activityBonus: activity,
      isHeat: climate === 'heat',
    });
  }, [weight, height, sex, activity, climate]);

  const previewGoalMl =
    customGoalMl !== null && customGoalMl >= 1000 ? customGoalMl : recommendedGoalMl;

  const storedCustom =
    Number.isFinite(Number(state.customGoalMl)) && Number(state.customGoalMl) >= 1000
      ? Math.round(Number(state.customGoalMl) / 100) * 100
      : null;

  const hasChanges =
    Number(weight) !== Number(state.weightKg) ||
    Number(height) !== Number(state.heightCm) ||
    sex !== (state.userSex || state.humanGender || 'male') ||
    Number(activity) !== Number(state.activityBonus) ||
    climate !== (state.climateMode || 'normal') ||
    climateAuto !== (state.climateAuto !== false) ||
    customGoalMl !== storedCustom ||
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
    const v = Number(vaso) || 250;
    const b = Number(botella) || 500;
    const t = Number(termo) || 750;
    const errors = {
      vaso: v > 1000 ? '¡Eso ya es una pecera, no un vaso! Máx 1000 ml.' : '',
      botella: b > 3000 ? '¿Más de 3 L? ¡Ni que fuera un bidón! Máx 3000 ml.' : '',
      termo: t > 3000 ? '¡No entra tanta agua en un termo! Máx 3000 ml.' : '',
    };
    setVesselErrors(errors);
    if (errors.vaso || errors.botella || errors.termo) {
      return;
    }
    updateField({
      weightKg: Math.max(30, Number(weight) || 68),
      heightCm: Math.max(120, Number(height) || 172),
      userSex: sex,
      activityBonus: Number(activity) || 0,
      climateMode: climate,
      climateAuto,
      customGoalMl:
        customGoalMl !== null && customGoalMl >= 1000
          ? Math.max(1000, Math.min(6000, Math.round(customGoalMl / 100) * 100))
          : null,
      presetVaso: Math.max(50, Math.min(1000, v)),
      presetBotella: Math.max(50, Math.min(3000, b)),
      presetTermo: Math.max(50, Math.min(3000, t)),
    });
    setSavedMsg(true);
  };

  const activityOptions = [
    { label: 'Ligera', bonus: 0 },
    { label: 'Moderada', bonus: 300 },
    { label: 'Intensa', bonus: 600 },
  ];

  const adjustManualGoal = (deltaMl) => {
    const next = Math.max(1000, Math.min(6000, previewGoalMl + deltaMl));
    setCustomGoalMl(Math.round(next / 100) * 100);
    setSavedMsg(false);
  };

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
            Meta diaria realista y botones rápidos
          </p>
        </div>
      </header>

      <main className="flex flex-col gap-gutter-xl">
        <article className="mc-panel-cyan p-5 flex items-center justify-between gap-4">
          <div className="flex flex-col gap-0.5">
            <span className="font-body text-body-sm text-on-surface-variant">
              {customGoalMl !== null ? 'Meta diaria manual activa' : 'Meta diaria recomendada'}
            </span>
            <span className="font-pixel text-[22px] text-primary tabular-nums">
              {(previewGoalMl / 1000).toFixed(1)} L
            </span>
            <span className="font-body text-[11px] text-on-surface-variant tabular-nums">
              {customGoalMl !== null
                ? `${previewGoalMl.toLocaleString('en-US')} ml · Sugerida: ${(recommendedGoalMl / 1000).toFixed(1)} L`
                : `${previewGoalMl.toLocaleString('en-US')} ml · 80% asegura tu racha`}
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
            <span className="font-label text-body-md text-on-surface">Sexo biológico</span>
            <div className="grid grid-cols-2 gap-2" role="radiogroup" aria-label="Sexo biológico">
              {[
                { id: 'female', label: 'Mujer' },
                { id: 'male', label: 'Hombre' },
              ].map((opt) => {
                const active = sex === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => {
                      setSex(opt.id);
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

          <div className="flex flex-col gap-2">
            <span className="font-label text-body-md text-on-surface">Clima habitual</span>
            <div className="grid grid-cols-3 gap-2" role="radiogroup" aria-label="Clima habitual">
              {[
                { id: 'auto', label: 'Auto (Clima)' },
                { id: 'normal', label: 'Normal' },
                { id: 'heat', label: 'Verano / Calor' },
              ].map((opt) => {
                const active =
                  opt.id === 'auto'
                    ? climateAuto
                    : !climateAuto && climate === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => {
                      if (opt.id === 'auto') {
                        setClimateAuto(true);
                      } else {
                        setClimateAuto(false);
                        setClimate(opt.id);
                      }
                      setSavedMsg(false);
                    }}
                    className={`mc-btn py-2 px-1.5 font-pixel text-[9px] ${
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
          aria-label="Ajuste manual de meta diaria"
          className="mc-panel p-5 flex flex-col gap-3"
        >
          <div className="flex items-center justify-between gap-2">
            <h2 className="font-pixel text-[13px] text-on-surface">Meta manual (opcional)</h2>
            {customGoalMl !== null && (
              <button
                type="button"
                onClick={() => {
                  setCustomGoalMl(null);
                  setSavedMsg(false);
                }}
                className="font-body text-[11px] font-bold text-primary hover:underline cursor-pointer"
              >
                Usar sugerida ({(recommendedGoalMl / 1000).toFixed(1)} L)
              </button>
            )}
          </div>
          <p className="font-body text-body-sm text-on-surface-variant">
            Ajusta tu meta en pasos limpios de 0.1 L (100 ml).
          </p>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => adjustManualGoal(-100)}
              className="mc-btn px-3 py-2.5 font-pixel text-[10px] text-secondary shrink-0"
            >
              -0.1 L
            </button>
            <div
              className={`flex-1 py-2 px-2 text-center bg-surface-container-lowest border-2 font-mono text-mono-sm font-bold text-on-surface tabular-nums ${
                customGoalMl !== null ? 'border-primary' : 'border-outline-variant'
              }`}
            >
              {(previewGoalMl / 1000).toFixed(1)} L ({previewGoalMl.toLocaleString('en-US')} ml)
            </div>
            <button
              type="button"
              onClick={() => adjustManualGoal(100)}
              className="mc-btn px-3 py-2.5 font-pixel text-[10px] text-primary shrink-0"
            >
              +0.1 L
            </button>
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
                  if (vesselErrors.vaso) setVesselErrors((prev) => ({ ...prev, vaso: '' }));
                }}
                className="mc-input w-full px-2.5 py-2 font-mono text-mono-sm text-on-surface tabular-nums"
              />
              {vesselErrors.vaso && (
                <span className="font-body text-[11px] leading-tight text-error">
                  {vesselErrors.vaso}
                </span>
              )}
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
                  if (vesselErrors.botella) setVesselErrors((prev) => ({ ...prev, botella: '' }));
                }}
                className="mc-input w-full px-2.5 py-2 font-mono text-mono-sm text-on-surface tabular-nums"
              />
              {vesselErrors.botella && (
                <span className="font-body text-[11px] leading-tight text-error">
                  {vesselErrors.botella}
                </span>
              )}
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
                  if (vesselErrors.termo) setVesselErrors((prev) => ({ ...prev, termo: '' }));
                }}
                className="mc-input w-full px-2.5 py-2 font-mono text-mono-sm text-on-surface tabular-nums"
              />
              {vesselErrors.termo && (
                <span className="font-body text-[11px] leading-tight text-error">
                  {vesselErrors.termo}
                </span>
              )}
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

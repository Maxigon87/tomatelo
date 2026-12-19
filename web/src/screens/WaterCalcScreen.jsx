export function WaterCalcScreen({ store, onBack }) {
  const { state, baseGoalMl, updateField } = store;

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
          onClick={onBack}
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
              {baseGoalMl.toLocaleString('en-US')} ml
            </span>
          </div>
          <span className="inline-flex items-center bg-primary-container/18 border border-primary text-primary px-2.5 py-1 font-pixel text-[11px] tabular-nums">
            {(baseGoalMl / 1000).toFixed(1)} L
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
                value={state.weightKg}
                onChange={(e) =>
                  updateField({ weightKg: e.target.value === '' ? '' : Number(e.target.value) })
                }
                className="mc-input w-full px-3 py-2.5 font-mono text-mono-md text-on-surface tabular-nums"
              />
            </label>

            <label className="flex flex-col gap-1.5">
              <span className="font-label text-body-md text-on-surface">Altura (cm)</span>
              <input
                type="number"
                min="120"
                max="230"
                value={state.heightCm}
                onChange={(e) =>
                  updateField({ heightCm: e.target.value === '' ? '' : Number(e.target.value) })
                }
                className="mc-input w-full px-3 py-2.5 font-mono text-mono-md text-on-surface tabular-nums"
              />
            </label>
          </div>

          <div className="flex flex-col gap-2">
            <span className="font-label text-body-md text-on-surface">Nivel de actividad</span>
            <div className="grid grid-cols-3 gap-2" role="radiogroup" aria-label="Nivel de actividad">
              {activityOptions.map((opt) => {
                const active = state.activityBonus === opt.bonus;
                return (
                  <button
                    key={opt.label}
                    type="button"
                    aria-pressed={active}
                    onClick={() => updateField({ activityBonus: opt.bonus })}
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
                value={state.presetVaso}
                onChange={(e) =>
                  updateField({
                    presetVaso: e.target.value === '' ? '' : Math.max(50, Number(e.target.value)),
                  })
                }
                className="mc-input w-full px-2.5 py-2 font-mono text-mono-sm text-on-surface tabular-nums"
              />
            </label>

            <label className="flex flex-col gap-1.5">
              <span className="font-body text-body-sm text-on-surface-variant">Botella</span>
              <input
                type="number"
                step="50"
                min="50"
                value={state.presetBotella}
                onChange={(e) =>
                  updateField({
                    presetBotella:
                      e.target.value === '' ? '' : Math.max(50, Number(e.target.value)),
                  })
                }
                className="mc-input w-full px-2.5 py-2 font-mono text-mono-sm text-on-surface tabular-nums"
              />
            </label>

            <label className="flex flex-col gap-1.5">
              <span className="font-body text-body-sm text-on-surface-variant">Termo</span>
              <input
                type="number"
                step="50"
                min="50"
                value={state.presetTermo}
                onChange={(e) =>
                  updateField({
                    presetTermo: e.target.value === '' ? '' : Math.max(50, Number(e.target.value)),
                  })
                }
                className="mc-input w-full px-2.5 py-2 font-mono text-mono-sm text-on-surface tabular-nums"
              />
            </label>
          </div>
        </section>
      </main>
    </>
  );
}


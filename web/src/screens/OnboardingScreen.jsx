import { useState } from 'react';
import { AxoSprite } from '../components/AxoSprite';

const FREQ_OPTIONS = ['Cada 1 h', 'Cada 2 h', 'Cada 3 h', 'Si falta agua'];

export function OnboardingScreen({ store }) {
  const { state, completeOnboarding } = store;
  const [step, setStep] = useState(0); // 0: peso, 1: altura, 2: sueño, 3: frecuencia
  const [weightKg, setWeightKg] = useState(state.weightKg || 68);
  const [heightCm, setHeightCm] = useState(state.heightCm || 172);
  const [wakeTime, setWakeTime] = useState(state.wakeTime || '07:30');
  const [sleepTime, setSleepTime] = useState(state.sleepTime || '23:00');
  const [reminderFrequency, setReminderFrequency] = useState(
    state.reminderFrequency || 'Cada 2 h'
  );

  const handleNext = () => {
    if (step < 3) {
      setStep(step + 1);
    } else {
      completeOnboarding({
        weightKg,
        heightCm,
        wakeTime,
        sleepTime,
        reminderFrequency,
      });
    }
  };

  return (
    <div className="min-h-screen w-full max-w-[390px] mx-auto flex flex-col justify-center px-page-margin py-10 gap-5">
      <div className="flex flex-col items-center gap-2 text-center">
        <div className="w-16 h-16">
          <AxoSprite
            mood="radiant"
            petType={state.petType}
            primaryHex={state.petPrimaryColor}
            secondaryHex={state.petSecondaryColor}
          />
        </div>
        <span className="font-pixel text-[11px] text-primary">
          PASO {step + 1} DE 4
        </span>
        <div className="w-full grid grid-cols-4 gap-1.5 mt-1">
          {[0, 1, 2, 3].map((i) => (
            <div
              key={i}
              className={`h-2 border border-surface-dim ${
                i <= step ? 'bg-primary-container' : 'bg-surface-container-high'
              }`}
            />
          ))}
        </div>
      </div>

      <div key={step} className="mc-panel p-5 flex flex-col gap-5 screen-anim-right">
        {step === 0 && (
          <>
            <div className="flex flex-col gap-1">
              <h1 className="font-pixel text-[16px] text-on-surface">
                ¿Cuánto pesas?
              </h1>
              <p className="font-body text-body-sm text-on-surface-variant">
                Lo usamos para calcular tu meta diaria de agua.
              </p>
            </div>
            <label className="flex flex-col gap-1.5">
              <span className="font-label text-body-sm text-on-surface-variant">
                Peso (kg)
              </span>
              <input
                type="number"
                min="30"
                max="220"
                value={weightKg}
                onChange={(e) => setWeightKg(e.target.value)}
                className="mc-input w-full px-3 py-3 font-mono text-mono-lg text-on-surface text-center"
              />
            </label>
          </>
        )}

        {step === 1 && (
          <>
            <div className="flex flex-col gap-1">
              <h1 className="font-pixel text-[16px] text-on-surface">
                ¿Cuál es tu altura?
              </h1>
              <p className="font-body text-body-sm text-on-surface-variant">
                Ajustamos el cálculo a tu estatura en centímetros.
              </p>
            </div>
            <label className="flex flex-col gap-1.5">
              <span className="font-label text-body-sm text-on-surface-variant">
                Altura (cm)
              </span>
              <input
                type="number"
                min="120"
                max="230"
                value={heightCm}
                onChange={(e) => setHeightCm(e.target.value)}
                className="mc-input w-full px-3 py-3 font-mono text-mono-lg text-on-surface text-center"
              />
            </label>
          </>
        )}

        {step === 2 && (
          <>
            <div className="flex flex-col gap-1">
              <h1 className="font-pixel text-[16px] text-on-surface">
                Horarios de sueño
              </h1>
              <p className="font-body text-body-sm text-on-surface-variant">
                No te enviaremos avisos mientras duermes.
              </p>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <label className="flex flex-col gap-1.5">
                <span className="font-label text-body-sm text-on-surface">
                  Despertar
                </span>
                <input
                  type="time"
                  value={wakeTime}
                  onChange={(e) => setWakeTime(e.target.value)}
                  className="mc-input w-full px-3 py-2.5 font-mono text-mono-sm text-on-surface"
                />
              </label>
              <label className="flex flex-col gap-1.5">
                <span className="font-label text-body-sm text-on-surface">
                  Dormir
                </span>
                <input
                  type="time"
                  value={sleepTime}
                  onChange={(e) => setSleepTime(e.target.value)}
                  className="mc-input w-full px-3 py-2.5 font-mono text-mono-sm text-on-surface"
                />
              </label>
            </div>
          </>
        )}

        {step === 3 && (
          <>
            <div className="flex flex-col gap-1">
              <h1 className="font-pixel text-[16px] text-on-surface">
                ¿Cada cuánto te avisamos?
              </h1>
              <p className="font-body text-body-sm text-on-surface-variant">
                Elige la frecuencia de tus recordatorios.
              </p>
            </div>
            <div className="grid grid-cols-2 gap-2.5">
              {FREQ_OPTIONS.map((freq) => {
                const active = reminderFrequency === freq;
                return (
                  <button
                    key={freq}
                    type="button"
                    onClick={() => setReminderFrequency(freq)}
                    className={`mc-btn py-3 px-2 font-pixel text-[10px] ${
                      active ? 'mc-btn-primary' : 'text-on-surface-variant'
                    }`}
                  >
                    {freq}
                  </button>
                );
              })}
            </div>
          </>
        )}

        <div className="flex gap-2.5 pt-2">
          {step > 0 && (
            <button
              type="button"
              onClick={() => setStep(step - 1)}
              className="mc-btn px-4 py-3 font-pixel text-[11px] text-on-surface"
            >
              Atrás
            </button>
          )}
          <button
            type="button"
            onClick={handleNext}
            className="mc-btn mc-btn-primary flex-1 py-3 font-pixel text-[11px]"
          >
            {step < 3 ? 'SIGUIENTE' : '¡EMPEZAR!'}
          </button>
        </div>
      </div>
    </div>
  );
}


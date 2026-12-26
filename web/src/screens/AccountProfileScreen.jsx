import { useState } from 'react';
import { hasLocalPushSubscription, syncReminderSettingsToFirestore } from '../utils/webPush';

export function AccountProfileScreen({ store, onBack }) {
  const { state, accountEmail, updateField, recoverPassword, signOut } = store;

  const [nameInput, setNameInput] = useState(state.userName || '');
  const [nameFeedback, setNameFeedback] = useState(null);
  const [recoverFeedback, setRecoverFeedback] = useState(null);
  const [sendingRecover, setSendingRecover] = useState(false);

  const [themeAuto, setThemeAuto] = useState(Boolean(state.themeAutoMode));
  const [darkStart, setDarkStart] = useState(state.darkStartTime || '20:00');
  const [darkEnd, setDarkEnd] = useState(state.darkEndTime || '07:00');
  const [themeSaved, setThemeSaved] = useState(false);

  const handleSaveName = (e) => {
    e.preventDefault();
    const trimmed = nameInput.trim();
    if (!trimmed) {
      setNameFeedback({ ok: false, text: 'Escribe un nombre válido.' });
      return;
    }
    updateField({ userName: trimmed });
    const hasCustomPetName = Boolean((state.petName || '').trim());
    if (
      state.petType === 'human' &&
      !hasCustomPetName &&
      accountEmail &&
      (state.remindersEnabled || hasLocalPushSubscription())
    ) {
      syncReminderSettingsToFirestore({
        email: accountEmail,
        remindersEnabled: Boolean(state.remindersEnabled),
        wakeTime: state.wakeTime,
        sleepTime: state.sleepTime,
        reminderFrequency: state.reminderFrequency,
        petName: trimmed,
        petType: state.petType,
      }).catch(() => {});
    }
    setNameFeedback({ ok: true, text: 'Nombre actualizado.' });
  };

  const handleSendRecover = async () => {
    setSendingRecover(true);
    setRecoverFeedback(null);
    const res = await recoverPassword(accountEmail);
    setSendingRecover(false);
    setRecoverFeedback(res);
  };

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
          <h1 className="font-pixel text-[19px] text-on-surface text-balance">Perfil</h1>
          <p className="font-body text-body-sm text-on-surface-variant">
            Tu nombre, contraseña y sesión
          </p>
        </div>
      </header>

      <main className="flex flex-col gap-gutter-xl">
        {/* Nombre visible en el inicio */}
        <form onSubmit={handleSaveName} className="mc-panel p-5 flex flex-col gap-3">
          <h2 className="font-pixel text-[13px] text-on-surface">Nombre en el inicio</h2>
          <input
            type="text"
            placeholder="Tu nombre"
            value={nameInput}
            onChange={(e) => setNameInput(e.target.value)}
            className="mc-input w-full px-3 py-2.5 font-body text-body-md text-on-surface"
          />
          {nameFeedback && (
            <span
              className={`font-body text-body-sm ${nameFeedback.ok ? 'text-success' : 'text-error'
                }`}
            >
              {nameFeedback.text}
            </span>
          )}
          <button
            type="submit"
            className="mc-btn mc-btn-primary py-2.5 font-pixel text-[11px]"
          >
            GUARDAR NOMBRE
          </button>
        </form>

        {/* Modo oscuro: Automático o Manual */}
        <div className="mc-panel p-5 flex flex-col gap-3">
          <div className="flex flex-col gap-0.5">
            <h2 className="font-pixel text-[13px] text-on-surface">Modo oscuro</h2>
            <p className="font-body text-body-sm text-on-surface-variant">
              {themeAuto
                ? 'Automático según horario (el botón de Inicio dura hasta mañana)'
                : 'Manual: solo cambia cuando tocas el botón'}
            </p>
          </div>
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => {
                setThemeAuto(false);
                setThemeSaved(false);
              }}
              className={`mc-btn py-2 font-pixel text-[10px] ${
                !themeAuto ? 'mc-btn-primary' : 'text-on-surface-variant'
              }`}
            >
              Manual
            </button>
            <button
              type="button"
              onClick={() => {
                setThemeAuto(true);
                setThemeSaved(false);
              }}
              className={`mc-btn py-2 font-pixel text-[10px] ${
                themeAuto ? 'mc-btn-primary' : 'text-on-surface-variant'
              }`}
            >
              Automático
            </button>
          </div>
          {themeAuto && (
            <div className="grid grid-cols-2 gap-2.5 pt-1">
              <label className="flex flex-col gap-1">
                <span className="font-body text-body-sm text-on-surface-variant">Desde</span>
                <input
                  type="time"
                  value={darkStart}
                  onChange={(e) => {
                    setDarkStart(e.target.value);
                    setThemeSaved(false);
                  }}
                  className="mc-input w-full px-2.5 py-2 font-mono text-mono-sm text-on-surface"
                />
              </label>
              <label className="flex flex-col gap-1">
                <span className="font-body text-body-sm text-on-surface-variant">Hasta</span>
                <input
                  type="time"
                  value={darkEnd}
                  onChange={(e) => {
                    setDarkEnd(e.target.value);
                    setThemeSaved(false);
                  }}
                  className="mc-input w-full px-2.5 py-2 font-mono text-mono-sm text-on-surface"
                />
              </label>
            </div>
          )}
          {themeSaved && (
            <span className="font-body text-body-sm text-success">Horario guardado.</span>
          )}
          <button
            type="button"
            onClick={() => {
              updateField({
                themeAutoMode: themeAuto,
                darkStartTime: darkStart,
                darkEndTime: darkEnd,
                themeOverrideDate: null,
                themeOverrideDark: null,
              });
              setThemeSaved(true);
            }}
            className="mc-btn mc-btn-primary py-2.5 font-pixel text-[10px]"
          >
            GUARDAR APARIENCIA
          </button>
        </div>

        {/* ¿Olvidaste tu contraseña? */}
        <div className="mc-panel p-5 flex flex-col gap-3">
          <div className="flex flex-col gap-0.5">
            <h2 className="font-pixel text-[13px] text-on-surface">
              ¿Olvidaste tu contraseña?
            </h2>
            <p className="font-body text-body-sm text-on-surface-variant">
              Te enviaremos un enlace a {accountEmail} para cambiarla.
            </p>
          </div>
          {recoverFeedback && (
            <span
              className={`font-body text-body-sm ${recoverFeedback.ok ? 'text-primary' : 'text-error'
                }`}
            >
              {recoverFeedback.message}
            </span>
          )}
          <button
            type="button"
            disabled={sendingRecover}
            onClick={handleSendRecover}
            className="mc-btn py-2.5 font-pixel text-[10px] bg-secondary-container text-on-secondary-container"
          >
            {sendingRecover ? 'ENVIANDO CORREO...' : 'ENVIAR MAIL DE RECUPERACIÓN'}
          </button>
        </div>

        {/* Salir de la sesión (con paleta de la app, sin rojo) */}
        <div className="mc-panel-low p-5 flex flex-col gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <span className="material-symbols-outlined text-primary text-[20px]">
              verified_user
            </span>
            <div className="flex flex-col min-w-0">
              <span className="font-body text-body-sm font-semibold text-on-surface truncate">
                {accountEmail}
              </span>
              <span className="font-body text-[11px] text-on-surface-variant">
                Sesión iniciada permanentemente
              </span>
            </div>
          </div>
          <button
            type="button"
            onClick={signOut}
            className="mc-btn py-2.5 font-pixel text-[11px] text-secondary"
          >
            SALIR DE LA SESIÓN
          </button>
        </div>
      </main>
    </>
  );
}

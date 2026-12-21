import { useState } from 'react';
import { PixelSwitch } from '../components/CommonUI';
import {
  getPushEnvironment,
  hasLocalPushSubscription,
  enableWebPushAndSave,
  disableWebPushReminders,
  syncReminderSettingsToFirestore,
} from '../utils/webPush';

const FREQ_OPTIONS = ['Cada 1 h', 'Cada 2 h', 'Cada 3 h', 'Si falta agua'];

export function RecordatoriosScreen({ store, onBack }) {
  const { state, accountEmail, nextReminderTime, updateField } = store;
  const [pushStatusMsg, setPushStatusMsg] = useState('');
  const [savingPush, setSavingPush] = useState(false);
  const [testCountdown, setTestCountdown] = useState(0);
  const [localSubReady, setLocalSubReady] = useState(() => hasLocalPushSubscription());

  const handleTestNotification = async () => {
    if (testCountdown > 0) return;
    if (!('Notification' in window)) {
      setPushStatusMsg('Este navegador no soporta notificaciones.');
      return;
    }
    const perm =
      Notification.permission === 'granted'
        ? 'granted'
        : await Notification.requestPermission();
    if (perm !== 'granted') {
      setPushStatusMsg('Permiso denegado. Habilitalo en los ajustes del sistema.');
      return;
    }

    setTestCountdown(5);
    setPushStatusMsg('Notificación de prueba en 5 segundos... Podés minimizar la app.');

    const iv = setInterval(() => {
      setTestCountdown((c) => {
        if (c <= 1) {
          clearInterval(iv);
          return 0;
        }
        return c - 1;
      });
    }, 1000);

    setTimeout(async () => {
      try {
        const reg = await navigator.serviceWorker?.ready;
        const title = `${store.petDisplayName || 'Axo'} tiene sed`;
        const options = {
          body: '¡Prueba exitosa! Tus avisos están funcionando.',
          icon: '/icons/Icon-192.png',
          badge: '/icons/Icon-192.png',
          tag: 'axo-test-reminder',
          renotify: true,
          data: { url: '/' },
        };
        if (reg?.showNotification) {
          await reg.showNotification(title, options);
        } else {
          new Notification(title, options);
        }
        setPushStatusMsg('¡Notificación de prueba enviada!');
      } catch (e) {
        setPushStatusMsg(`No se pudo enviar la prueba: ${e.message || e}`);
      }
    }, 5000);
  };
  const pushEnv = getPushEnvironment();
  const isSwitchActive = Boolean(state.remindersEnabled && localSubReady);

  const handleToggleReminders = async () => {
    const nextEnabled = !isSwitchActive;
    setSavingPush(true);

    if (nextEnabled) {
      const res = await enableWebPushAndSave({
        email: accountEmail,
        wakeTime: state.wakeTime,
        sleepTime: state.sleepTime,
        reminderFrequency: state.reminderFrequency,
        petName: store.petDisplayName,
        petType: state.petType,
      });
      setLocalSubReady(Boolean(res.ok));
      updateField({ remindersEnabled: Boolean(res.ok) });
      setPushStatusMsg(res.message);
    } else {
      updateField({ remindersEnabled: false });
      const res = await disableWebPushReminders(accountEmail);
      setPushStatusMsg(res.message);
    }
    setSavingPush(false);
  };

  const handleScheduleChange = (patch) => {
    const merged = {
      wakeTime: patch.wakeTime ?? state.wakeTime,
      sleepTime: patch.sleepTime ?? state.sleepTime,
      reminderFrequency: patch.reminderFrequency ?? state.reminderFrequency,
    };
    updateField(patch);
    if (state.remindersEnabled && accountEmail) {
      syncReminderSettingsToFirestore({
        email: accountEmail,
        remindersEnabled: true,
        petName: store.petDisplayName,
        petType: state.petType,
        ...merged,
      }).catch(() => {});
    }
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
          <h1 className="font-pixel text-[19px] text-on-surface text-balance">
            Recordatorios
          </h1>
          <p className="font-body text-body-sm text-on-surface-variant">
            Avisos suaves sin molestar de noche
          </p>
        </div>
      </header>

      <main className="flex flex-col gap-gutter-xl">
        {/* Interruptor principal */}
        <div className="mc-panel flex items-center justify-between gap-4 px-4 py-4 w-full">
          <div className="flex flex-col">
            <span className="font-pixel text-[12px] text-on-surface">
              {savingPush ? 'Sincronizando...' : 'Activar recordatorios'}
            </span>
            <span className="font-body text-body-sm text-on-surface-variant">
              Silencio automático al dormir
            </span>
          </div>
          <PixelSwitch
            checked={isSwitchActive}
            onChange={handleToggleReminders}
          />
        </div>

        {(pushStatusMsg || (pushEnv.isIOS && !pushEnv.isStandalone) || (!localSubReady && state.remindersEnabled)) && (
          <div className="mc-panel-low p-3.5 flex flex-col gap-1.5 border-secondary">
            <span className="font-pixel text-[10px] text-secondary">
              {pushEnv.isIOS && !pushEnv.isStandalone
                ? 'Web Push en iPhone (PWA)'
                : 'Notificaciones en este dispositivo'}
            </span>
            <p className="font-body text-body-sm text-on-surface-variant">
              {pushStatusMsg ||
                (pushEnv.isIOS && !pushEnv.isStandalone
                  ? 'Para recibir avisos con la app cerrada: Safari → Compartir → "Agregar a inicio" y abrila desde el ícono.'
                  : 'Activá el interruptor arriba para dar permiso y vincular las notificaciones en este teléfono o navegador.')}
            </p>
          </div>
        )}

        {/* Rango horario */}
        <section aria-label="Rango horario activo" className="mc-panel p-5 flex flex-col gap-gutter-lg">
          <div className="flex flex-col gap-0.5">
            <h2 className="font-pixel text-[13px] text-on-surface">Horario activo</h2>
            <p className="font-body text-body-sm text-on-surface-variant">
              Solo recibirás avisos dentro de este rango
            </p>
          </div>

          <div className="grid grid-cols-2 gap-gutter-md">
            <label className="flex flex-col gap-1.5">
              <span className="font-label text-body-md text-on-surface">Despertar</span>
              <div className="relative flex items-center">
                <span
                  className="material-symbols-outlined absolute left-3 text-primary text-title-md pointer-events-none"
                  aria-hidden="true"
                >
                  wb_sunny
                </span>
                <input
                  type="time"
                  value={state.wakeTime}
                  onChange={(e) => handleScheduleChange({ wakeTime: e.target.value })}
                  className="mc-input w-full pl-9 pr-2 py-2.5 font-mono text-mono-sm text-on-surface tabular-nums"
                />
              </div>
            </label>

            <label className="flex flex-col gap-1.5">
              <span className="font-label text-body-md text-on-surface">Dormir</span>
              <div className="relative flex items-center">
                <span
                  className="material-symbols-outlined absolute left-3 text-secondary text-title-md pointer-events-none"
                  aria-hidden="true"
                >
                  bedtime
                </span>
                <input
                  type="time"
                  value={state.sleepTime}
                  onChange={(e) => handleScheduleChange({ sleepTime: e.target.value })}
                  className="mc-input w-full pl-9 pr-2 py-2.5 font-mono text-mono-sm text-on-surface tabular-nums"
                />
              </div>
            </label>
          </div>
        </section>

        {/* Frecuencia */}
        <section aria-label="Frecuencia de notificaciones" className="mc-panel p-5 flex flex-col gap-gutter-lg">
          <h2 className="font-pixel text-[13px] text-on-surface">Frecuencia</h2>

          <div className="grid grid-cols-2 gap-2.5" role="radiogroup" aria-label="Frecuencia de recordatorios">
            {FREQ_OPTIONS.map((freq) => {
              const active = state.reminderFrequency === freq;
              return (
                <button
                  key={freq}
                  type="button"
                  aria-pressed={active}
                  onClick={() => handleScheduleChange({ reminderFrequency: freq })}
                  className={`mc-btn py-2.5 px-2 font-pixel text-[10px] ${
                    active ? 'mc-btn-primary' : 'text-on-surface-variant'
                  }`}
                >
                  {freq}
                </button>
              );
            })}
          </div>
        </section>

        {/* Vista previa */}
        <article className="mc-panel-low p-4 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <span
              className={`inline-block w-2.5 h-2.5 border border-surface-dim shrink-0 ${
                state.remindersEnabled ? 'bg-primary-container' : 'bg-outline'
              }`}
              aria-hidden="true"
            />
            <div className="flex flex-col">
              <span className="font-body text-body-md font-semibold text-on-surface">
                Próximo recordatorio
              </span>
              <span className="font-body text-body-sm text-on-surface-variant">
                {state.remindersEnabled
                  ? `Frecuencia: ${state.reminderFrequency}`
                  : 'Recordatorios pausados'}
              </span>
            </div>
          </div>
          <span className="font-pixel text-[15px] text-primary tabular-nums">
            {nextReminderTime}
          </span>
        </article>

        {/* Botón de prueba rápida */}
        <button
          type="button"
          onClick={handleTestNotification}
          disabled={testCountdown > 0}
          className="mc-btn py-3 px-4 font-pixel text-[11px] text-primary w-full disabled:opacity-60"
        >
          {testCountdown > 0
            ? `ENVIANDO EN ${testCountdown}s...`
            : 'PROBAR NOTIFICACIÓN (5s)'}
        </button>
      </main>
    </>
  );
}

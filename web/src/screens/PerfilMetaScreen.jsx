import { useRef } from 'react';
import { AxoSprite } from '../components/AxoSprite';
import { PixelGuideBubble } from '../components/PixelGuideBubble';
import { hasLocalPushSubscription } from '../utils/webPush';

export function PerfilMetaScreen({
  store,
  onOpenPets,
  onOpenWaterCalc,
  onOpenReminders,
  onOpenProfile,
}) {
  const { state, accountEmail, petDisplayName, baseGoalMl } = store;
  const remindersBtnRef = useRef(null);
  const showAjustesGuide = Boolean(
    state.hasCompletedOnboarding && state.guidesAccepted && !state.guideAjustesDone
  );
  const finishAjustesGuide = () => {
    store.updateField({ guideAjustesDone: true });
  };

  const isRemindersActive = Boolean(state.remindersEnabled && hasLocalPushSubscription());
  const reminderSummary = isRemindersActive
    ? `${state.wakeTime} – ${state.sleepTime} · ${state.reminderFrequency}`
    : 'Desactivados';

  const goalLiters = (baseGoalMl / 1000).toFixed(1);

  const categories = [
    {
      id: 'pets',
      title: 'MASCOTAS',
      subtitle: `Mascota activa: ${petDisplayName} · Nombre, colores y ropa`,
      borderColor: 'border-primary',
      onClick: onOpenPets,
      leading: (
        <div className="w-8 h-8">
          <AxoSprite
            mood="steady"
            petType={state.petType}
            primaryHex={state.petPrimaryColor}
            secondaryHex={state.petSecondaryColor}
            humanOutfit={state.humanOutfit}
            humanSkinHex={state.humanSkinColor}
            animate={false}
          />
        </div>
      ),
    },
    {
      id: 'water',
      title: 'CALCULAR AGUA',
      subtitle: `Meta: ${goalLiters} L · Vaso ${state.presetVaso} / Botella ${state.presetBotella} / Termo ${state.presetTermo} ml`,
      borderColor: 'border-primary-container',
      onClick: onOpenWaterCalc,
      leading: (
        <span className="material-symbols-outlined text-primary text-[24px]" aria-hidden="true">
          calculate
        </span>
      ),
    },
    {
      id: 'reminders',
      title: 'RECORDATORIOS',
      subtitle: reminderSummary,
      borderColor: 'border-secondary',
      onClick: onOpenReminders,
      leading: (
        <span className="material-symbols-outlined text-secondary text-[22px]" aria-hidden="true">
          notifications_active
        </span>
      ),
    },
    {
      id: 'profile',
      title: 'PERFIL',
      subtitle: `${state.userName} · ${accountEmail}`,
      borderColor: 'border-tertiary',
      onClick: onOpenProfile,
      leading: (
        <span className="material-symbols-outlined text-tertiary text-[24px]" aria-hidden="true">
          person
        </span>
      ),
    },
  ];

  return (
    <>
      <header className="flex flex-col gap-0.5">
        <h1 className="font-pixel text-[19px] text-on-surface text-balance">
          Configuración
        </h1>
        <p className="font-body text-body-sm text-on-surface-variant">
          Elige una categoría para personalizar tu app
        </p>
      </header>

      <main className="flex flex-col gap-3.5">
        {categories.map((cat) => (
          <button
            key={cat.id}
            ref={cat.id === 'reminders' ? remindersBtnRef : undefined}
            type="button"
            onClick={cat.onClick}
            className="mc-btn flex items-center gap-3.5 px-3.5 py-4 text-left w-full"
          >
            <span
              className={`inline-flex items-center justify-center w-11 h-11 bg-surface-container-lowest border-2 ${cat.borderColor} shrink-0`}
            >
              {cat.leading}
            </span>
            <div className="flex flex-col gap-0.5 flex-1 min-w-0">
              <span className="font-pixel text-[13px] text-on-surface">{cat.title}</span>
              <span className="font-body text-body-sm text-on-surface-variant line-clamp-2">
                {cat.subtitle}
              </span>
            </div>
            <span className="material-symbols-outlined text-on-surface-variant shrink-0" aria-hidden="true">
              chevron_right
            </span>
          </button>
        ))}
      </main>

      {showAjustesGuide && (
        <PixelGuideBubble
          targetRef={remindersBtnRef}
          step={1}
          totalSteps={1}
          title="Recordatorios"
          text="Entrá acá para activar las notificaciones y elegir cada cuánto querés que te avisemos para tomar agua."
          position="bottom"
          onNext={finishAjustesGuide}
          nextLabel="¡ENTENDIDO!"
        />
      )}
    </>
  );
}

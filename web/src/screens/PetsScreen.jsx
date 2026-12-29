import { useState } from 'react';
import { UnsavedChangesModal } from '../components/UnsavedChangesModal';
import { hasLocalPushSubscription, syncReminderSettingsToFirestore } from '../utils/webPush';
import {
  AxoSprite,
  PET_CATALOG,
  PET_VARIANTS,
  PET_COLOR_PALETTE,
  HUMAN_SKIN_PALETTE,
} from '../components/AxoSprite';

const HUMAN_OUTFITS = [
  { id: 'hoodie', label: 'Buzo' },
  { id: 'tee', label: 'Remera' },
  { id: 'armor', label: 'Armadura' },
];

const HAIR_COLORS = [
  '#3B2F2F',
  '#1C1917',
  '#B45309',
  '#F59E0B',
  '#FB7185',
  '#A855F7',
  '#22D3EE',
];

export function PetsScreen({ store, onBack }) {
  const { state, updateField, unlockedPetsSet, unlockedSkinsSet } = store;

  const [draftType, setDraftType] = useState(state.petType);
  const [draftVariant, setDraftVariant] = useState(state.petVariant || 'classic');
  const [draftName, setDraftName] = useState(state.petName || '');
  const [draftPrimary, setDraftPrimary] = useState(state.petPrimaryColor);
  const [draftSecondary, setDraftSecondary] = useState(state.petSecondaryColor);
  const [draftOutfit, setDraftOutfit] = useState(state.humanOutfit);
  const [draftSkin, setDraftSkin] = useState(state.humanSkinColor);
  const [draftGender, setDraftGender] = useState(state.humanGender || 'male');
  const [draftHair, setDraftHair] = useState(state.humanHairColor || '#3B2F2F');
  const [savedMsg, setSavedMsg] = useState(false);
  const [lockedHint, setLockedHint] = useState(null);
  const [showUnsavedModal, setShowUnsavedModal] = useState(false);

  const hasChanges =
    draftType !== state.petType ||
    draftVariant !== (state.petVariant || 'classic') ||
    draftName.trim() !== (state.petName || '').trim() ||
    draftPrimary !== state.petPrimaryColor ||
    draftSecondary !== state.petSecondaryColor ||
    draftOutfit !== state.humanOutfit ||
    draftSkin !== state.humanSkinColor ||
    draftGender !== (state.humanGender || 'male') ||
    draftHair !== (state.humanHairColor || '#3B2F2F');

  const handleBack = () => {
    if (!hasChanges) {
      onBack();
      return;
    }
    setShowUnsavedModal(true);
  };

  const defaultNameForDraft =
    draftType === 'human'
      ? state.userName || 'Sofía'
      : PET_CATALOG.find((p) => p.id === draftType)?.name || 'Axo';

  const activeName = draftName.trim() || defaultNameForDraft;

  const handleSave = () => {
    const cleanName = draftName.trim();
    const nextPetName = cleanName || defaultNameForDraft;
    updateField({
      petType: draftType,
      petVariant: draftVariant,
      petName: cleanName,
      petPrimaryColor: draftPrimary,
      petSecondaryColor: draftSecondary,
      humanOutfit: draftOutfit,
      humanSkinColor: draftSkin,
      humanGender: draftGender,
      humanHairColor: draftHair,
    });
    if (store.accountEmail && (state.remindersEnabled || hasLocalPushSubscription())) {
      syncReminderSettingsToFirestore({
        email: store.accountEmail,
        remindersEnabled: Boolean(state.remindersEnabled),
        wakeTime: state.wakeTime,
        sleepTime: state.sleepTime,
        reminderFrequency: state.reminderFrequency,
        petName: nextPetName,
        petType: draftType,
      }).catch(() => {});
    }
    setSavedMsg(true);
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
          <h1 className="font-pixel text-[19px] text-on-surface text-balance">Mascotas</h1>
          <p className="font-body text-body-sm text-on-surface-variant">
            Elige y personaliza tu única mascota activa
          </p>
        </div>
      </header>

      <main className="flex flex-col gap-gutter-xl">
        <section aria-label="Selector y editor de Mascota" className="mc-panel p-5 flex flex-col gap-4">
          <div className="flex items-center justify-between gap-3">
            <div className="flex flex-col gap-0.5 min-w-0">
              <h2 className="font-pixel text-[13px] text-on-surface truncate">
                Mascota activa: {activeName}
              </h2>
              <p className="font-body text-body-sm text-on-surface-variant">
                Solo puedes llevar 1 mascota a la vez
              </p>
            </div>
            <div className="w-16 h-16 p-1.5 bg-surface-container-lowest border-2 border-primary shrink-0">
              <AxoSprite
                mood="radiant"
                petType={draftType}
                petVariant={draftVariant}
                primaryHex={draftPrimary}
                secondaryHex={draftSecondary}
                humanOutfit={draftOutfit}
                humanSkinHex={draftSkin}
                humanGender={draftGender}
                humanHairHex={draftHair}
              />
            </div>
          </div>

          <div className="flex flex-col gap-1.5">
            <label htmlFor="pet-custom-name" className="font-body text-body-sm font-semibold text-on-surface-variant">
              Nombre de tu mascota
            </label>
            <div className="flex items-center gap-2">
              <input
                id="pet-custom-name"
                type="text"
                maxLength={20}
                placeholder={`Ej: ${defaultNameForDraft}`}
                value={draftName}
                onChange={(e) => {
                  setDraftName(e.target.value);
                  setSavedMsg(false);
                }}
                className="mc-input flex-1 px-3 py-2 font-body text-body-sm font-semibold text-on-surface"
              />
              {draftName.trim() !== '' && (
                <button
                  type="button"
                  onClick={() => {
                    setDraftName('');
                    setSavedMsg(false);
                  }}
                  title="Restaurar nombre por defecto"
                  aria-label="Restaurar nombre por defecto"
                  className="mc-btn px-2.5 py-2 text-on-surface-variant hover:text-on-surface inline-flex items-center justify-center"
                >
                  <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                    restart_alt
                  </span>
                </button>
              )}
            </div>
          </div>

          <div className="grid grid-cols-4 gap-2">
            {PET_CATALOG.map((item) => {
              const selected = draftType === item.id;
              const isUnlocked = !unlockedPetsSet || unlockedPetsSet.has(item.id);
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    if (!isUnlocked) {
                      setLockedHint({ label: item.label, hint: item.unlockHint });
                      return;
                    }
                    setLockedHint(null);
                    setDraftType(item.id);
                    setDraftVariant('classic');
                    setDraftPrimary(item.defaultHex);
                    setSavedMsg(false);
                  }}
                  className={`relative flex flex-col items-center justify-center gap-1 p-1.5 border-2 transition-colors ${
                    !isUnlocked
                      ? 'bg-surface-container-lowest/70 border-outline-variant/60 opacity-80'
                      : selected
                      ? 'bg-primary-container/18 border-primary'
                      : 'bg-surface-container-lowest border-outline-variant hover:border-outline'
                  }`}
                >
                  <div className={`w-9 h-9 ${!isUnlocked ? 'brightness-0 opacity-45' : ''}`}>
                    <AxoSprite
                      mood="steady"
                      petType={item.id}
                      primaryHex={selected ? draftPrimary : item.defaultHex}
                      secondaryHex={draftSecondary}
                      humanOutfit={draftOutfit}
                      humanSkinHex={draftSkin}
                      humanGender={draftGender}
                      humanHairHex={draftHair}
                      animate={false}
                    />
                  </div>
                  {!isUnlocked && (
                    <span
                      aria-label="Bloqueada"
                      className="absolute top-1 right-1 inline-flex items-center justify-center w-4 h-4 bg-surface-container border border-outline-variant text-tertiary"
                    >
                      <span className="material-symbols-outlined text-[11px]" aria-hidden="true">
                        lock
                      </span>
                    </span>
                  )}
                  <span
                    className={`font-body text-[10px] font-semibold truncate w-full text-center ${
                      !isUnlocked
                        ? 'text-on-surface-variant/70'
                        : selected
                        ? 'text-primary'
                        : 'text-on-surface-variant'
                    }`}
                  >
                    {item.label}
                  </span>
                </button>
              );
            })}
          </div>

          {lockedHint && (
            <div className="p-2.5 bg-surface-container-lowest border-2 border-tertiary/70 flex items-center gap-2">
              <span className="material-symbols-outlined text-[16px] text-tertiary shrink-0" aria-hidden="true">
                lock
              </span>
              <p className="font-body text-[11px] text-on-surface">
                <strong className="font-pixel text-[10px] text-tertiary">{lockedHint.label}:</strong>{' '}
                {lockedHint.hint}
              </p>
            </div>
          )}

          {PET_VARIANTS[draftType] && (
            <div className="flex flex-col gap-2">
              <span className="font-body text-body-sm font-semibold text-on-surface-variant">
                Variante / Skin
              </span>
              <div className="flex flex-wrap gap-2">
                {PET_VARIANTS[draftType].map((v) => {
                  const isSel = draftVariant === v.id;
                  const skinKey = `${draftType}:${v.id}`;
                  const isSkinUnlocked =
                    v.id === 'classic' || !unlockedSkinsSet || unlockedSkinsSet.has(skinKey);
                  return (
                    <button
                      key={v.id}
                      type="button"
                      onClick={() => {
                        if (!isSkinUnlocked) {
                          setLockedHint({ label: v.label, hint: v.unlockHint });
                          return;
                        }
                        setLockedHint(null);
                        setDraftVariant(v.id);
                        setSavedMsg(false);
                      }}
                      className={`mc-btn inline-flex items-center gap-1 px-3 py-1.5 font-pixel text-[9.5px] ${
                        !isSkinUnlocked
                          ? 'opacity-65 text-on-surface-variant'
                          : isSel
                          ? 'mc-btn-primary'
                          : 'text-on-surface-variant'
                      }`}
                    >
                      {!isSkinUnlocked && (
                        <span className="material-symbols-outlined text-[12px] text-tertiary" aria-hidden="true">
                          lock
                        </span>
                      )}
                      <span>{v.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          <div className="flex flex-col gap-2">
            <span className="font-body text-body-sm font-semibold text-on-surface-variant">
              {draftType === 'human' ? 'Color de ropa superior' : 'Color principal'}
            </span>
            <div className="flex flex-wrap gap-2">
              {PET_COLOR_PALETTE.map((hex) => {
                const isSel = draftPrimary?.toUpperCase() === hex.toUpperCase();
                return (
                  <button
                    key={hex}
                    type="button"
                    aria-label={`Color principal ${hex}`}
                    onClick={() => {
                      setDraftPrimary(hex);
                      setSavedMsg(false);
                    }}
                    style={{ backgroundColor: hex }}
                    className={`w-7 h-7 ${
                      isSel ? 'border-[3px] border-white' : 'border-2 border-surface-dim'
                    }`}
                  />
                );
              })}
            </div>
          </div>

          <div className="flex flex-col gap-2">
            <span className="font-body text-body-sm font-semibold text-on-surface-variant">
              {draftType === 'human'
                ? 'Color de pantalón / detalles'
                : 'Color de detalles / accesorios'}
            </span>
            <div className="flex flex-wrap gap-2">
              {PET_COLOR_PALETTE.map((hex) => {
                const isSel = draftSecondary?.toUpperCase() === hex.toUpperCase();
                return (
                  <button
                    key={hex}
                    type="button"
                    aria-label={`Color secundario ${hex}`}
                    onClick={() => {
                      setDraftSecondary(hex);
                      setSavedMsg(false);
                    }}
                    style={{ backgroundColor: hex }}
                    className={`w-7 h-7 ${
                      isSel ? 'border-[3px] border-white' : 'border-2 border-surface-dim'
                    }`}
                  />
                );
              })}
            </div>
          </div>

          {draftType === 'human' && (
            <>
              {PET_VARIANTS[draftType] && (
            <div className="flex flex-col gap-2">
              <span className="font-body text-body-sm font-semibold text-on-surface-variant">
                Variante / Skin
              </span>
              <div className="flex flex-wrap gap-2">
                {PET_VARIANTS[draftType].map((v) => {
                  const isSel = draftVariant === v.id;
                  const skinKey = `${draftType}:${v.id}`;
                  const isSkinUnlocked =
                    v.id === 'classic' || !unlockedSkinsSet || unlockedSkinsSet.has(skinKey);
                  return (
                    <button
                      key={v.id}
                      type="button"
                      onClick={() => {
                        if (!isSkinUnlocked) {
                          setLockedHint({ label: v.label, hint: v.unlockHint });
                          return;
                        }
                        setLockedHint(null);
                        setDraftVariant(v.id);
                        setSavedMsg(false);
                      }}
                      className={`mc-btn inline-flex items-center gap-1 px-3 py-1.5 font-pixel text-[9.5px] ${
                        !isSkinUnlocked
                          ? 'opacity-65 text-on-surface-variant'
                          : isSel
                          ? 'mc-btn-primary'
                          : 'text-on-surface-variant'
                      }`}
                    >
                      {!isSkinUnlocked && (
                        <span className="material-symbols-outlined text-[12px] text-tertiary" aria-hidden="true">
                          lock
                        </span>
                      )}
                      <span>{v.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          <div className="flex flex-col gap-2">
                <span className="font-body text-body-sm font-semibold text-on-surface-variant">
                  Género
                </span>
                <div className="grid grid-cols-2 gap-2">
                  {[
                    { id: 'male', label: 'Hombre' },
                    { id: 'female', label: 'Mujer' },
                  ].map((g) => {
                    const isSel = draftGender === g.id;
                    return (
                      <button
                        key={g.id}
                        type="button"
                        onClick={() => {
                          setDraftGender(g.id);
                          setSavedMsg(false);
                        }}
                        className={`mc-btn py-2 font-pixel text-[10px] ${
                          isSel ? 'mc-btn-primary' : 'text-on-surface-variant'
                        }`}
                      >
                        {g.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              {draftGender === 'female' && (
                <div className="flex flex-col gap-2">
                  <span className="font-body text-body-sm font-semibold text-on-surface-variant">
                    Color de pelo
                  </span>
                  <div className="flex flex-wrap gap-2">
                    {HAIR_COLORS.map((hex) => {
                      const isSel = draftHair?.toUpperCase() === hex.toUpperCase();
                      return (
                        <button
                          key={hex}
                          type="button"
                          aria-label={`Color de pelo ${hex}`}
                          onClick={() => {
                            setDraftHair(hex);
                            setSavedMsg(false);
                          }}
                          style={{ backgroundColor: hex }}
                          className={`w-7 h-7 ${
                            isSel ? 'border-[3px] border-white' : 'border-2 border-surface-dim'
                          }`}
                        />
                      );
                    })}
                  </div>
                </div>
              )}

              {PET_VARIANTS[draftType] && (
            <div className="flex flex-col gap-2">
              <span className="font-body text-body-sm font-semibold text-on-surface-variant">
                Variante / Skin
              </span>
              <div className="flex flex-wrap gap-2">
                {PET_VARIANTS[draftType].map((v) => {
                  const isSel = draftVariant === v.id;
                  const skinKey = `${draftType}:${v.id}`;
                  const isSkinUnlocked =
                    v.id === 'classic' || !unlockedSkinsSet || unlockedSkinsSet.has(skinKey);
                  return (
                    <button
                      key={v.id}
                      type="button"
                      onClick={() => {
                        if (!isSkinUnlocked) {
                          setLockedHint({ label: v.label, hint: v.unlockHint });
                          return;
                        }
                        setLockedHint(null);
                        setDraftVariant(v.id);
                        setSavedMsg(false);
                      }}
                      className={`mc-btn inline-flex items-center gap-1 px-3 py-1.5 font-pixel text-[9.5px] ${
                        !isSkinUnlocked
                          ? 'opacity-65 text-on-surface-variant'
                          : isSel
                          ? 'mc-btn-primary'
                          : 'text-on-surface-variant'
                      }`}
                    >
                      {!isSkinUnlocked && (
                        <span className="material-symbols-outlined text-[12px] text-tertiary" aria-hidden="true">
                          lock
                        </span>
                      )}
                      <span>{v.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          <div className="flex flex-col gap-2">
                <span className="font-body text-body-sm font-semibold text-on-surface-variant">
                  Estilo de ropa
                </span>
                <div className="grid grid-cols-3 gap-2">
                  {HUMAN_OUTFITS.map((out) => {
                    const isSel = draftOutfit === out.id;
                    return (
                      <button
                        key={out.id}
                        type="button"
                        onClick={() => {
                          setDraftOutfit(out.id);
                          setSavedMsg(false);
                        }}
                        className={`mc-btn py-2 font-pixel text-[10px] ${
                          isSel ? 'mc-btn-primary' : 'text-on-surface-variant'
                        }`}
                      >
                        {out.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              {PET_VARIANTS[draftType] && (
            <div className="flex flex-col gap-2">
              <span className="font-body text-body-sm font-semibold text-on-surface-variant">
                Variante / Skin
              </span>
              <div className="flex flex-wrap gap-2">
                {PET_VARIANTS[draftType].map((v) => {
                  const isSel = draftVariant === v.id;
                  const skinKey = `${draftType}:${v.id}`;
                  const isSkinUnlocked =
                    v.id === 'classic' || !unlockedSkinsSet || unlockedSkinsSet.has(skinKey);
                  return (
                    <button
                      key={v.id}
                      type="button"
                      onClick={() => {
                        if (!isSkinUnlocked) {
                          setLockedHint({ label: v.label, hint: v.unlockHint });
                          return;
                        }
                        setLockedHint(null);
                        setDraftVariant(v.id);
                        setSavedMsg(false);
                      }}
                      className={`mc-btn inline-flex items-center gap-1 px-3 py-1.5 font-pixel text-[9.5px] ${
                        !isSkinUnlocked
                          ? 'opacity-65 text-on-surface-variant'
                          : isSel
                          ? 'mc-btn-primary'
                          : 'text-on-surface-variant'
                      }`}
                    >
                      {!isSkinUnlocked && (
                        <span className="material-symbols-outlined text-[12px] text-tertiary" aria-hidden="true">
                          lock
                        </span>
                      )}
                      <span>{v.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          <div className="flex flex-col gap-2">
                <span className="font-body text-body-sm font-semibold text-on-surface-variant">
                  Tono de piel
                </span>
                <div className="flex flex-wrap gap-2">
                  {HUMAN_SKIN_PALETTE.map((hex) => {
                    const isSel = draftSkin?.toUpperCase() === hex.toUpperCase();
                    return (
                      <button
                        key={hex}
                        type="button"
                        aria-label={`Tono de piel ${hex}`}
                        onClick={() => {
                          setDraftSkin(hex);
                          setSavedMsg(false);
                        }}
                        style={{ backgroundColor: hex }}
                        className={`w-7 h-7 ${
                          isSel ? 'border-[3px] border-white' : 'border-2 border-surface-dim'
                        }`}
                      />
                    );
                  })}
                </div>
              </div>
            </>
          )}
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

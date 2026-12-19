import {
  AxoSprite,
  PET_CATALOG,
  PET_COLOR_PALETTE,
  HUMAN_SKIN_PALETTE,
} from '../components/AxoSprite';

const HUMAN_OUTFITS = [
  { id: 'hoodie', label: 'Buzo' },
  { id: 'tee', label: 'Remera' },
  { id: 'armor', label: 'Armadura' },
];

export function PetsScreen({ store, onBack }) {
  const { state, petDisplayName, updateField } = store;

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
          <h1 className="font-pixel text-[19px] text-on-surface text-balance">Pets</h1>
          <p className="font-body text-body-sm text-on-surface-variant">
            Elige y personaliza tu único pet activo
          </p>
        </div>
      </header>

      <main className="flex flex-col gap-gutter-xl">
        <section aria-label="Selector y editor de Pet" className="mc-panel p-5 flex flex-col gap-4">
          <div className="flex items-center justify-between gap-3">
            <div className="flex flex-col gap-0.5">
              <h2 className="font-pixel text-[13px] text-on-surface">
                Pet activo: {petDisplayName}
              </h2>
              <p className="font-body text-body-sm text-on-surface-variant">
                Solo puedes llevar 1 pet a la vez
              </p>
            </div>
            <div className="w-16 h-16 p-1.5 bg-surface-container-lowest border-2 border-primary shrink-0">
              <AxoSprite
                mood="radiant"
                petType={state.petType}
                primaryHex={state.petPrimaryColor}
                secondaryHex={state.petSecondaryColor}
                humanOutfit={state.humanOutfit}
                humanSkinHex={state.humanSkinColor}
              />
            </div>
          </div>

          <div className="grid grid-cols-4 gap-2">
            {PET_CATALOG.map((item) => {
              const selected = state.petType === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() =>
                    updateField({
                      petType: item.id,
                      petPrimaryColor: item.defaultHex,
                    })
                  }
                  className={`flex flex-col items-center justify-center gap-1 p-1.5 border-2 transition-colors ${
                    selected
                      ? 'bg-primary-container/18 border-primary'
                      : 'bg-surface-container-lowest border-outline-variant hover:border-outline'
                  }`}
                >
                  <div className="w-9 h-9">
                    <AxoSprite
                      mood="steady"
                      petType={item.id}
                      primaryHex={selected ? state.petPrimaryColor : item.defaultHex}
                      secondaryHex={state.petSecondaryColor}
                      humanOutfit={state.humanOutfit}
                      humanSkinHex={state.humanSkinColor}
                      animate={false}
                    />
                  </div>
                  <span
                    className={`font-body text-[10px] font-semibold truncate w-full text-center ${
                      selected ? 'text-primary' : 'text-on-surface-variant'
                    }`}
                  >
                    {item.label}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="flex flex-col gap-2">
            <span className="font-body text-body-sm font-semibold text-on-surface-variant">
              {state.petType === 'human' ? 'Color de ropa superior' : 'Color principal'}
            </span>
            <div className="flex flex-wrap gap-2">
              {PET_COLOR_PALETTE.map((hex) => {
                const isSel = state.petPrimaryColor?.toUpperCase() === hex.toUpperCase();
                return (
                  <button
                    key={hex}
                    type="button"
                    aria-label={`Color principal ${hex}`}
                    onClick={() => updateField({ petPrimaryColor: hex })}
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
              {state.petType === 'human'
                ? 'Color de pantalón / detalles'
                : 'Color de detalles / accesorios'}
            </span>
            <div className="flex flex-wrap gap-2">
              {PET_COLOR_PALETTE.map((hex) => {
                const isSel = state.petSecondaryColor?.toUpperCase() === hex.toUpperCase();
                return (
                  <button
                    key={hex}
                    type="button"
                    aria-label={`Color secundario ${hex}`}
                    onClick={() => updateField({ petSecondaryColor: hex })}
                    style={{ backgroundColor: hex }}
                    className={`w-7 h-7 ${
                      isSel ? 'border-[3px] border-white' : 'border-2 border-surface-dim'
                    }`}
                  />
                );
              })}
            </div>
          </div>

          {state.petType === 'human' && (
            <>
              <div className="flex flex-col gap-2">
                <span className="font-body text-body-sm font-semibold text-on-surface-variant">
                  Estilo de ropa
                </span>
                <div className="grid grid-cols-3 gap-2">
                  {HUMAN_OUTFITS.map((out) => {
                    const isSel = state.humanOutfit === out.id;
                    return (
                      <button
                        key={out.id}
                        type="button"
                        onClick={() => updateField({ humanOutfit: out.id })}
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

              <div className="flex flex-col gap-2">
                <span className="font-body text-body-sm font-semibold text-on-surface-variant">
                  Tono de piel
                </span>
                <div className="flex flex-wrap gap-2">
                  {HUMAN_SKIN_PALETTE.map((hex) => {
                    const isSel = state.humanSkinColor?.toUpperCase() === hex.toUpperCase();
                    return (
                      <button
                        key={hex}
                        type="button"
                        aria-label={`Tono de piel ${hex}`}
                        onClick={() => updateField({ humanSkinColor: hex })}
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
      </main>
    </>
  );
}


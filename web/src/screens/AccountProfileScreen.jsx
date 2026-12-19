import { useState } from 'react';

export function AccountProfileScreen({ store, onBack }) {
  const { state, accountEmail, updateField, changePassword, signOut } = store;

  const [nameInput, setNameInput] = useState(state.userName || '');
  const [nameFeedback, setNameFeedback] = useState(null);

  const [newPass, setNewPass] = useState('');
  const [confirmPass, setConfirmPass] = useState('');
  const [passFeedback, setPassFeedback] = useState(null);

  const handleSaveName = (e) => {
    e.preventDefault();
    const trimmed = nameInput.trim();
    if (!trimmed) {
      setNameFeedback({ ok: false, text: 'Escribe un nombre válido.' });
      return;
    }
    updateField({ userName: trimmed });
    setNameFeedback({ ok: true, text: 'Nombre actualizado.' });
  };

  const handleSavePassword = (e) => {
    e.preventDefault();
    if (newPass.length < 6) {
      setPassFeedback({ ok: false, text: 'Mínimo 6 caracteres.' });
      return;
    }
    if (newPass !== confirmPass) {
      setPassFeedback({ ok: false, text: 'Las contraseñas no coinciden.' });
      return;
    }
    const err = changePassword(newPass);
    if (err) {
      setPassFeedback({ ok: false, text: err });
    } else {
      setPassFeedback({ ok: true, text: 'Contraseña actualizada.' });
      setNewPass('');
      setConfirmPass('');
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
              className={`font-body text-body-sm ${
                nameFeedback.ok ? 'text-success' : 'text-error'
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

        {/* Cambiar contraseña */}
        <form onSubmit={handleSavePassword} className="mc-panel p-5 flex flex-col gap-3">
          <div className="flex flex-col gap-0.5">
            <h2 className="font-pixel text-[13px] text-on-surface">Cambiar contraseña</h2>
            <p className="font-body text-body-sm text-on-surface-variant">
              Cuenta: {accountEmail}
            </p>
          </div>
          <input
            type="password"
            placeholder="Nueva contraseña"
            value={newPass}
            onChange={(e) => setNewPass(e.target.value)}
            className="mc-input w-full px-3 py-2.5 font-mono text-body-md text-on-surface"
          />
          <input
            type="password"
            placeholder="Confirmar contraseña"
            value={confirmPass}
            onChange={(e) => setConfirmPass(e.target.value)}
            className="mc-input w-full px-3 py-2.5 font-mono text-body-md text-on-surface"
          />
          {passFeedback && (
            <span
              className={`font-body text-body-sm ${
                passFeedback.ok ? 'text-success' : 'text-error'
              }`}
            >
              {passFeedback.text}
            </span>
          )}
          <button
            type="submit"
            className="mc-btn py-2.5 font-pixel text-[11px] text-on-surface"
          >
            ACTUALIZAR CLAVE
          </button>
        </form>

        {/* Salir de la sesión */}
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
            className="mc-btn py-2.5 font-pixel text-[11px] text-error"
            style={{ backgroundColor: '#4C1D24' }}
          >
            SALIR DE LA SESIÓN
          </button>
        </div>
      </main>
    </>
  );
}


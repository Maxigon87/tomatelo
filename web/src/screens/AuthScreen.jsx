import { useState } from 'react';
import { AxoSprite } from '../components/AxoSprite';

export function AuthScreen({ store }) {
  const { state, signInOrRegister, recoverPassword } = store;
  const [isRegister, setIsRegister] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [feedback, setFeedback] = useState(null); // { ok: boolean, text: string }

  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setFeedback(null);
    const err = await signInOrRegister({ email, password, isRegister });
    setLoading(false);
    if (err) {
      setFeedback({ ok: false, text: err });
    }
  };

  const handleRecover = async () => {
    setLoading(true);
    const res = await recoverPassword(email);
    setLoading(false);
    setFeedback({ ok: res.ok, text: res.message });
  };

  return (
    <div className="min-h-screen w-full max-w-[390px] mx-auto flex flex-col justify-center px-page-margin py-10 gap-5">
      <div className="flex flex-col items-center gap-2 text-center">
        <div className="w-20 h-20">
          <AxoSprite
            mood="radiant"
            petType={state.petType}
            primaryHex={state.petPrimaryColor}
            secondaryHex={state.petSecondaryColor}
            humanOutfit={state.humanOutfit}
            humanSkinHex={state.humanSkinColor}
          />
        </div>
        <h1 className="font-pixel text-[20px] text-primary tracking-wide">
          AXO HIDRATACIÓN
        </h1>
        <p className="font-body text-body-sm text-on-surface-variant">
          Cuida tu mascota pixelada mientras construyes el hábito diario de tomar agua.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="mc-panel p-5 flex flex-col gap-4">
        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={() => {
              setIsRegister(false);
              setFeedback(null);
            }}
            className={`mc-btn py-2 font-pixel text-[11px] ${
              !isRegister ? 'mc-btn-primary' : 'text-on-surface-variant'
            }`}
          >
            Entrar
          </button>
          <button
            type="button"
            onClick={() => {
              setIsRegister(true);
              setFeedback(null);
            }}
            className={`mc-btn py-2 font-pixel text-[11px] ${
              isRegister ? 'mc-btn-primary' : 'text-on-surface-variant'
            }`}
          >
            Crear cuenta
          </button>
        </div>

        <label className="flex flex-col gap-1.5">
          <span className="font-label text-body-sm text-on-surface-variant">
            Correo electrónico
          </span>
          <input
            type="email"
            required
            placeholder="tu@correo.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="mc-input w-full px-3 py-2.5 font-mono text-body-md text-on-surface"
          />
        </label>

        <label className="flex flex-col gap-1.5">
          <span className="font-label text-body-sm text-on-surface-variant">
            Contraseña
          </span>
          <div className="relative flex items-center">
            <input
              type={showPassword ? 'text' : 'password'}
              required
              placeholder="••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="mc-input w-full pl-3 pr-11 py-2.5 font-mono text-body-md text-on-surface"
            />
            <button
              type="button"
              onClick={() => setShowPassword((prev) => !prev)}
              aria-label={showPassword ? 'Ocultar contraseña' : 'Mostrar contraseña'}
              title={showPassword ? 'Ocultar contraseña' : 'Mostrar contraseña'}
              className="absolute right-2 inline-flex items-center justify-center w-8 h-8 text-on-surface-variant hover:text-primary focus:outline-none cursor-pointer"
            >
              <span className="material-symbols-outlined text-[19px]" aria-hidden="true">
                {showPassword ? 'visibility_off' : 'visibility'}
              </span>
            </button>
          </div>
        </label>

        {feedback && (
          <div
            className={`p-2.5 bg-surface-container-lowest border-2 text-body-sm ${
              feedback.ok
                ? 'border-success text-success'
                : 'border-error text-error'
            }`}
          >
            {feedback.text}
          </div>
        )}

        <button
          type="submit"
          disabled={loading}
          className="mc-btn mc-btn-primary py-3 font-pixel text-[12px] tracking-wide"
        >
          {loading ? 'CARGANDO...' : isRegister ? 'REGISTRAR CUENTA' : 'INICIAR CON CUENTA'}
        </button>

        <button
          type="button"
          onClick={handleRecover}
          className="text-center font-label text-body-sm text-secondary hover:underline pt-1"
        >
          Recuperar contraseña
        </button>
      </form>
    </div>
  );
}


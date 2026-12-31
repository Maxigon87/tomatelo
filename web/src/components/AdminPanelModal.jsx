import { useEffect, useMemo, useState } from 'react';
import { collection, doc, getDocs, updateDoc } from 'firebase/firestore';
import { db } from '../firebase';
import ModalPortal from './ModalPortal';
import { AxoSprite } from './AxoSprite';

const UNLOCKABLE_PETS = [
  { id: 'spiderman', name: 'Spider-Man' },
  { id: 'jake', name: 'Jake' },
  { id: 'finn', name: 'Finn' },
  { id: 'astrocat', name: 'Gato Cósmico' },
  { id: 'bmo', name: 'BMO' },
];

export default function AdminPanelModal({ open, onClose }) {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState('');
  const [toast, setToast] = useState('');

  useEffect(() => {
    if (!open) return;
    let cancelled = false;
    setLoading(true);
    (async () => {
      try {
        const [usersSnap, lbSnap] = await Promise.all([
          getDocs(collection(db, 'axo_users')),
          getDocs(collection(db, 'leaderboard')),
        ]);
        const lbMap = new Map();
        lbSnap.forEach((d) => lbMap.set(d.id, d.data() || {}));

        const merged = [];
        usersSnap.forEach((d) => {
          const u = d.data() || {};
          const lb = lbMap.get(d.id) || {};
          merged.push({
            uid: d.id,
            email: u.email || lb.email || '',
            displayName: u.userName || lb.displayName || 'Jugador',
            petType: u.petType || lb.petType || 'droplet',
            petPrimaryColor: u.petPrimaryColor || lb.petPrimaryColor || '#22D3EE',
            petSecondaryColor: u.petSecondaryColor || lb.petSecondaryColor || '#CEBDFF',
            streakLives: Math.min(5, Math.max(0, Number(u.streakLives ?? 2))),
            bestStreak: Number(u.bestStreak ?? lb.bestStreak ?? 0),
            currentStreak: Number(lb.currentStreak ?? 0),
            unlockedPets: Array.isArray(u.unlockedPets) ? u.unlockedPets : [],
          });
        });
        if (!cancelled) {
          setUsers(merged);
          setLoading(false);
        }
      } catch (err) {
        console.warn('Error cargando usuarios en Admin:', err);
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [open]);

  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(''), 2400);
  };

  const updateLives = async (user, delta) => {
    const nextLives = Math.min(5, Math.max(0, user.streakLives + delta));
    if (nextLives === user.streakLives) return;
    setUsers((prev) =>
      prev.map((u) => (u.uid === user.uid ? { ...u, streakLives: nextLives } : u)),
    );
    try {
      await updateDoc(doc(db, 'axo_users', user.uid), { streakLives: nextLives });
      showToast('Cambios guardados');
    } catch (err) {
      console.warn('Error actualizando vidas:', err);
    }
  };

  const togglePet = async (user, petId) => {
    const has = user.unlockedPets.includes(petId);
    const nextPets = has
      ? user.unlockedPets.filter((p) => p !== petId)
      : [...user.unlockedPets, petId];
    setUsers((prev) =>
      prev.map((u) => (u.uid === user.uid ? { ...u, unlockedPets: nextPets } : u)),
    );
    try {
      await updateDoc(doc(db, 'axo_users', user.uid), { unlockedPets: nextPets });
      showToast('Cambios guardados');
    } catch (err) {
      console.warn('Error actualizando mascotas:', err);
    }
  };

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return users;
    return users.filter(
      (u) =>
        u.displayName.toLowerCase().includes(q) ||
        u.email.toLowerCase().includes(q),
    );
  }, [users, search]);

  if (!open) return null;

  return (
    <ModalPortal>
      <div
        role="dialog"
        aria-modal="true"
        className="fixed inset-0 w-screen h-screen z-[100] flex items-center justify-center bg-black/80 px-3 py-4"
      >
        <div className="mc-panel w-full max-w-[440px] max-h-[88vh] flex flex-col p-4 gap-3 screen-anim-right">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <span className="material-symbols-outlined text-tertiary text-[20px]">
                admin_panel_settings
              </span>
              <h2 className="font-pixel text-[13px] text-on-surface">PANEL ADMIN</h2>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="mc-btn px-2.5 py-1 font-pixel text-[10px] text-on-surface-variant"
            >
              CERRAR
            </button>
          </div>

          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Buscar por nombre o email..."
            className="mc-input w-full px-3 py-2 font-body text-body-sm text-on-surface"
          />

          {toast && (
            <div className="px-3 py-1.5 bg-primary/20 border border-primary text-primary font-pixel text-[9.5px] text-center">
              ✓ {toast}
            </div>
          )}

          <div className="flex-1 overflow-y-auto flex flex-col gap-2.5 pr-1">
            {loading && (
              <p className="font-body text-body-sm text-on-surface-variant text-center py-6">
                Cargando usuarios...
              </p>
            )}
            {!loading && filtered.length === 0 && (
              <p className="font-body text-body-sm text-on-surface-variant text-center py-6">
                No se encontraron usuarios.
              </p>
            )}
            {!loading &&
              filtered.map((u) => (
                <div
                  key={u.uid}
                  className="mc-panel-low p-3 flex flex-col gap-2.5 border border-outline-variant"
                >
                  <div className="flex items-center gap-2.5">
                    <div className="w-10 h-10 bg-surface-container-lowest border border-outline-variant p-0.5 shrink-0">
                      <AxoSprite
                        mood="steady"
                        petType={u.petType}
                        primaryHex={u.petPrimaryColor}
                        secondaryHex={u.petSecondaryColor}
                        animate={false}
                      />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-pixel text-[11px] text-on-surface truncate">
                        {u.displayName}
                      </p>
                      <p className="font-mono text-[10px] text-on-surface-variant truncate">
                        {u.email || u.uid}
                      </p>
                      <p className="font-body text-[11px] text-primary">
                        🔥 Actual: {u.currentStreak}d · 🏆 Máx: {u.bestStreak}d
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center justify-between bg-surface-container-lowest px-2.5 py-1.5 border border-outline-variant">
                    <span className="font-body text-[12px] text-on-surface">
                      🛡️ Vidas: <strong className="font-mono">{u.streakLives} / 5</strong>
                    </span>
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => updateLives(u, -1)}
                        className="mc-btn px-2 py-0.5 font-pixel text-[10px] text-error"
                      >
                        -1
                      </button>
                      <button
                        type="button"
                        onClick={() => updateLives(u, 1)}
                        className="mc-btn px-2 py-0.5 font-pixel text-[10px] text-primary"
                      >
                        +1
                      </button>
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-1.5">
                    {UNLOCKABLE_PETS.map((pet) => {
                      const unlocked = u.unlockedPets.includes(pet.id);
                      return (
                        <button
                          key={pet.id}
                          type="button"
                          onClick={() => togglePet(u, pet.id)}
                          className={`px-2 py-1 border font-pixel text-[8.5px] cursor-pointer ${
                            unlocked
                              ? 'bg-primary/20 border-primary text-primary'
                              : 'bg-surface-container-lowest border-outline-variant text-on-surface-variant opacity-75'
                          }`}
                        >
                          {unlocked ? '🔓 ' : '🔒 '}
                          {pet.name}
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))}
          </div>
        </div>
      </div>
    </ModalPortal>
  );
}

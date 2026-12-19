import { useState, useEffect, useMemo, useCallback } from 'react';
import {
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signOut as firebaseSignOut,
} from 'firebase/auth';
import { auth } from '../firebase';
import { PET_CATALOG } from '../components/AxoSprite';

const SESSION_KEY = 'axo_web_session_email_v1';
const ACCOUNTS_KEY = 'axo_web_accounts_v1';
const STATE_PREFIX = 'axo_hydration_user_state_v2_';

export function formatDateKey(dt) {
  const y = dt.getFullYear();
  const m = String(dt.getMonth() + 1).padStart(2, '0');
  const d = String(dt.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function createSeededState(email = '') {
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const todayKey = formatDateKey(today);

  const samplePastOffsets = {
    1: 2500,
    2: 2600,
    3: 2500,
    4: 2800,
    5: 2500,
    6: 2550,
    7: 2500,
    8: 1800,
    9: 2500,
    10: 2600,
    11: 1200,
    12: 2500,
    13: 1950,
    14: 2500,
    15: 2500,
    16: 1100,
    17: 2500,
    18: 2500,
  };

  const dailyIntakeByDate = {};
  Object.entries(samplePastOffsets).forEach(([offsetStr, ml]) => {
    const d = new Date(today);
    d.setDate(d.getDate() - Number(offsetStr));
    dailyIntakeByDate[formatDateKey(d)] = ml;
  });
  dailyIntakeByDate[todayKey] = 1500;

  const rawName = email ? email.split('@')[0] : '';
  const defaultName = rawName
    ? rawName.charAt(0).toUpperCase() + rawName.slice(1)
    : 'Sofía';

  return {
    userName: defaultName,
    weightKg: 68,
    heightCm: 172,
    activityBonus: 300,
    presetVaso: 250,
    presetBotella: 500,
    presetTermo: 750,
    heatDate: todayKey,
    heatActiveToday: false,
    todayHistoryStack: [500, 500, 500],
    dailyIntakeByDate,
    remindersEnabled: true,
    wakeTime: '07:30',
    sleepTime: '23:00',
    reminderFrequency: 'Cada 2 h',
    isDarkMode: true,
    hasCompletedOnboarding: false,
    petType: 'droplet',
    petPrimaryColor: '#22D3EE',
    petSecondaryColor: '#CEBDFF',
    humanOutfit: 'hoodie',
    humanSkinColor: '#FFDDB5',
  };
}

function loadStateForEmail(email) {
  const key = `${STATE_PREFIX}${email || 'default'}`;
  try {
    const saved = localStorage.getItem(key);
    if (saved) {
      const parsed = JSON.parse(saved);
      const todayKey = formatDateKey(new Date());
      const isSameDay = parsed.heatDate === todayKey;
      return {
        ...createSeededState(email),
        ...parsed,
        heatDate: todayKey,
        heatActiveToday: isSameDay ? Boolean(parsed.heatActiveToday) : false,
        todayHistoryStack:
          isSameDay && Array.isArray(parsed.todayHistoryStack)
            ? parsed.todayHistoryStack
            : [],
      };
    }
  } catch (e) {
    console.warn('Error leyendo estado de usuario:', e);
  }
  return createSeededState(email);
}

export function useAxoStore() {
  // En versión Web el acceso es sí o sí con cuenta y la sesión se mantiene iniciada
  const [accountEmail, setAccountEmail] = useState(() => {
    try {
      return localStorage.getItem(SESSION_KEY) || '';
    } catch {
      return '';
    }
  });

  const [state, setState] = useState(() => loadStateForEmail(accountEmail));

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (fbUser) => {
      if (fbUser?.email) {
        const clean = fbUser.email.toLowerCase();
        localStorage.setItem(SESSION_KEY, clean);
        setAccountEmail(clean);
        setState(loadStateForEmail(clean));
      }
    });
    return () => unsub();
  }, []);

  useEffect(() => {
    if (!accountEmail) return;
    try {
      localStorage.setItem(`${STATE_PREFIX}${accountEmail}`, JSON.stringify(state));
    } catch (e) {
      console.warn('Error guardando en localStorage:', e);
    }
  }, [state, accountEmail]);

  const signInOrRegister = useCallback(async ({ email, password, isRegister }) => {
    const cleanEmail = (email || '').trim().toLowerCase();
    if (!cleanEmail.includes('@') || !cleanEmail.includes('.')) {
      return 'Ingresa un correo electrónico válido.';
    }
    if (!password || password.length < 6) {
      return 'La contraseña debe tener al menos 6 caracteres.';
    }

    try {
      if (isRegister) {
        await createUserWithEmailAndPassword(auth, cleanEmail, password);
      } else {
        await signInWithEmailAndPassword(auth, cleanEmail, password);
      }
      localStorage.setItem(SESSION_KEY, cleanEmail);
      setAccountEmail(cleanEmail);
      setState(loadStateForEmail(cleanEmail));
      return null;
    } catch (e) {
      const code = e?.code || '';
      if (code === 'auth/user-not-found' || code === 'auth/invalid-credential') {
        return 'Correo o contraseña incorrectos.';
      }
      if (code === 'auth/email-already-in-use') {
        return 'Ese correo ya está registrado. Inicia sesión.';
      }
      if (code === 'auth/wrong-password') {
        return 'Contraseña incorrecta.';
      }
      if (code === 'auth/weak-password') {
        return 'La contraseña es muy débil (mín. 6 caracteres).';
      }
      return e?.message || 'Error al iniciar sesión.';
    }
  }, []);

  const recoverPassword = useCallback(async (email) => {
    const cleanEmail = (email || '').trim().toLowerCase();
    if (!cleanEmail.includes('@') || !cleanEmail.includes('.')) {
      return { ok: false, message: 'Escribe tu correo arriba para recuperar tu contraseña.' };
    }
    try {
      await sendPasswordResetEmail(auth, cleanEmail);
      return {
        ok: true,
        message: `Enviamos las instrucciones de recuperación a ${cleanEmail}.`,
      };
    } catch (e) {
      return {
        ok: false,
        message: e?.message || 'No se pudo enviar el correo de recuperación.',
      };
    }
  }, []);

  const changePassword = useCallback(
    (newPassword) => {
      if (!newPassword || newPassword.length < 6) {
        return 'La nueva contraseña debe tener al menos 6 caracteres.';
      }
      if (!accountEmail) {
        return 'No hay una cuenta activa.';
      }
      try {
        const accounts = JSON.parse(localStorage.getItem(ACCOUNTS_KEY) || '{}');
        accounts[accountEmail] = newPassword;
        localStorage.setItem(ACCOUNTS_KEY, JSON.stringify(accounts));
        return null;
      } catch {
        return 'No se pudo actualizar la contraseña.';
      }
    },
    [accountEmail]
  );

  const signOut = useCallback(async () => {
    try {
      await firebaseSignOut(auth);
    } catch {}
    localStorage.removeItem(SESSION_KEY);
    setAccountEmail('');
  }, []);

  const todayKey = formatDateKey(new Date());

  const baseGoalMl = useMemo(() => {
    const w = Math.max(30, Number(state.weightKg) || 68);
    const h = Math.max(120, Number(state.heightCm) || 172);
    const raw =
      Math.round((w * 32 + (h - 150) * 2 + (Number(state.activityBonus) || 0)) / 50) * 50;
    return Math.max(1500, raw);
  }, [state.weightKg, state.heightCm, state.activityBonus]);

  const effectiveGoalMl = baseGoalMl + (state.heatActiveToday ? 500 : 0);
  const currentMl = state.dailyIntakeByDate[todayKey] || 0;
  const progressRatio = effectiveGoalMl > 0 ? Math.min(currentMl / effectiveGoalMl, 1) : 0;
  const progressPercent = effectiveGoalMl > 0 ? Math.round((currentMl / effectiveGoalMl) * 100) : 0;

  const petDisplayName = useMemo(() => {
    if (state.petType === 'human') return state.userName || 'Sofía';
    const found = PET_CATALOG.find((p) => p.id === state.petType);
    return found ? found.name : 'Axo';
  }, [state.petType, state.userName]);

  const streakDays = useMemo(() => {
    const now = new Date();
    const cursor = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    let count = 0;
    if ((state.dailyIntakeByDate[formatDateKey(cursor)] || 0) >= effectiveGoalMl) {
      count++;
    }
    cursor.setDate(cursor.getDate() - 1);
    while (true) {
      const val = state.dailyIntakeByDate[formatDateKey(cursor)] || 0;
      if (val >= baseGoalMl) {
        count++;
        cursor.setDate(cursor.getDate() - 1);
      } else {
        break;
      }
    }
    return count;
  }, [state.dailyIntakeByDate, baseGoalMl, effectiveGoalMl]);

  const nextReminderTime = useMemo(() => {
    if (!state.remindersEnabled) return '--:--';
    const parseMin = (hhmm) => {
      const [h, m] = (hhmm || '07:30').split(':').map(Number);
      return (Number.isFinite(h) ? h : 7) * 60 + (Number.isFinite(m) ? m : 30);
    };
    const formatMin = (tot) => {
      const norm = ((tot % 1440) + 1440) % 1440;
      const h = String(Math.floor(norm / 60)).padStart(2, '0');
      const m = String(norm % 60).padStart(2, '0');
      return `${h}:${m}`;
    };

    const wakeMin = parseMin(state.wakeTime);
    const sleepMin = parseMin(state.sleepTime);
    const stepMin =
      state.reminderFrequency === 'Cada 1 h'
        ? 60
        : state.reminderFrequency === 'Cada 2 h'
        ? 120
        : state.reminderFrequency === 'Cada 3 h'
        ? 180
        : 90;

    const now = new Date();
    const nowMin = now.getHours() * 60 + now.getMinutes();
    if (nowMin < wakeMin) return formatMin(wakeMin);

    let slot = wakeMin;
    while (slot <= nowMin) {
      slot += stepMin;
    }
    if (sleepMin > wakeMin && slot > sleepMin) {
      return formatMin(wakeMin);
    }
    return formatMin(slot);
  }, [state.remindersEnabled, state.wakeTime, state.sleepTime, state.reminderFrequency]);

  const addWater = useCallback((ml) => {
    const amount = Number(ml) || 0;
    if (amount <= 0) return;
    const tk = formatDateKey(new Date());
    setState((prev) => {
      const prevIntake = prev.dailyIntakeByDate[tk] || 0;
      return {
        ...prev,
        heatDate: tk,
        dailyIntakeByDate: {
          ...prev.dailyIntakeByDate,
          [tk]: prevIntake + amount,
        },
        todayHistoryStack: [...prev.todayHistoryStack, amount],
      };
    });
  }, []);

  const undoLastWater = useCallback(() => {
    const tk = formatDateKey(new Date());
    setState((prev) => {
      if (prev.todayHistoryStack.length === 0) return prev;
      const nextStack = [...prev.todayHistoryStack];
      const last = nextStack.pop();
      const prevIntake = prev.dailyIntakeByDate[tk] || 0;
      return {
        ...prev,
        dailyIntakeByDate: {
          ...prev.dailyIntakeByDate,
          [tk]: Math.max(0, prevIntake - last),
        },
        todayHistoryStack: nextStack,
      };
    });
  }, []);

  const toggleHeat = useCallback(() => {
    const tk = formatDateKey(new Date());
    setState((prev) => ({
      ...prev,
      heatDate: tk,
      heatActiveToday: !prev.heatActiveToday,
    }));
  }, []);

  useEffect(() => {
    if (typeof document !== 'undefined') {
      document.documentElement.classList.toggle('dark', Boolean(state.isDarkMode));
    }
  }, [state.isDarkMode]);

  const completeOnboarding = useCallback(
    ({ weightKg, heightCm, wakeTime, sleepTime, reminderFrequency }) => {
      setState((prev) => ({
        ...prev,
        weightKg: Math.max(30, Number(weightKg) || 68),
        heightCm: Math.max(120, Number(heightCm) || 172),
        wakeTime: wakeTime || '07:30',
        sleepTime: sleepTime || '23:00',
        reminderFrequency: reminderFrequency || 'Cada 2 h',
        hasCompletedOnboarding: true,
      }));
    },
    []
  );

  const toggleTheme = useCallback(() => {
    setState((prev) => ({ ...prev, isDarkMode: !prev.isDarkMode }));
  }, []);

  const updateField = useCallback((patch) => {
    setState((prev) => ({ ...prev, ...patch }));
  }, []);

  return {
    isAuthenticated: Boolean(accountEmail),
    accountEmail,
    signInOrRegister,
    recoverPassword,
    changePassword,
    signOut,
    state,
    todayKey,
    petDisplayName,
    baseGoalMl,
    effectiveGoalMl,
    currentMl,
    progressRatio,
    progressPercent,
    streakDays,
    nextReminderTime,
    addWater,
    undoLastWater,
    toggleHeat,
    toggleTheme,
    completeOnboarding,
    updateField,
  };
}

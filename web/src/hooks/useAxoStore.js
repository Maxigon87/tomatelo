import { useState, useEffect, useMemo, useCallback } from 'react';
import {
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signOut as firebaseSignOut,
} from 'firebase/auth';
import { doc, getDoc, setDoc } from 'firebase/firestore';
import { auth, db } from '../firebase';
import { PET_CATALOG } from '../components/AxoSprite';

const SESSION_KEY = 'axo_web_session_email_v1';
const ACCOUNTS_KEY = 'axo_web_accounts_v1';
const STATE_PREFIX = 'axo_hydration_cloud_v3_';

export function calculateWaterGoalMl({
  weightKg = 68,
  heightCm = 172,
  sex = 'male',
  activityBonus = 300,
  isHeat = false,
}) {
  const w = Math.max(30, Math.min(250, Number(weightKg) || 68));
  const h = Math.max(120, Math.min(240, Number(heightCm) || 172));
  const isFemale = sex === 'female';

  const baseMl = isFemale
    ? w * 29.5 + (h - 160) * 2.5
    : w * 28.8 + (h - 172) * 2.5;

  const actNum = Number(activityBonus) || 0;
  const actMult = actNum >= 600 ? 1.185 : actNum >= 300 ? 1.088 : 1.0;
  const heatMult = isHeat ? 1.23 : 1.0;

  const rounded100 = Math.round((baseMl * actMult * heatMult) / 100) * 100;
  return Math.max(1200, rounded100);
}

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

  const rawName = email ? email.split('@')[0] : '';
  const defaultName = rawName
    ? rawName.charAt(0).toUpperCase() + rawName.slice(1)
    : 'Sofía';

  return {
    userName: defaultName,
    weightKg: 68,
    heightCm: 172,
    userSex: 'male',
    activityBonus: 300,
    climateMode: 'normal', // 'normal' | 'heat'
    customGoalMl: null,
    presetVaso: 250,
    presetBotella: 500,
    presetTermo: 750,
    heatDate: todayKey,
    heatActiveToday: false,
    todayHistoryStack: [],
    todayLogs: [], // [{ ml, label, time }]
    dailyIntakeByDate: {},
    streakLives: 2,
    savedDates: [],
    bestStreak: 0,
    lastLifeRewardStreak: 0,
    remindersEnabled: false,
    wakeTime: '07:30',
    sleepTime: '23:00',
    reminderFrequency: 'Cada 2 h',
    isDarkMode: false,
    themeAutoMode: false,
    darkStartTime: '20:00',
    darkEndTime: '07:00',
    themeOverrideDate: null,
    themeOverrideDark: null,
    hasCompletedOnboarding: false,
    introPlayed: false,
    guideChoiceMade: false,
    guidesAccepted: false,
    guideInicioDone: false,
    guideHistorialDone: false,
    guideAjustesDone: false,
    petType: 'droplet',
    petName: '',
    petPrimaryColor: '#22D3EE',
    petSecondaryColor: '#CEBDFF',
    humanOutfit: 'hoodie',
    humanSkinColor: '#FFDDB5',
    humanGender: 'male',
    humanHairColor: '#3B2F2F',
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

  const [accountUid, setAccountUid] = useState('');
  const [cloudSyncedUid, setCloudSyncedUid] = useState('');
  const [cloudLoading, setCloudLoading] = useState(() => Boolean(localStorage.getItem(SESSION_KEY)));
  const [state, setState] = useState(() => createSeededState(accountEmail));

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (fbUser) => {
      if (fbUser?.email) {
        const clean = fbUser.email.toLowerCase();
        localStorage.setItem(SESSION_KEY, clean);
        setAccountEmail(clean);
        setAccountUid(fbUser.uid);
        setCloudLoading(true);

        try {
          localStorage.removeItem(`${STATE_PREFIX}${clean}`);
        } catch { }

        try {
          const snap = await getDoc(doc(db, 'axo_users', fbUser.uid));
          if (snap.exists() && snap.data()) {
            const cloudData = snap.data();
            // La nube es la fuente de verdad (sin mezclar cachés locales viejos)
            const hasCompleted =
              cloudData.hasCompletedOnboarding === true ||
              (cloudData.hasCompletedOnboarding !== false &&
                (cloudData.weightKg != null || cloudData.heightCm != null));
            const todayKey = formatDateKey(new Date());
            const isSameDay = cloudData.heatDate === todayKey;
            const merged = {
              ...createSeededState(clean),
              ...cloudData,
              heatDate: todayKey,
              heatActiveToday: isSameDay ? Boolean(cloudData.heatActiveToday) : false,
              todayHistoryStack:
                isSameDay && Array.isArray(cloudData.todayHistoryStack)
                  ? cloudData.todayHistoryStack
                  : [],
              todayLogs:
                isSameDay && Array.isArray(cloudData.todayLogs)
                  ? cloudData.todayLogs
                  : [],
              hasCompletedOnboarding: hasCompleted,
              // Cuentas anteriores que ya completaron onboarding no repiten la intro blanca
              introPlayed:
                cloudData.introPlayed !== undefined ? Boolean(cloudData.introPlayed) : hasCompleted,
              guideChoiceMade:
                cloudData.guideChoiceMade !== undefined
                  ? Boolean(cloudData.guideChoiceMade)
                  : hasCompleted,
              guidesAccepted: Boolean(cloudData.guidesAccepted),
            };
            setState(merged);
            localStorage.setItem(`${STATE_PREFIX}${fbUser.uid}`, JSON.stringify(merged));
          } else {
            const fresh = createSeededState(clean);
            setState(fresh);
            localStorage.setItem(`${STATE_PREFIX}${fbUser.uid}`, JSON.stringify(fresh));
          }
        } catch (e) {
          console.warn('No se pudo leer estado desde Firestore:', e);
          setState(createSeededState(clean));
        } finally {
          setCloudSyncedUid(fbUser.uid);
          setCloudLoading(false);
        }
      } else {
        setCloudLoading(false);
      }
    });
    return () => unsub();
  }, []);

  useEffect(() => {
    if (!accountEmail) return;
    // No sobrescribir Firestore hasta terminar de leer la nube para este usuario
    if (!accountUid || cloudSyncedUid !== accountUid) return;
    try {
      localStorage.setItem(`${STATE_PREFIX}${accountUid}`, JSON.stringify(state));
    } catch (e) {
      console.warn('Error guardando en localStorage:', e);
    }
    setDoc(doc(db, 'axo_users', accountUid), state, { merge: true }).catch((e) => {
      console.warn('Error sincronizando con Firestore:', e);
    });
  }, [state, accountEmail, accountUid, cloudSyncedUid]);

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
    } catch { }
    localStorage.removeItem(SESSION_KEY);
    setAccountEmail('');
    setAccountUid('');
    setCloudSyncedUid('');
    setState(createSeededState(''));
  }, []);

  const todayKey = formatDateKey(new Date());

  const recommendedBaseGoalMl = useMemo(() => {
    return calculateWaterGoalMl({
      weightKg: state.weightKg,
      heightCm: state.heightCm,
      sex: state.userSex || state.humanGender || 'male',
      activityBonus: state.activityBonus,
      isHeat: state.climateMode === 'heat',
    });
  }, [state.weightKg, state.heightCm, state.userSex, state.humanGender, state.activityBonus, state.climateMode]);

  const baseGoalMl = useMemo(() => {
    const manual = Number(state.customGoalMl);
    if (Number.isFinite(manual) && manual >= 1000) {
      return Math.max(1000, Math.min(6000, Math.round(manual / 100) * 100));
    }
    return recommendedBaseGoalMl;
  }, [state.customGoalMl, recommendedBaseGoalMl]);

  const effectiveGoalMl = useMemo(() => {
    const manual = Number(state.customGoalMl);
    const effectiveHeat = state.climateMode === 'heat' || Boolean(state.heatActiveToday);
    if (Number.isFinite(manual) && manual >= 1000) {
      if (state.heatActiveToday && state.climateMode !== 'heat') {
        return Math.round((baseGoalMl * 1.22) / 100) * 100;
      }
      return baseGoalMl;
    }
    return calculateWaterGoalMl({
      weightKg: state.weightKg,
      heightCm: state.heightCm,
      sex: state.userSex || state.humanGender || 'male',
      activityBonus: state.activityBonus,
      isHeat: effectiveHeat,
    });
  }, [
    state.customGoalMl,
    state.climateMode,
    state.heatActiveToday,
    state.weightKg,
    state.heightCm,
    state.userSex,
    state.humanGender,
    state.activityBonus,
    baseGoalMl,
  ]);

  const heatBoostMl = useMemo(() => {
    const manual = Number(state.customGoalMl);
    const hotGoal =
      Number.isFinite(manual) && manual >= 1000
        ? Math.round((baseGoalMl * 1.22) / 100) * 100
        : calculateWaterGoalMl({
            weightKg: state.weightKg,
            heightCm: state.heightCm,
            sex: state.userSex || state.humanGender || 'male',
            activityBonus: state.activityBonus,
            isHeat: true,
          });
    return Math.max(0, hotGoal - baseGoalMl);
  }, [
    state.customGoalMl,
    state.weightKg,
    state.heightCm,
    state.userSex,
    state.humanGender,
    state.activityBonus,
    baseGoalMl,
  ]);

  const currentMl = state.dailyIntakeByDate[todayKey] || 0;
  const progressRatio = effectiveGoalMl > 0 ? Math.min(currentMl / effectiveGoalMl, 1) : 0;
  const progressPercent = effectiveGoalMl > 0 ? Math.round((currentMl / effectiveGoalMl) * 100) : 0;

  const petDisplayName = useMemo(() => {
    const custom = (state.petName || '').trim();
    if (custom) return custom;
    if (state.petType === 'human') return state.userName || 'Sofía';
    const found = PET_CATALOG.find((p) => p.id === state.petType);
    return found ? found.name : 'Axo';
  }, [state.petName, state.petType, state.userName]);

  const streakDays = useMemo(() => {
    const now = new Date();
    const cursor = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const savedSet = new Set(Array.isArray(state.savedDates) ? state.savedDates : []);
    let count = 0;
    const todayIso = formatDateKey(cursor);
    if ((state.dailyIntakeByDate[todayIso] || 0) >= Math.round(effectiveGoalMl * 0.8)) {
      count++;
    }
    cursor.setDate(cursor.getDate() - 1);
    while (true) {
      const k = formatDateKey(cursor);
      const val = state.dailyIntakeByDate[k] || 0;
      if (val >= Math.round(baseGoalMl * 0.8) || savedSet.has(k)) {
        count++;
        cursor.setDate(cursor.getDate() - 1);
      } else {
        break;
      }
    }
    return count;
  }, [state.dailyIntakeByDate, state.savedDates, baseGoalMl, effectiveGoalMl]);

  const bestStreakDays = useMemo(() => {
    const keys = Object.keys(state.dailyIntakeByDate || {}).sort();
    if (keys.length === 0) return 0;
    let best = 0;
    let current = 0;
    let prevDate = null;
    for (const k of keys) {
      const ml = state.dailyIntakeByDate[k] || 0;
      const target = k === todayKey ? Math.round(effectiveGoalMl * 0.8) : Math.round(baseGoalMl * 0.8);
      if (ml >= target) {
        const dt = new Date(`${k}T00:00:00`);
        if (prevDate) {
          const diffDays = Math.round((dt - prevDate) / 86400000);
          current = diffDays === 1 ? current + 1 : 1;
        } else {
          current = 1;
        }
        prevDate = dt;
        if (current > best) best = current;
      } else {
        current = 0;
        prevDate = null;
      }
    }
    return Math.max(best, streakDays, Number(state.bestStreak) || 0);
  }, [state.dailyIntakeByDate, state.bestStreak, baseGoalMl, effectiveGoalMl, todayKey, streakDays]);

  // Recompensa automática: +1 escudo cada 7 días seguidos de racha (máx. 3)
  useEffect(() => {
    if (!accountUid || cloudSyncedUid !== accountUid) return;
    const currentMilestone = Math.floor(streakDays / 7);
    const lastMilestone = Math.floor((Number(state.lastLifeRewardStreak) || 0) / 7);
    if (currentMilestone > lastMilestone && streakDays >= 7) {
      setState((prev) => ({
        ...prev,
        streakLives: Math.min(3, (Number(prev.streakLives) ?? 2) + 1),
        lastLifeRewardStreak: streakDays,
      }));
    }
  }, [streakDays, state.lastLifeRewardStreak, accountUid, cloudSyncedUid]);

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

  const addWater = useCallback((ml, label = 'Otro') => {
    const amount = Number(ml) || 0;
    if (amount <= 0) return;
    const now = new Date();
    const tk = formatDateKey(now);
    const time = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
    setState((prev) => {
      const prevIntake = prev.dailyIntakeByDate[tk] || 0;
      const prevLogs = Array.isArray(prev.todayLogs) ? prev.todayLogs : [];
      return {
        ...prev,
        heatDate: tk,
        dailyIntakeByDate: {
          ...prev.dailyIntakeByDate,
          [tk]: prevIntake + amount,
        },
        todayHistoryStack: [...prev.todayHistoryStack, amount],
        todayLogs: [...prevLogs, { ml: amount, label, time }],
      };
    });
  }, []);

  const undoLastWater = useCallback(() => {
    const tk = formatDateKey(new Date());
    setState((prev) => {
      if (prev.todayHistoryStack.length === 0) return prev;
      const nextStack = [...prev.todayHistoryStack];
      const last = nextStack.pop();
      const nextLogs = Array.isArray(prev.todayLogs) ? [...prev.todayLogs] : [];
      if (nextLogs.length > 0) nextLogs.pop();
      const prevIntake = prev.dailyIntakeByDate[tk] || 0;
      return {
        ...prev,
        dailyIntakeByDate: {
          ...prev.dailyIntakeByDate,
          [tk]: Math.max(0, prevIntake - last),
        },
        todayHistoryStack: nextStack,
        todayLogs: nextLogs,
      };
    });
  }, []);

  const removeLogAt = useCallback((index) => {
    const tk = formatDateKey(new Date());
    setState((prev) => {
      const logs = Array.isArray(prev.todayLogs) ? [...prev.todayLogs] : [];
      if (index < 0 || index >= logs.length) return prev;
      const removed = logs[index];
      logs.splice(index, 1);
      const nextStack = [...(prev.todayHistoryStack || [])];
      const stackIdx = nextStack.lastIndexOf(removed.ml);
      if (stackIdx !== -1) nextStack.splice(stackIdx, 1);
      const prevIntake = prev.dailyIntakeByDate[tk] || 0;
      return {
        ...prev,
        dailyIntakeByDate: {
          ...prev.dailyIntakeByDate,
          [tk]: Math.max(0, prevIntake - (Number(removed.ml) || 0)),
        },
        todayHistoryStack: nextStack,
        todayLogs: logs,
      };
    });
  }, []);

  const setDayIntake = useCallback((dateKey, ml) => {
    const safeMl = Math.max(0, Number(ml) || 0);
    setState((prev) => ({
      ...prev,
      dailyIntakeByDate: {
        ...prev.dailyIntakeByDate,
        [dateKey]: safeMl,
      },
    }));
  }, []);

  const toggleHeat = useCallback(() => {
    const tk = formatDateKey(new Date());
    setState((prev) => ({
      ...prev,
      heatDate: tk,
      heatActiveToday: !prev.heatActiveToday,
    }));
  }, []);

  const completeOnboarding = useCallback(
    ({ userName, weightKg, heightCm, wakeTime, sleepTime, reminderFrequency }) => {
      setState((prev) => ({
        ...prev,
        userName: (userName || '').trim() || prev.userName,
        weightKg: Math.max(30, Number(weightKg) || 68),
        heightCm: Math.max(120, Number(heightCm) || 172),
        wakeTime: wakeTime || '07:30',
        sleepTime: sleepTime || '23:00',
        reminderFrequency: reminderFrequency || 'Cada 2 h',
        hasCompletedOnboarding: true,
        introPlayed: false,
        guideChoiceMade: false,
        guidesAccepted: false,
      }));
    },
    []
  );

  const effectiveIsDarkMode = useMemo(() => {
    if (!state.themeAutoMode) return Boolean(state.isDarkMode);
    if (state.themeOverrideDate === todayKey && state.themeOverrideDark != null) {
      return Boolean(state.themeOverrideDark);
    }
    const parseMin = (hhmm, fb) => {
      const [h, m] = (hhmm || '').split(':').map(Number);
      return Number.isFinite(h) && Number.isFinite(m) ? h * 60 + m : fb;
    };
    const start = parseMin(state.darkStartTime, 20 * 60);
    const end = parseMin(state.darkEndTime, 7 * 60);
    const now = new Date();
    const nowMin = now.getHours() * 60 + now.getMinutes();
    if (start === end) return true;
    if (start < end) return nowMin >= start && nowMin < end;
    return nowMin >= start || nowMin < end;
  }, [
    state.themeAutoMode,
    state.isDarkMode,
    state.themeOverrideDate,
    state.themeOverrideDark,
    state.darkStartTime,
    state.darkEndTime,
    todayKey,
  ]);

  useEffect(() => {
    if (typeof document !== 'undefined') {
      document.documentElement.classList.toggle('dark', Boolean(effectiveIsDarkMode));
    }
  }, [effectiveIsDarkMode]);

  useEffect(() => {
    if (typeof document !== 'undefined') {
      document.documentElement.classList.toggle('dark', effectiveIsDarkMode);
    }
  }, [effectiveIsDarkMode]);

  const toggleTheme = useCallback(() => {
    const tk = formatDateKey(new Date());
    setState((prev) => {
      if (prev.themeAutoMode) {
        return {
          ...prev,
          themeOverrideDate: tk,
          themeOverrideDark: !effectiveIsDarkMode,
        };
      }
      return { ...prev, isDarkMode: !prev.isDarkMode };
    });
  }, [effectiveIsDarkMode]);

  const updateField = useCallback((patch) => {
    setState((prev) => ({ ...prev, ...patch }));
  }, []);

  return {
    isAuthenticated: Boolean(accountEmail),
    cloudLoading,
    accountEmail,
    signInOrRegister,
    recoverPassword,
    changePassword,
    signOut,
    state,
    effectiveIsDarkMode,
    todayKey,
    petDisplayName,
    recommendedBaseGoalMl,
    baseGoalMl,
    effectiveGoalMl,
    heatBoostMl,
    currentMl,
    progressRatio,
    progressPercent,
    streakDays,
    bestStreakDays,
    streakLives: Math.min(3, Math.max(0, Number(state.streakLives ?? 2))),
    savedDates: Array.isArray(state.savedDates) ? state.savedDates : [],
    nextReminderTime,
    addWater,
    undoLastWater,
    removeLogAt,
    setDayIntake,
    toggleHeat,
    toggleTheme,
    completeOnboarding,
    updateField,
  };
}

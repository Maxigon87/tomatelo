import { useState, useEffect, useMemo, useCallback, useRef } from 'react';
import {
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signOut as firebaseSignOut,
} from 'firebase/auth';
import {
  collection,
  doc,
  getDoc,
  increment,
  limit,
  onSnapshot,
  orderBy,
  query,
  setDoc,
  updateDoc,
} from 'firebase/firestore';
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
    petVariant: 'classic',
    petPrimaryColor: '#22D3EE',
    petSecondaryColor: '#CEBDFF',
    humanOutfit: 'hoodie',
    humanSkinColor: '#FFDDB5',
    humanGender: 'male',
    humanHairColor: '#3B2F2F',
    cheersSentDate: '',
    cheersSentUids: [],
    totalCheersSent: 0,
    unlockedPets: [],
    unlockedSkins: [],
    unlockRulesVersion: 3,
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
  const [leaderboard, setLeaderboard] = useState([]);
  const [leaderboardLoading, setLeaderboardLoading] = useState(false);
  const [leaderboardActive, setLeaderboardActive] = useState(false);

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
    if (state.petType === 'spiderman') return 'Spider-Man';
    if (state.petType === 'jake') return 'Jake';
    if (state.petType === 'finn') return 'Finn';
    if (state.petType === 'astrocat') return 'Gato Cósmico';
    if (state.petType === 'bmo') return 'BMO';
    const found = PET_CATALOG.find((p) => p.id === state.petType);
    return found ? found.name : 'Axo';
  }, [state.petName, state.petType, state.userName]);

  const todaySpreadOk = useMemo(() => {
    const logs = Array.isArray(state.todayLogs) ? state.todayLogs : [];
    if (logs.length < 2) return false;
    const now = new Date();
    const times = logs
      .map((l) => {
        if (typeof l.ts === 'number' && Number.isFinite(l.ts)) return l.ts;
        const [hh, mm] = String(l.time || '00:00').split(':').map(Number);
        return new Date(now.getFullYear(), now.getMonth(), now.getDate(), hh || 0, mm || 0).getTime();
      })
      .sort((a, b) => a - b);
    return times[times.length - 1] - times[0] >= 60 * 60 * 1000;
  }, [state.todayLogs]);

  const recent30MinMl = useMemo(() => {
    const logs = Array.isArray(state.todayLogs) ? state.todayLogs : [];
    const nowMs = Date.now();
    const cutoff = nowMs - 30 * 60 * 1000;
    return logs.reduce((acc, l) => {
      const ts = typeof l.ts === 'number' ? l.ts : 0;
      return ts >= cutoff && ts <= nowMs ? acc + (Number(l.ml) || 0) : acc;
    }, 0);
  }, [state.todayLogs]);

  const hasGoodPaceToday = useMemo(() => {
    const logs = Array.isArray(state.todayLogs) ? state.todayLogs : [];
    if (logs.length < 3) return false;
    const now = new Date();
    const times = logs
      .map((l) => {
        if (typeof l.ts === 'number' && Number.isFinite(l.ts)) return l.ts;
        const [hh, mm] = String(l.time || '00:00').split(':').map(Number);
        return new Date(now.getFullYear(), now.getMonth(), now.getDate(), hh || 0, mm || 0).getTime();
      })
      .sort((a, b) => a - b);
    let spacedCount = 1;
    let lastTs = times[0];
    for (let i = 1; i < times.length; i++) {
      if (times[i] - lastTs >= 60 * 60 * 1000) {
        spacedCount++;
        lastTs = times[i];
      }
    }
    return spacedCount >= 3;
  }, [state.todayLogs]);

  const streakDays = useMemo(() => {
    const now = new Date();
    const cursor = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const savedSet = new Set(Array.isArray(state.savedDates) ? state.savedDates : []);
    let count = 0;
    const todayIso = formatDateKey(cursor);
    if ((state.dailyIntakeByDate[todayIso] || 0) >= Math.round(effectiveGoalMl * 0.8) && todaySpreadOk) {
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

  // Recompensa automática: +1 escudo cada 7 días seguidos de racha (máx. 5)
  useEffect(() => {
    if (!accountUid || cloudSyncedUid !== accountUid) return;
    const currentMilestone = Math.floor(streakDays / 7);
    const lastMilestone = Math.floor((Number(state.lastLifeRewardStreak) || 0) / 7);
    if (currentMilestone > lastMilestone && streakDays >= 7) {
      setState((prev) => ({
        ...prev,
        streakLives: Math.min(5, (Number(prev.streakLives) ?? 2) + 1),
        lastLifeRewardStreak: streakDays,
      }));
    }
  }, [streakDays, state.lastLifeRewardStreak, accountUid, cloudSyncedUid]);

  // Consumo automático de escudos si se perdió algún día reciente y alcanza para salvar la racha
  useEffect(() => {
    if (!accountUid || cloudSyncedUid !== accountUid) return;
    const lives = Number(state.streakLives) || 0;
    if (lives <= 0) return;

    const now = new Date();
    const cursor = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    cursor.setDate(cursor.getDate() - 1); // empezar desde ayer

    const savedSet = new Set(Array.isArray(state.savedDates) ? state.savedDates : []);
    const target = Math.round(baseGoalMl * 0.8);
    const missed = [];

    for (let i = 0; i < lives + 1; i++) {
      const k = formatDateKey(cursor);
      const val = state.dailyIntakeByDate[k] || 0;
      if (val >= target || savedSet.has(k)) {
        // Encontramos un día cubierto antes de la brecha
        if (missed.length > 0 && missed.length <= lives) {
          setState((prev) => {
            const prevSaved = Array.isArray(prev.savedDates) ? prev.savedDates : [];
            const nextSaved = Array.from(new Set([...prevSaved, ...missed]));
          return {
              ...prev,
              savedDates: nextSaved,
              streakLives: Math.max(0, (Number(prev.streakLives) || 0) - missed.length),
            };
          });
        }
        break;
      }
      missed.push(k);
      cursor.setDate(cursor.getDate() - 1);
    }
  }, [accountUid, cloudSyncedUid, todayKey, state.streakLives, state.dailyIntakeByDate, state.savedDates, baseGoalMl]);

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

  const addWater = useCallback((ml, label = 'Otro', customTs = null) => {
    const amount = Number(ml) || 0;
    if (amount <= 0) return;
    const now = new Date();
    const ts = typeof customTs === 'number' && Number.isFinite(customTs) ? customTs : now.getTime();
    const logDate = new Date(ts);
    const tk = formatDateKey(now);
    const time = `${String(logDate.getHours()).padStart(2, '0')}:${String(logDate.getMinutes()).padStart(2, '0')}`;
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
        todayLogs: [...prevLogs, { ml: amount, label, time, ts }],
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

  // Sincronizar automáticamente el documento público leaderboard/{uid}
  useEffect(() => {
    if (!accountEmail || !accountUid || cloudSyncedUid !== accountUid) return;
    if (!state.hasCompletedOnboarding) return;

    const lbRef = doc(db, 'leaderboard', accountUid);
    const publicData = {
      displayName: (state.userName || 'Jugador').trim() || 'Jugador',
      petType: state.petType || 'droplet',
      petName: petDisplayName,
      petPrimaryColor: state.petPrimaryColor || '#22D3EE',
      petSecondaryColor: state.petSecondaryColor || '#CEBDFF',
      humanOutfit: state.humanOutfit || 'hoodie',
      humanSkinColor: state.humanSkinColor || '#FFDDB5',
      humanGender: state.humanGender || 'male',
      humanHairColor: state.humanHairColor || '#3B2F2F',
      currentStreak: Number(streakDays) || 0,
      bestStreak: Number(bestStreakDays) || 0,
      todayPercent: Number(progressPercent) || 0,
      todayDate: todayKey,
    };

    setDoc(lbRef, publicData, { merge: true }).catch((e) => {
      console.warn('Error actualizando leaderboard público:', e);
    });
  }, [
    accountEmail,
    accountUid,
    cloudSyncedUid,
    state.hasCompletedOnboarding,
    state.userName,
    state.petType,
    state.petPrimaryColor,
    state.petSecondaryColor,
    state.humanOutfit,
    state.humanSkinColor,
    state.humanGender,
    state.humanHairColor,
    petDisplayName,
    streakDays,
    bestStreakDays,
    todaySpreadOk,
    recent30MinMl,
    hasGoodPaceToday,
    progressPercent,
    todayKey,
  ]);

  // Suscripción en tiempo real a la colección pública leaderboard solo cuando se visita Ranking
  useEffect(() => {
    if (!accountUid || !leaderboardActive) {
      return undefined;
    }
    setLeaderboardLoading(true);
    const q = query(collection(db, 'leaderboard'), orderBy('bestStreak', 'desc'), limit(100));
    const unsub = onSnapshot(
      q,
      (snap) => {
        const tk = formatDateKey(new Date());
        const items = snap.docs.map((d) => {
          const raw = d.data() || {};
          const isToday = raw.todayDate === tk;
        return {
            uid: d.id,
            displayName: raw.displayName || 'Jugador',
            petType: raw.petType || 'droplet',
            petName: raw.petName || 'Axo',
            petPrimaryColor: raw.petPrimaryColor || '#22D3EE',
            petSecondaryColor: raw.petSecondaryColor || '#CEBDFF',
            humanOutfit: raw.humanOutfit || 'hoodie',
            humanSkinColor: raw.humanSkinColor || '#FFDDB5',
            humanGender: raw.humanGender || 'male',
            humanHairColor: raw.humanHairColor || '#3B2F2F',
            currentStreak: Number(raw.currentStreak) || 0,
            bestStreak: Number(raw.bestStreak) || 0,
            todayPercent: isToday ? Number(raw.todayPercent) || 0 : 0,
            todayDate: raw.todayDate || '',
            cheersCount: Number(raw.cheersCount) || 0,
          };
        });

        items.sort((a, b) => {
          if (b.bestStreak !== a.bestStreak) return b.bestStreak - a.bestStreak;
          if (b.currentStreak !== a.currentStreak) return b.currentStreak - a.currentStreak;
          if (b.todayPercent !== a.todayPercent) return b.todayPercent - a.todayPercent;
          return a.displayName.localeCompare(b.displayName);
        });

        setLeaderboard(items);
        setLeaderboardLoading(false);
      },
      (err) => {
        console.warn('No se pudo suscribir al leaderboard:', err);
        setLeaderboardLoading(false);
      }
    );
    return () => unsub();
  }, [accountUid, leaderboardActive]);

  const cheeredTodaySet = useMemo(() => {
    if (state.cheersSentDate !== todayKey || !Array.isArray(state.cheersSentUids)) {
      return new Set();
    }
    return new Set(state.cheersSentUids);
  }, [state.cheersSentDate, state.cheersSentUids, todayKey]);

  const sendCheer = useCallback(
    async (targetUid) => {
      if (!targetUid || !accountUid || targetUid === accountUid) return false;
      const tk = formatDateKey(new Date());
      const alreadyList =
        state.cheersSentDate === tk && Array.isArray(state.cheersSentUids)
          ? state.cheersSentUids
          : [];
      if (alreadyList.includes(targetUid)) return false;

      // Guardar marca diaria local/nube inmediatamente para bloquear doble toque
      setState((prev) => {
        const prevList =
          prev.cheersSentDate === tk && Array.isArray(prev.cheersSentUids)
            ? prev.cheersSentUids
            : [];
        if (prevList.includes(targetUid)) return prev;
      return {
          ...prev,
          cheersSentDate: tk,
          cheersSentUids: [...prevList, targetUid],
          totalCheersSent: (Number(prev.totalCheersSent) || 0) + 1,
        };
      });

      try {
        await updateDoc(doc(db, 'leaderboard', targetUid), {
          cheersCount: increment(1),
        });
        return true;
      } catch (e) {
        console.warn('No se pudo enviar ¡Salud!:', e);
        return false;
      }
    },
    [accountUid, state.cheersSentDate, state.cheersSentUids]
  );

  const [newsBanner, setNewsBanner] = useState(null);
  const lastAnnouncedStreakRef = useRef(0);
  const lastAnnouncedTierRef = useRef('');
  const announcedTodayStreakRef = useRef('');

  const unlockedPetsSet = useMemo(() => {
    const base = [
      'droplet',
      'cat',
      'dog',
      'human',
      'crocodile',
      'blackhole',
      'star',
      'moon',
    ];
    const extra = Array.isArray(state.unlockedPets) ? state.unlockedPets : [];
    return new Set([...base, ...extra]);
  }, [state.unlockedPets]);

  // Migración única a reglas v3 (5, 10, 15, 20, 30 días): limpia desbloqueos de prueba previos
  useEffect(() => {
    if (!accountUid || cloudSyncedUid !== accountUid || !state.hasCompletedOnboarding) return;
    if (state.unlockRulesVersion === 3) return;

    const maxStreak = Math.max(streakDays, bestStreakDays);
    const validUnlocked = [];
    if (maxStreak >= 5) validUnlocked.push('bmo');
    if (maxStreak >= 10) validUnlocked.push('jake');
    if (maxStreak >= 15) validUnlocked.push('spiderman');
    if (maxStreak >= 20) validUnlocked.push('finn');
    if (maxStreak >= 30) validUnlocked.push('astrocat');

    const base = ['droplet', 'cat', 'dog', 'human', 'crocodile', 'blackhole', 'star', 'moon'];
    const keepCurrent = base.includes(state.petType) || validUnlocked.includes(state.petType);

    setState((prev) => ({
      ...prev,
      unlockedPets: validUnlocked,
      unlockRulesVersion: 3,
      petType: keepCurrent ? prev.petType : 'droplet',
      petVariant: keepCurrent ? prev.petVariant : 'classic',
    }));
  }, [
    accountUid,
    cloudSyncedUid,
    state.hasCompletedOnboarding,
    state.unlockRulesVersion,
    state.petType,
    streakDays,
    bestStreakDays,
    todaySpreadOk,
    recent30MinMl,
    hasGoodPaceToday,
  ]);

  const unlockedSkinsSet = useMemo(() => {
    const extra = Array.isArray(state.unlockedSkins) ? state.unlockedSkins : [];
    return new Set(extra);
  }, [state.unlockedSkins]);

  // Evaluar desbloqueos automáticos permanentes por racha (mascotas y skins)
  useEffect(() => {
    if (!accountUid || cloudSyncedUid !== accountUid || !state.hasCompletedOnboarding) return;
    const currentExtra = Array.isArray(state.unlockedPets) ? state.unlockedPets : [];
    const currentSet = new Set(currentExtra);
    const toUnlock = [];
    const maxStreak = Math.max(streakDays, bestStreakDays);

    if (maxStreak >= 5 && !currentSet.has('bmo')) toUnlock.push('bmo');
    if (maxStreak >= 10 && !currentSet.has('jake')) toUnlock.push('jake');
    if (maxStreak >= 15 && !currentSet.has('spiderman')) toUnlock.push('spiderman');
    if (maxStreak >= 20 && !currentSet.has('finn')) toUnlock.push('finn');
    if (maxStreak >= 30 && !currentSet.has('astrocat')) toUnlock.push('astrocat');

    const currentSkins = Array.isArray(state.unlockedSkins) ? state.unlockedSkins : [];
    const skinSet = new Set(currentSkins);
    const skinsToUnlock = [];
    if (maxStreak >= 20 && !skinSet.has('jake:cake')) skinsToUnlock.push('jake:cake');
    if (maxStreak >= 40 && !skinSet.has('finn:baby')) skinsToUnlock.push('finn:baby');
    if (maxStreak >= 30 && !skinSet.has('spiderman:venom')) skinsToUnlock.push('spiderman:venom');
    if (maxStreak >= 45 && !skinSet.has('spiderman:antivenom')) skinsToUnlock.push('spiderman:antivenom');
    if (maxStreak >= 60 && !skinSet.has('spiderman:miles')) skinsToUnlock.push('spiderman:miles');

    if (toUnlock.length > 0 || skinsToUnlock.length > 0) {
      setState((prev) => ({
        ...prev,
        unlockedPets: Array.from(new Set([...(prev.unlockedPets || []), ...toUnlock])),
        unlockedSkins: Array.from(new Set([...(prev.unlockedSkins || []), ...skinsToUnlock])),
      }));
      if (toUnlock.length > 0) {
        const firstId = toUnlock[0];
        const found = PET_CATALOG.find((p) => p.id === firstId);
        setNewsBanner({
          title: '¡NUEVA MASCOTA DESBLOQUEADA!',
          message: `Ya podés usar a ${found ? found.name : firstId} en Ajustes → Mascotas.`,
          icon: 'lock_open',
        });
        const t = setTimeout(() => setNewsBanner(null), 5000);
        return () => clearTimeout(t);
      }
    }
    return undefined;
  }, [
    accountUid,
    cloudSyncedUid,
    state.hasCompletedOnboarding,
    state.unlockedPets,
    state.unlockedSkins,
    streakDays,
    bestStreakDays,
    todaySpreadOk,
    recent30MinMl,
    hasGoodPaceToday,
  ]);

  // Noticias de logros: racha del día cumplida (80%+) y niveles Bronce (10), Plata (20), Oro (30)
  // Persistido en localStorage por cuenta para que cada logro salga UNA sola vez
  useEffect(() => {
    if (!accountUid || cloudSyncedUid !== accountUid) return;
    const storageKey = `axo_announced_${accountUid}`;
    let saved = { tiers: [], todayKey: '' };
    try {
      const raw = localStorage.getItem(storageKey);
      if (raw) saved = { ...saved, ...JSON.parse(raw) };
    } catch {
      // ignore
    }

    const tier =
      streakDays >= 30 ? 'Oro' : streakDays >= 20 ? 'Plata' : streakDays >= 10 ? 'Bronce' : '';
    if (tier && !saved.tiers.includes(tier) && streakDays > lastAnnouncedStreakRef.current) {
      saved.tiers = [...saved.tiers, tier];
      lastAnnouncedStreakRef.current = streakDays;
      try {
        localStorage.setItem(storageKey, JSON.stringify(saved));
      } catch {
        // ignore
      }
      setNewsBanner({
        title: `¡LOGRO: RACHA ${tier.toUpperCase()}!`,
        message: `Alcanzaste ${streakDays} días seguidos de hidratación.`,
        icon: 'workspace_premium',
      });
      const t = setTimeout(() => setNewsBanner(null), 5000);
      return () => clearTimeout(t);
    }
    if (progressPercent >= 80 && saved.todayKey !== todayKey && streakDays > 0) {
      saved.todayKey = todayKey;
      try {
        localStorage.setItem(storageKey, JSON.stringify(saved));
      } catch {
        // ignore
      }
      setNewsBanner({
        title: '¡RACHA DEL DÍA CUMPLIDA!',
        message: `Llegaste al ${progressPercent}% hoy. ¡Llevás ${streakDays} ${streakDays === 1 ? 'día' : 'días'}!`,
        icon: 'local_fire_department',
      });
      const t = setTimeout(() => setNewsBanner(null), 5000);
      return () => clearTimeout(t);
    }
    lastAnnouncedStreakRef.current = streakDays;
  }, [accountUid, cloudSyncedUid, streakDays, progressPercent, todayKey]);

  // Escucha en tiempo real de cambios remotos (ej. vidas o mascotas desde Panel Admin)
  useEffect(() => {
    if (!accountUid || cloudSyncedUid !== accountUid) return undefined;
    const unsub = onSnapshot(doc(db, 'axo_users', accountUid), (snap) => {
      if (!snap.exists()) return;
      const remote = snap.data() || {};
      setState((prev) => {
        const nextLives =
          typeof remote.streakLives === 'number'
            ? Math.min(5, Math.max(0, remote.streakLives))
            : prev.streakLives;
        const nextPets = Array.isArray(remote.unlockedPets)
          ? remote.unlockedPets
          : prev.unlockedPets;
        if (
          nextLives === prev.streakLives &&
          JSON.stringify(nextPets) === JSON.stringify(prev.unlockedPets)
        ) {
          return prev;
        }
        return {
          ...prev,
          streakLives: nextLives,
          unlockedPets: nextPets,
        };
      });
    });
    return () => unsub();
  }, [accountUid, cloudSyncedUid]);

  // Clima automático del día por IP + Open-Meteo (sin permisos de ubicación, 1 vez por día)
  useEffect(() => {
    if (!accountUid || cloudSyncedUid !== accountUid || state.climateAuto === false) return;
    const cacheKey = `axo_weather_cache_${accountUid}`;
    try {
      const raw = localStorage.getItem(cacheKey);
      if (raw) {
        const cached = JSON.parse(raw);
        if (cached && cached.date === todayKey) return;
      }
    } catch {
      // ignore
    }

    let cancelled = false;
    (async () => {
      try {
        const ipRes = await fetch('https://ipwho.is/');
        if (!ipRes.ok) return;
        const ipData = await ipRes.json();
        if (!ipData || ipData.success === false) return;
        const lat = Number(ipData.latitude);
        const lon = Number(ipData.longitude);
        if (!Number.isFinite(lat) || !Number.isFinite(lon)) return;

        const wRes = await fetch(
          `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&daily=temperature_2m_max&current=temperature_2m&timezone=auto&forecast_days=1`,
        );
        if (!wRes.ok) return;
        const wData = await wRes.json();
        const currentTemp = Number(wData?.current?.temperature_2m);
        const maxTemp = Number(wData?.daily?.temperature_2m_max?.[0]);
        const refTemp = Number.isFinite(maxTemp)
          ? Math.max(maxTemp, Number.isFinite(currentTemp) ? currentTemp : maxTemp)
          : currentTemp;
        if (!Number.isFinite(refTemp) || cancelled) return;

        const nextClimate = refTemp >= 30 ? 'heat' : 'normal';
        try {
          localStorage.setItem(
            cacheKey,
            JSON.stringify({
              date: todayKey,
              temp: Math.round(refTemp),
              city: ipData.city || '',
              mode: nextClimate,
            }),
          );
        } catch {
          // ignore
        }
        setState((prev) =>
          prev.climateMode === nextClimate ? prev : { ...prev, climateMode: nextClimate },
        );
      } catch {
        // Silencioso si no hay internet o falla la API
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [accountUid, cloudSyncedUid, todayKey, state.climateAuto]);

  return {
    isAuthenticated: Boolean(accountEmail),
    cloudLoading,
    accountEmail,
    accountUid,
    leaderboard,
    leaderboardLoading,
    setLeaderboardActive,
    cheeredTodaySet,
    sendCheer,
    unlockedPetsSet,
    unlockedSkinsSet,
    newsBanner,
    dismissNewsBanner: () => setNewsBanner(null),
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
    todaySpreadOk,
    recent30MinMl,
    hasGoodPaceToday,
    streakLives: Math.min(5, Math.max(0, Number(state.streakLives ?? 2))),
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

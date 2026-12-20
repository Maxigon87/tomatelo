import { doc, setDoc, serverTimestamp } from 'firebase/firestore';
import { getToken, onMessage } from 'firebase/messaging';
import { db, VAPID_KEY, getFirebaseMessagingIfSupported } from '../firebase';

const COLLECTION = 'web_push_subscriptions';
const TOKEN_STORAGE_KEY = 'axo_fcm_token_v1';

let foregroundAttached = false;

function buildSubDocId(email) {
  const clean = (email || 'anon').trim().toLowerCase();
  return clean.replace(/[^a-z0-9._-]/g, '_');
}

export function getPushEnvironment() {
  if (typeof window === 'undefined') {
    return { supported: false, isIOS: false, isStandalone: false, permission: 'default' };
  }
  const ua = window.navigator.userAgent || '';
  const isIOS =
    (/iPad|iPhone|iPod/.test(ua) ||
      (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1)) &&
    !window.MSStream;
  const isStandalone =
    window.matchMedia?.('(display-mode: standalone)').matches ||
    window.navigator.standalone === true;
  const supported =
    'serviceWorker' in navigator && 'Notification' in window && 'PushManager' in window;
  const permission = 'Notification' in window ? Notification.permission : 'unsupported';
  return { supported, isIOS, isStandalone, permission };
}

export function hasLocalPushSubscription() {
  try {
    const env = getPushEnvironment();
    return env.permission === 'granted' && Boolean(localStorage.getItem(TOKEN_STORAGE_KEY));
  } catch {
    return false;
  }
}

export async function attachForegroundPushHandler() {
  if (foregroundAttached) return;
  try {
    const messaging = await getFirebaseMessagingIfSupported();
    if (!messaging) return;
    foregroundAttached = true;
    onMessage(messaging, async (payload) => {
      if (Notification.permission !== 'granted') return;
      const title = payload?.notification?.title || 'Axo Hidratación';
      const body = payload?.notification?.body || '¡Hora de tomar un vaso de agua! 💧';
      const reg = await navigator.serviceWorker?.ready;
      if (reg?.showNotification) {
        reg.showNotification(title, {
          body,
          icon: '/icons/Icon-192.png',
          badge: '/icons/Icon-192.png',
          tag: 'axo-hydration-reminder',
          data: { url: payload?.data?.url || '/' },
        });
      }
    });
  } catch {
    // Ignorar en navegadores sin soporte
  }
}

export function getBrowserTimezone() {
  try {
    return Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC';
  } catch {
    return 'UTC';
  }
}

export async function syncReminderSettingsToFirestore({
  email,
  remindersEnabled,
  wakeTime,
  sleepTime,
  reminderFrequency,
  petName,
  petType,
  token,
}) {
  if (!email) return;
  const docRef = doc(db, COLLECTION, buildSubDocId(email));
  const payload = {
    email: email.trim().toLowerCase(),
    remindersEnabled: Boolean(remindersEnabled),
    wakeTime: wakeTime || '07:30',
    sleepTime: sleepTime || '23:00',
    reminderFrequency: reminderFrequency || 'Cada 2 h',
    petName: petName || 'Axo',
    petType: petType || 'droplet',
    timezone: getBrowserTimezone(),
    updatedAt: serverTimestamp(),
  };
  if (token) {
    payload.fcmToken = token;
  }
  await setDoc(docRef, payload, { merge: true });
}

export async function disableWebPushReminders(email) {
  try {
    await syncReminderSettingsToFirestore({
      email,
      remindersEnabled: false,
      token: localStorage.getItem(TOKEN_STORAGE_KEY) || undefined,
    });
    return { ok: true, message: 'Recordatorios desactivados.' };
  } catch (e) {
    return { ok: false, message: `No se pudo sincronizar: ${e.message || e}` };
  }
}

export async function enableWebPushAndSave({
  email,
  wakeTime,
  sleepTime,
  reminderFrequency,
  petName,
  petType,
}) {
  const env = getPushEnvironment();
  if (env.isIOS && !env.isStandalone) {
    return {
      ok: false,
      permission: env.permission,
      message:
        'En iPhone/iPad primero agregá la web a inicio (Safari → Compartir → "Agregar a inicio") y abrila desde ese ícono.',
    };
  }

  if (!env.supported) {
    return {
      ok: false,
      permission: env.permission,
      message: 'Este navegador no soporta notificaciones Web Push (asegurate de abrirla con HTTPS).',
    };
  }

  try {
    // CRÍTICO en iOS Safari: pedir permiso ANTES de cualquier otro await para no perder el gesto del usuario
    const permission =
      Notification.permission === 'granted'
        ? 'granted'
        : await Notification.requestPermission();

    if (permission !== 'granted') {
      await syncReminderSettingsToFirestore({
        email,
        remindersEnabled: false,
        wakeTime,
        sleepTime,
        reminderFrequency,
        petName,
        petType,
      });
      return {
        ok: false,
        permission,
        message: 'Permiso denegado. Habilitalo desde los ajustes de notificaciones del teléfono.',
      };
    }

    await navigator.serviceWorker.register('/sw.js');
    const readyRegistration = await navigator.serviceWorker.ready;

    const messaging = await getFirebaseMessagingIfSupported();
    if (!messaging) {
      return {
        ok: false,
        permission,
        message: 'Firebase Messaging no está soportado en este navegador.',
      };
    }

    const fcmToken = await getToken(messaging, {
      vapidKey: VAPID_KEY,
      serviceWorkerRegistration: readyRegistration,
    });

    if (!fcmToken) {
      return {
        ok: false,
        permission,
        message: 'No se pudo obtener el token FCM del dispositivo.',
      };
    }

    localStorage.setItem(TOKEN_STORAGE_KEY, fcmToken);
    attachForegroundPushHandler();

    await syncReminderSettingsToFirestore({
      email,
      remindersEnabled: true,
      wakeTime,
      sleepTime,
      reminderFrequency,
      petName,
      petType,
      token: fcmToken,
    });

    return {
      ok: true,
      permission,
      token: fcmToken,
      message: '¡Listo! Este dispositivo quedó vinculado para recibir notificaciones push.',
    };
  } catch (e) {
    return {
      ok: false,
      permission: env.permission,
      message: `No se pudo activar Web Push: ${e.message || e}`,
    };
  }
}

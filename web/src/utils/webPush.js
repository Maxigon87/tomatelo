import { doc, setDoc, serverTimestamp } from 'firebase/firestore';
import { getToken } from 'firebase/messaging';
import { db, VAPID_KEY, getFirebaseMessagingIfSupported } from '../firebase';

const COLLECTION = 'web_push_subscriptions';
const TOKEN_STORAGE_KEY = 'axo_fcm_token_v1';

function buildSubDocId(email) {
  const clean = (email || 'anon').trim().toLowerCase();
  return clean.replace(/[^a-z0-9._-]/g, '_');
}

export function getPushEnvironment() {
  if (typeof window === 'undefined') {
    return { supported: false, isIOS: false, isStandalone: false, permission: 'default' };
  }
  const ua = window.navigator.userAgent || '';
  const isIOS = /iPad|iPhone|iPod/.test(ua) && !window.MSStream;
  const isStandalone =
    window.matchMedia?.('(display-mode: standalone)').matches ||
    window.navigator.standalone === true;
  const supported = 'serviceWorker' in navigator && 'Notification' in window;
  const permission = supported ? Notification.permission : 'unsupported';
  return { supported, isIOS, isStandalone, permission };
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
  if (!env.supported) {
    return {
      ok: false,
      permission: env.permission,
      message: env.isIOS
        ? 'En iPhone: abrí Safari → Compartir → "Agregar a inicio" y abrila desde ese ícono.'
        : 'Este navegador no soporta notificaciones push.',
    };
  }

  try {
    const registration = await navigator.serviceWorker.register('/sw.js');
    const permission = await Notification.requestPermission();
    if (permission !== 'granted') {
      await syncReminderSettingsToFirestore({
        email,
        remindersEnabled: false,
        wakeTime,
        sleepTime,
        reminderFrequency,
      });
      return {
        ok: false,
        permission,
        message: 'Permiso denegado. Habilitalo desde los ajustes del sistema.',
      };
    }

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
      serviceWorkerRegistration: registration,
    });

    if (!fcmToken) {
      return {
        ok: false,
        permission,
        message: 'No se pudo obtener el token FCM.',
      };
    }

    localStorage.setItem(TOKEN_STORAGE_KEY, fcmToken);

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
      message: 'Notificaciones push activadas y guardadas en Firebase.',
    };
  } catch (e) {
    return {
      ok: false,
      permission: env.permission,
      message: `No se pudo activar Web Push: ${e.message || e}`,
    };
  }
}

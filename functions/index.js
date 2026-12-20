const { onSchedule } = require('firebase-functions/v2/scheduler');
const { logger } = require('firebase-functions');
const admin = require('firebase-admin');

if (!admin.apps.length) {
  admin.initializeApp();
}

const db = admin.firestore();
const COLLECTION = 'web_push_subscriptions';

function parseHHMMToMinutes(hhmm, fallbackMinutes) {
  if (typeof hhmm !== 'string' || !hhmm.includes(':')) return fallbackMinutes;
  const [hStr, mStr] = hhmm.split(':');
  const h = Number(hStr);
  const m = Number(mStr);
  if (!Number.isFinite(h) || !Number.isFinite(m)) return fallbackMinutes;
  return h * 60 + m;
}

function getFrequencyMinutes(label) {
  switch (label) {
    case 'Cada 1 h':
      return 60;
    case 'Cada 2 h':
      return 120;
    case 'Cada 3 h':
      return 180;
    case 'Si falta agua':
      return 90;
    default:
      return 120;
  }
}

function getLocalMinutesInTimezone(date, timezone) {
  try {
    const formatter = new Intl.DateTimeFormat('en-GB', {
      timeZone: timezone || 'UTC',
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    });
    const parts = formatter.formatToParts(date);
    const hour = Number(parts.find((p) => p.type === 'hour')?.value ?? '0');
    const minute = Number(parts.find((p) => p.type === 'minute')?.value ?? '0');
    return hour * 60 + minute;
  } catch {
    return date.getUTCHours() * 60 + date.getUTCMinutes();
  }
}

function isWithinActiveRange(nowMin, wakeMin, sleepMin) {
  if (wakeMin === sleepMin) return true;
  if (wakeMin < sleepMin) {
    return nowMin >= wakeMin && nowMin <= sleepMin;
  }
  // Rango que cruza medianoche
  return nowMin >= wakeMin || nowMin <= sleepMin;
}

function buildReminderMessages(petName) {
  const name = petName || 'Axo';
  return [
    {
      title: `${name} tiene sed 👾`,
      body: 'Un vasito de agua y seguimos cuidando la racha.',
    },
    {
      title: 'Pausa rápida 💧',
      body: `Estirá un segundo y sumá un sorbo para ${name}.`,
    },
    {
      title: '¡Cuidá tu racha! 🔥',
      body: 'Un vaso ahora te acerca al 80% de hoy.',
    },
    {
      title: `Recordatorio de ${name} ✨`,
      body: 'Tu cuerpo te lo va a agradecer. ¡Tomá agua!',
    },
    {
      title: '¡Hora de recargar! 🚰',
      body: 'Un toque en la app y sumás +250 ml.',
    },
  ];
}

exports.sendHydrationWebPushReminders = onSchedule(
  {
    schedule: 'every 15 minutes',
    timeZone: 'UTC',
    retryCount: 0,
  },
  async () => {
    const now = new Date();
    const nowMs = now.getTime();

    const snap = await db
      .collection(COLLECTION)
      .where('remindersEnabled', '==', true)
      .get();

    if (snap.empty) {
      logger.info('No hay usuarios con recordatorios activos.');
      return;
    }

    let sentCount = 0;
    let invalidCount = 0;

    for (const docSnap of snap.docs) {
      const data = docSnap.data();
      const token = data.fcmToken;
      if (!token || typeof token !== 'string') {
        continue;
      }

      const wakeMin = parseHHMMToMinutes(data.wakeTime, 7 * 60 + 30);
      const sleepMin = parseHHMMToMinutes(data.sleepTime, 23 * 60);
      const nowLocalMin = getLocalMinutesInTimezone(now, data.timezone || 'UTC');

      if (!isWithinActiveRange(nowLocalMin, wakeMin, sleepMin)) {
        continue;
      }

      const freqMin = getFrequencyMinutes(data.reminderFrequency);
      const lastSentAt = data.lastSentAt?.toMillis ? data.lastSentAt.toMillis() : 0;
      const elapsedMin = (nowMs - lastSentAt) / 60000;

      // Margen de 2 minutos para evitar desfasajes del scheduler
      if (lastSentAt > 0 && elapsedMin < freqMin - 2) {
        continue;
      }

      const messages = buildReminderMessages(data.petName);
      const chosen = messages[Math.floor(Math.random() * messages.length)];

      try {
        await admin.messaging().send({
          token,
          notification: {
            title: chosen.title,
            body: chosen.body,
          },
          data: {
            url: '/',
          },
          webpush: {
            headers: {
              Urgency: 'high',
            },
            fcmOptions: {
              link: '/',
            },
            notification: {
              title: chosen.title,
              body: chosen.body,
              icon: '/icons/Icon-192.png',
              badge: '/icons/Icon-192.png',
              tag: 'axo-hydration-reminder',
              renotify: true,
            },
          },
        });

        await docSnap.ref.update({
          lastSentAt: admin.firestore.FieldValue.serverTimestamp(),
        });
        sentCount++;
      } catch (err) {
        const code = err?.code || '';
        logger.warn(`Error enviando push a ${docSnap.id}: ${code}`);
        if (
          code === 'messaging/registration-token-not-registered' ||
          code === 'messaging/invalid-registration-token'
        ) {
          await docSnap.ref.update({
            remindersEnabled: false,
            fcmToken: admin.firestore.FieldValue.delete(),
            tokenInvalidatedAt: admin.firestore.FieldValue.serverTimestamp(),
          });
          invalidCount++;
        }
      }
    }

    logger.info(`Recordatorios Web Push enviados: ${sentCount}, tokens limpiados: ${invalidCount}`);
  }
);


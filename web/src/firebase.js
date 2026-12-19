import { initializeApp, getApps, getApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
import { getMessaging, isSupported } from 'firebase/messaging';

export const firebaseConfig = {
  apiKey: 'AIzaSyAR51t2JUZCO_xhy2hxWtCpKZARFWrNnDI',
  authDomain: 'tomatelo.firebaseapp.com',
  projectId: 'tomatelo',
  storageBucket: 'tomatelo.firebasestorage.app',
  messagingSenderId: '694721152780',
  appId: '1:694721152780:web:517575c5c2ae1488f36b29',
};

export const VAPID_KEY =
  'BEx9VE_vP8Y8QTPMWAym0_VBeCwxq5aciipIvI42Co9zewwqiEmgg0mj2suMgmC7zh-CC5RFB7QYdSGyq28Wk7Q';

export const firebaseApp = getApps().length > 0 ? getApp() : initializeApp(firebaseConfig);
export const auth = getAuth(firebaseApp);
export const db = getFirestore(firebaseApp);

export async function getFirebaseMessagingIfSupported() {
  try {
    const supported = await isSupported();
    if (!supported) return null;
    return getMessaging(firebaseApp);
  } catch {
    return null;
  }
}


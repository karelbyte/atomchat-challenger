import * as admin from 'firebase-admin';

if (!admin.apps.length) {
  const serviceAccountJson = process.env.FIREBASE_SERVICE_ACCOUNT;
  if (serviceAccountJson) {
    const credential = admin.credential.cert(JSON.parse(serviceAccountJson) as admin.ServiceAccount);
    admin.initializeApp({ credential });
  } else {
    admin.initializeApp();
  }
}

export const db = admin.firestore();

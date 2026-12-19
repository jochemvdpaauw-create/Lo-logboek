// Diagnose: telt alleen het aantal documenten per verzameling (geen inhoud, logs zijn openbaar).
import { initializeApp, cert } from 'firebase-admin/app';
import { getFirestore } from 'firebase-admin/firestore';
initializeApp({ credential: cert(JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT)) });
const db = getFirestore();
for (const c of ['instellingen', 'metingen', 'afspraken', 'import', 'pushTokens']) console.log(c, (await db.collection(c).count().get()).data().count);
for (const m of ['2026-11', '2026-12']) console.log('months/' + m, (await db.collection(`months/${m}/events`).count().get()).data().count);

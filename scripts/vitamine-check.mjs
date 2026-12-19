// Stuurt een pushmelding als vitamine D of K vandaag nog niet is afgevinkt.
// Draait dagelijks via GitHub Actions. Nodig: secret FIREBASE_SERVICE_ACCOUNT (JSON).
import { initializeApp, cert } from 'firebase-admin/app';
import { getFirestore } from 'firebase-admin/firestore';
import { getMessaging } from 'firebase-admin/messaging';

const sa = JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT || '{}');
if (!sa.project_id) { console.error('FIREBASE_SERVICE_ACCOUNT ontbreekt'); process.exit(1); }
initializeApp({ credential: cert(sa) });
const db = getFirestore(), fcm = getMessaging();
const TEST = process.env.TEST === 'true';

// begin van vandaag in Amsterdam, in ms
const tz = 'Europe/Amsterdam', now = new Date();
const ymd = new Intl.DateTimeFormat('en-CA', { timeZone: tz, year: 'numeric', month: '2-digit', day: '2-digit' }).format(now);
const off = (() => { const p = new Intl.DateTimeFormat('en-US', { timeZone: tz, timeZoneName: 'shortOffset' }).formatToParts(now).find(x => x.type === 'timeZoneName').value; const m = p.match(/GMT([+-]\d+)?(?::(\d+))?/); return ((+(m[1] || 0)) * 60 + (m[2] ? Math.sign(+m[1]) * +m[2] : 0)); })();
const start = Date.parse(ymd + 'T00:00:00Z') - off * 60000;

const snap = await db.collection(`months/${ymd.slice(0, 7)}/events`).where('t', '>=', start).get();
const types = new Set(snap.docs.map(d => d.data().type));
const mist = [];
if (!types.has('vitD')) mist.push('vitamine D');
if (!types.has('vitK')) mist.push('vitamine K');
console.log(ymd, 'gevonden:', [...types].join(',') || '-', '| ontbreekt:', mist.join(', ') || 'niets');

if (!mist.length && !TEST) { console.log('Alles gegeven, geen melding.'); process.exit(0); }
const body = TEST ? 'Testmelding: meldingen werken op dit apparaat.' : `Lo heeft vandaag nog geen ${mist.join(' en ')} gehad.`;

const toks = await db.collection('pushTokens').get();
if (toks.empty) { console.log('Geen apparaten aangemeld.'); process.exit(0); }
for (const d of toks.docs) {
  const token = d.data().token;
  try {
    await fcm.send({ token, data: { title: "Lo's vitamines", body, tag: 'vitamine' }, webpush: { headers: { Urgency: 'high', TTL: '10800' } } });
    console.log('verstuurd naar', d.id.slice(0, 12) + '…');
  } catch (e) {
    console.log('mislukt', d.id.slice(0, 12) + '…', e.code);
    if (['messaging/registration-token-not-registered', 'messaging/invalid-registration-token', 'messaging/invalid-argument'].includes(e.code)) await d.ref.delete();
  }
}

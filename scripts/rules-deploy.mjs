// Zet firestore.rules live in Firebase.
import { GoogleAuth } from 'google-auth-library';
import { readFileSync } from 'fs';
const sa = JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT || '{}');
const p = sa.project_id;
const c = await new GoogleAuth({ credentials: sa, scopes: ['https://www.googleapis.com/auth/cloud-platform'] }).getClient();
const base = `https://firebaserules.googleapis.com/v1/projects/${p}`;
const content = readFileSync('firestore.rules', 'utf8');
let rs;
try { rs = (await c.request({ url: base + '/rulesets', method: 'POST', data: { source: { files: [{ name: 'firestore.rules', content }] } } })).data; }
catch (e) { console.error('Ruleset fout:', JSON.stringify(e.response?.data)); process.exit(1); }
console.log('Ruleset', rs.name);
const name = `projects/${p}/releases/cloud.firestore`;
try { await c.request({ url: `https://firebaserules.googleapis.com/v1/${name}`, method: 'PATCH', data: { release: { name, rulesetName: rs.name } } }); console.log('Release bijgewerkt'); }
catch (e) { console.log('PATCH mislukt', e.response?.status, '- probeer aanmaken'); await c.request({ url: base + '/releases', method: 'POST', data: { name, rulesetName: rs.name } }); console.log('Release aangemaakt'); }

// Zet firestore.rules live in Firebase.
import { GoogleAuth } from 'google-auth-library';
import { readFileSync } from 'fs';
const sa = JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT || '{}');
const p = sa.project_id;
const c = await new GoogleAuth({ credentials: sa, scopes: ['https://www.googleapis.com/auth/cloud-platform'] }).getClient();
const R = 'https://firebaserules.googleapis.com/v1/';
const show = e => JSON.stringify(e.response?.data?.error?.message || e.message);
try { const r = (await c.request({ url: R + `projects/${p}/releases` })).data; console.log('Releases:', (r.releases || []).map(x => x.name).join(', ') || 'geen'); } catch (e) { console.log('Releases lezen mislukt', show(e)); }
try { const d = (await c.request({ url: `https://firestore.googleapis.com/v1/projects/${p}/databases` })).data; console.log('Databases:', (d.databases || []).map(x => x.name.split('/').pop()).join(', ')); } catch (e) { console.log('Databases lezen mislukt', show(e)); }
if (process.env.MAAK_DB === 'true') {
  try { const d = (await c.request({ url: `https://firestore.googleapis.com/v1/projects/${p}/databases?databaseId=(default)`, method: 'POST', data: { locationId: 'europe-west1', type: 'FIRESTORE_NATIVE' } })).data; console.log('Database aanmaken:', d.name || 'gestart'); await new Promise(r => setTimeout(r, 60000)); }
  catch (e) { console.log('Database aanmaken mislukt', e.response?.status, show(e)); }
}
const content = readFileSync('firestore.rules', 'utf8');
const rs = (await c.request({ url: R + `projects/${p}/rulesets`, method: 'POST', data: { source: { files: [{ name: 'firestore.rules', content }] } } })).data;
console.log('Ruleset', rs.name);
const name = `projects/${p}/releases/cloud.firestore`;
try { await c.request({ url: R + name, method: 'PATCH', data: { release: { name, rulesetName: rs.name } } }); console.log('Release bijgewerkt'); }
catch (e) {
  console.log('PATCH mislukt', e.response?.status, show(e));
  try { await c.request({ url: R + `projects/${p}/releases`, method: 'POST', data: { name, rulesetName: rs.name } }); console.log('Release aangemaakt'); }
  catch (x) { console.log('POST mislukt', x.response?.status, show(x)); process.exit(1); }
}

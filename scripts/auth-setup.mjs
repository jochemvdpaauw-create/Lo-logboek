// Eenmalig: zet TOTP-MFA aan en voegt het GitHub Pages-domein toe aan de toegestane domeinen.
// Vereist: Firebase Authentication geüpgraded naar Identity Platform, secret FIREBASE_SERVICE_ACCOUNT.
import { GoogleAuth } from 'google-auth-library';
const sa = JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT || '{}');
if (!sa.project_id) { console.error('FIREBASE_SERVICE_ACCOUNT ontbreekt'); process.exit(1); }
const auth = new GoogleAuth({ credentials: sa, scopes: ['https://www.googleapis.com/auth/cloud-platform'] });
const client = await auth.getClient();
const url = `https://identitytoolkit.googleapis.com/admin/v2/projects/${sa.project_id}/config`;
const cur = (await client.request({ url })).data;
const domains = new Set(cur.authorizedDomains || []);
domains.add('jochemvdpaauw-create.github.io');
const mfa = { ...(cur.mfa || {}), providerConfigs: [{ state: 'ENABLED', totpProviderConfig: { adjacentIntervals: 5 } }] };
const r = await client.request({ url: url + '?updateMask=mfa,authorizedDomains', method: 'PATCH', data: { mfa, authorizedDomains: [...domains] } });
console.log('MFA:', JSON.stringify(r.data.mfa));
console.log('Domeinen:', (r.data.authorizedDomains || []).join(', '));
const g = (r.data.signIn || {});
console.log('Inlogmethoden:', JSON.stringify(Object.keys(g)));

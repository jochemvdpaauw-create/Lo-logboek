# Lo's logboek

Een kleine web-app (PWA) om voedingen, luiers, vitamines, badjes en groei bij te houden.
Gegevens staan in Firebase Firestore en zijn alleen toegankelijk voor ingelogde, toegestane accounts.

## Vitamine-herinnering

`.github/workflows/vitamine.yml` draait elke dag om 18:30 UTC en stuurt een pushmelding naar aangemelde apparaten als vitamine D of K nog niet is afgevinkt. Nodig:
- `vapidKey` in `firebase-config.js` (Firebase → Projectinstellingen → Cloud Messaging → Web Push-certificaten).
- GitHub-secret `FIREBASE_SERVICE_ACCOUNT` met de JSON van een Firebase-serviceaccount.

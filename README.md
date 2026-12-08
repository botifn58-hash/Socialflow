# SocialHub Studio

Eine deutschsprachige Next.js-Anwendung für Social-Media-Planung. Das Dashboard enthält Video-Vorschau und Metadateneditor. Google/YouTube-OAuth und TikTok-Login sind als serverseitige Kontoverbindungen vorbereitet. Veröffentlichungen werden ausdrücklich **nicht** behauptet: Video-Speicher, persistente Posting-Aufträge, Background-Worker und die tatsächlichen Publisher-Adapter sind noch nicht implementiert.

## Voraussetzungen

- Node.js 20+
- PostgreSQL 15+
- Google Cloud OAuth Web Client mit aktivierter YouTube Data API v3
- TikTok Developer App mit Login Kit und ggf. Content Posting API-Freigabe

## Lokal starten

1. `cp .env.example .env` (Windows: Datei kopieren) und Umgebungswerte setzen.
2. Secrets erzeugen: `openssl rand -base64 32` für `TOKEN_ENCRYPTION_KEY` (muss 32 Bytes dekodieren) und `openssl rand -base64 48` für `SESSION_SECRET`.
3. Google OAuth-Webclient erstellen; autorisierte Redirect-URI muss exakt `http://localhost:3000/api/oauth/youtube/callback` lauten.
4. TikTok-App registrieren und Redirect-URI `http://localhost:3000/api/oauth/tiktok/callback` konfigurieren; Login Kit freischalten. Für Veröffentlichungsberechtigungen ist TikTok-App-Review notwendig.
5. `npm install`
6. `npm run db:generate && npm run db:migrate`
7. `npm run dev`

## Konten verbinden

- **YouTube / Google:** Im Dashboard auf Verbinden klicken und Google-Konto freigeben. OAuth fragt `openid`, `email`, `profile`, `youtube.readonly` und `youtube.upload` an, lädt den Kanal aus der offiziellen YouTube Data API und verschlüsselt Tokens serverseitig. Der Google-Login richtet gleichzeitig die Dashboard-Session ein.
- **TikTok:** Zuerst über YouTube/Google anmelden, danach TikTok verbinden. TikTok verlangt Login Kit und den `user.info.basic` Scope; `video.publish` hängt von der Freigabe und den aktuellen TikTok-Bedingungen ab. Redirect-URI und App-Status müssen im Entwicklerportal genehmigt sein.
- **Snapchat:** Keine Verbindung wird vorgetäuscht. Für Consumer-Konten wird hier keine nicht bestätigte Publishing-API erfunden; manuelle Veröffentlichung bleibt nötig, bis eine passende offizielle Snap-Freigabe verfügbar ist.

Die API-Secrets werden ausschließlich als Server-Umgebungsvariablen gesetzt. Niemals `.env` oder Tokens committen. `TOKEN_ENCRYPTION_KEY` muss in allen Umgebungen stabil bleiben, sonst können gespeicherte Tokens nicht mehr entschlüsselt werden.

## OAuth-/Konten-Endpunkte

- `GET /api/oauth/youtube/start` – startet Google OAuth mit zufälligem `state` und kurzlebigem HttpOnly-Cookie.
- `GET /api/oauth/youtube/callback` – prüft `state`, tauscht den Code serverseitig ein, lädt Google-Identität/Kanal, speichert verschlüsselte Tokens und stellt signierte HttpOnly-Session aus.
- `GET /api/oauth/tiktok/start` – benötigt bestehende Google-Session, startet TikTok Login.
- `GET /api/oauth/tiktok/callback` – prüft `state`, lädt TikTok-Profil und speichert verschlüsselte Tokens.
- `GET /api/accounts` – listet nur Konten der aktuellen Session.
- `DELETE /api/accounts/disconnect` mit JSON `{ "id": "..." }` – trennt ein eigenes Konto.

Die Session ist HMAC-signiert, HttpOnly, SameSite=Lax und Secure in Produktion. OAuth-State-Cookies sind kurzlebig und HttpOnly. Tokenfelder werden mit AES-256-GCM verschlüsselt. OAuth-Zugangsdaten kommen niemals ins Client-Bundle.

## Noch erforderlich, bevor Veröffentlichungen funktionieren

Kontoverbindung ist nicht gleich Publisher. YouTube-Video-Upload via resumable upload, TikTok Content Posting API-Initiierung/Status-Polling, privater Objekt-Speicher, Upload-Validierung, durable Redis/BullMQ-Jobs, idempotente Wiederholungen, Post-CRUD APIs, CSRF-/Rate-Limits, Abbruch/Bearbeitung sowie Tests müssen separat ergänzt werden. Es gibt keinen Fake-Erfolg. Google kann OAuth scopes verifizieren müssen; TikTok kann Direct Post verweigern, bis Audit abgeschlossen ist. Snapchat bleibt manuell, falls kein freigegebenes Produkt passt.

## Sicherheit/Deployment

- Setze Produktions-Redirect-URIs exakt auf die HTTPS-Domain und dieselben Werte im Provider-Portal.
- Nutze einen Secret Manager (z.B. Hosting-Provider Environment Variables), nicht GitHub-Dateien.
- PostgreSQL muss Backups und TLS nutzen. Redis nur privat erreichbar machen.
- Verwende eine separate OAuth-App für Entwicklung und Produktion und rotiere kompromittierte Schlüssel.
- Migration nach Schemaänderung mit `npm run db:migrate`; für Deployments Prisma-Migrationspipeline einrichten.

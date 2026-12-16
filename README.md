# Schreibtisch buchen

Interne Next.js-Anwendung zur Reservierung eines Schreibtischs für einen ganzen
Kalendertag am Standort Berlin (Europe/Berlin).

## Lokal starten

Voraussetzungen: Node.js ab 22.18, npm und Docker mit Compose.
Starte PostgreSQL und warte, bis die Datenbank erreichbar ist:

```sh
docker compose up -d --wait db
```

Lege einmalig die lokale Konfiguration an, falls noch keine `.env.local`
vorhanden ist:

```sh
cp .env.example .env.local
printf 'OFFICE_SESSION_SECRET=%s\n' "$(openssl rand -hex 32)" >> .env.local
```

Starte anschließend die Anwendung:

```sh
npm ci
npm run migrate
npm run seed
npm run dev
```

Öffne http://localhost:3000. Melde dich mit `test-anna` / `anna-test`
oder `test-ben` / `ben-test` an. Die gezeigten Passwörter sind lokale
Beispiele. `dev`, `migrate` und `seed` lesen die lokale Konfiguration aus
`.env.local`, die nicht in Git eingecheckt wird. Ein Produktionsbuild hat
keinen Anmelde- oder Buchungszugriff.

`npm run migrate` führt ausstehende SQL-Migrationen aus und kann erneut
ausgeführt werden. `npm run seed` lädt separat den Beispielstandort und
die Beispieltische; führe es nur für Entwicklungs- und Testdatenbanken aus.

Mit `docker compose down` stoppst du die Datenbank. Die Daten bleiben im
Docker-Volume erhalten.

## Prüfungen

Setze `DATABASE_URL` für die folgenden Befehle auf eine **separate, leere
Testdatenbank**. Die Tests schreiben und löschen dort Buchungen.
Playwright startet den lokalen Entwicklungsserver auf Port 3100 selbst
und konfiguriert eigene Testkonten.

```sh
npm ci
npm run typecheck
npm run lint
npm run build
npm run migrate
npm run seed
npm run test:integration
npx playwright install chromium
npm run test:e2e
```

GitHub Actions führt dieselben Prüfungen mit PostgreSQL 17 aus und
installiert zusätzlich die Chromium-Systemabhängigkeiten.

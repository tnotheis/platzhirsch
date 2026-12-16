# Tasks

## 1. Datenbank und Buchungslogik

- [x] 1.1 Versionierte Migration für eindeutige, automatisch vergebene Buchungs-IDs ergänzen. Gegen PostgreSQL prüfen, dass bestehende Reservierungen erhalten bleiben und unterschiedliche IDs erhalten und die Eindeutigkeit von Tisch und Datum weiterhin gilt.
- [x] 1.2 Serverseitige Stornierung an Buchungs-ID, Sitzungsidentität, Standort und lokale Frist binden. Mit Integrationstests Erfolg, Freigabe und erneute Buchbarkeit, Fristgrenze, fehlende Sitzung, fremde Buchung sowie wiederholte und veraltete Anfragen nach Neubuchung abdecken.
- [x] 1.3 Verfügbarkeit um die Kennzeichnung eigener Reservierungen ergänzen. Mit Integrationstests prüfen, dass fremde Buchungen weiterhin nur als belegt erscheinen und bei parallelen Buchungsversuchen nach einer Freigabe genau eine neue Reservierung gespeichert wird.

## 2. Tagesansicht und Rückmeldung

- [x] 2.1 Storno-Server-Action und zugängliche Storno-Bedienung in der Tagesansicht ergänzen. Per Browsertest einen Tisch auswählen, buchen und die Bestätigung prüfen, dann per Tastatur stornieren und Rückmeldung sowie Freigabe am selben Datum prüfen. Mit zweiter Sitzung prüfen, dass für fremde Buchungen kein Storno angeboten wird.

- [ ] 2.2 Platzzeilen auf direkte Aktionen umstellen: „Reservieren“ für freie Plätze, „Stornieren“ für eigene stornierbare Reservierungen und ausgegrautes, nicht auslösbares „Reservieren“ mit per Maus und Tastatur erreichbarem Tooltip für fremd belegte Plätze. Eigene vergangene Reservierungen weiterhin ohne Aktion anzeigen. Rückmeldung und Statuswechsel am gewählten Datum beibehalten.
- [ ] 2.3 Browsertests an die Zeilenaktionen anpassen: direkt per Tastatur reservieren und stornieren, Bestätigung und Statuswechsel am selben Datum prüfen sowie in einer zweiten Sitzung den ausgegrauten Button und Tooltip per Maus und Tastatur prüfen.

## 3. CI-Verifikation

- [x] 3.1 Den bestehenden CI-Workflow mit Typprüfung, Lint, Build, PostgreSQL-Migration, Integrations- und Browsertests ausführen und prüfen, dass die neuen Szenarien von den vorhandenen Testbefehlen erfasst werden.
- [ ] 3.2 Nach der Umstellung auf Zeilenaktionen den bestehenden CI-Prüfumfang einschließlich der angepassten Browsertests erneut ausführen.

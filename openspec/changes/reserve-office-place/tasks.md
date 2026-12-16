# Tasks

## 1. Projektgrundlage und Daten

- [ ] 1.1 Next.js mit TypeScript im Strict-Modus einrichten; reproduzierbare Installation und einen erfolgreichen Build prüfen.
- [ ] 1.2 Standort, Tische und Buchungen als versionierte PostgreSQL-Migration anlegen; vorgepflegte Daten für Entwicklung und Tests bereitstellen. Auf einer leeren Datenbank Migration, Beispieldaten und Eindeutigkeit von Tisch und Datum prüfen.

## 2. Identität und Buchung

- [ ] 2.1 Serverseitige Identitätsgrenze mit zwei Testkonten einrichten. Automatisiert prüfen, dass unberechtigte Buchungen und Testidentitäten außerhalb der vorgesehenen Umgebungen abgewiesen werden.
- [ ] 2.2 Verfügbarkeit für das lokale Datum abfragen. Prüfen, dass unterschiedliche Tage unabhängig ausgewertet werden und die Antwort keine Identität anderer Buchender enthält.
- [ ] 2.3 Reservierung mit serverseitiger Validierung implementieren und Zusage erst nach Speicherung liefern. Gegen PostgreSQL prüfen, dass genau eine von zwei konkurrierenden Buchungen für denselben Tisch und Tag erfolgreich ist; ungültige Daten oder Tischkennungen dürfen nichts speichern.

## 3. Oberfläche und CI

- [ ] 3.1 Datumsauswahl, Tischliste und Buchungsformular umsetzen; im Browsertest die Zusage sowie die Rückmeldung bei inzwischen vergebenem Tisch prüfen. Den Ablauf zusätzlich in schmaler Ansicht und ausschließlich per Tastatur durchspielen.
- [ ] 3.2 Lokalen Start, Migration und Testkonten dokumentieren. CI so konfigurieren, dass Typprüfung, Lint, PostgreSQL-Integrationstests und Browsertests aus einem frischen Checkout laufen; den vollständigen Ablauf verifizieren.

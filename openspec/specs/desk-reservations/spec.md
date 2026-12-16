# desk-reservations Specification

## Purpose

Mitarbeitende können freie Schreibtische für einen Bürotag finden und einen konkreten Tisch verbindlich reservieren.

## Requirements

### Requirement: Tagesverfügbarkeit anzeigen

Das System SHALL für ein gewähltes lokales Datum die vorgepflegten Schreibtische des Standorts mit Kennung, Ortsangabe und Buchungsstatus anzeigen, ohne die Identität anderer buchender Personen preiszugeben.

#### Scenario: Freie und belegte Tische unterscheiden

- **GIVEN** am gewählten Datum ist ein Tisch frei und ein anderer reserviert
- **WHEN** eine berechtigte Person die Verfügbarkeit für dieses Datum öffnet
- **THEN** sie kann die Tische anhand von Kennung und Ortsangabe unterscheiden und sieht den jeweiligen Status ohne personenbezogene Buchungsdaten

### Requirement: Konkreten Tisch für einen Tag reservieren

Das System SHALL eine Buchung eines bekannten, freien Tisches für den ganzen gewählten lokalen Kalendertag der angemeldeten berechtigten Person zuordnen und erst nach dauerhafter Speicherung bestätigen.

#### Scenario: Freien Tisch buchen

- **WHEN** eine berechtigte Person einen freien Tisch für ein gültiges Datum bucht
- **THEN** die Bestätigung nennt Tisch und Datum und eine erneute Verfügbarkeitsabfrage zeigt den Tisch für dieses Datum als belegt

#### Scenario: Ungültige Buchungsanfrage

- **WHEN** eine berechtigte Person eine unbekannte Tischkennung oder ein ungültiges Kalenderdatum übermittelt
- **THEN** das System lehnt die Anfrage verständlich ab und legt keine Buchung an

### Requirement: Doppelbuchung verhindern

Das System SHALL je Tisch und lokalem Datum höchstens eine aktive Buchung zulassen.

#### Scenario: Gleichzeitige Reservierung desselben Tisches

- **GIVEN** derselbe Tisch wird zwei berechtigten Personen für dasselbe Datum als frei angezeigt
- **WHEN** beide ihn gleichzeitig buchen
- **THEN** genau eine Buchung wird gespeichert und bestätigt; die andere Person erhält einen Hinweis, dass der Tisch inzwischen vergeben ist

### Requirement: Unberechtigte Buchung abweisen

Das System SHALL eine Buchung nur für die angemeldete berechtigte Person anlegen und darf keine vom Client gelieferte fremde Identität übernehmen.

#### Scenario: Anfrage ohne berechtigte Sitzung

- **WHEN** eine Buchungsanfrage ohne berechtigte Sitzung eingeht
- **THEN** das System lehnt sie ab und legt keine Buchung an

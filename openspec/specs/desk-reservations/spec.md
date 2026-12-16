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

### Requirement: Eigene Reservierung in der Tagesansicht stornieren

Das System SHALL eigene Reservierungen in der Tagesansicht kennzeichnen. Nur die angemeldete buchende Person darf ihre konkrete Reservierung bis zum Ende des gebuchten Kalendertags in der Zeitzone des Standorts stornieren.

#### Scenario: Eigene Reservierung rechtzeitig stornieren

- **GIVEN** die angemeldete Person hat für heute oder ein zukünftiges Standortdatum einen Tisch gebucht
- **WHEN** sie die eigene Reservierung in der Tagesansicht storniert
- **THEN** das System bestätigt Tisch und Datum nach erfolgreichem Storno und gibt den Tisch für diesen Tag sofort wieder zur Buchung frei

#### Scenario: Standortdatum ist bereits vergangen

- **WHEN** der gebuchte Kalendertag in der Standortzeitzone abgelaufen ist
- **THEN** die Tagesansicht bietet kein Storno an, und eine dennoch eingehende Storno-Anfrage ändert die Reservierung nicht

#### Scenario: Fremde Reservierung oder fehlende Sitzung

- **WHEN** eine Person eine fremde Reservierung betrachtet oder eine Storno-Anfrage für eine fremde Reservierung oder ohne gültige Sitzung eingeht
- **THEN** das System bietet für die fremde Reservierung kein Storno an, lehnt die Anfrage ab und gibt weder Namen noch andere personenbezogene Buchungsdaten preis

#### Scenario: Veraltete oder wiederholte Storno-Anfrage

- **GIVEN** die ursprünglich angezeigte Reservierung wurde bereits storniert
- **WHEN** eine weitere Storno-Anfrage für diese Reservierung eingeht
- **THEN** das System meldet bei gültiger Sitzung, dass diese Reservierung nicht mehr storniert werden kann, und lässt eine inzwischen neu angelegte Reservierung desselben Tisches und Datums unverändert, auch bei derselben buchenden Person

### Requirement: Reservierungsaktion direkt in der Platzzeile anbieten

Das System SHALL die zum Buchungsstatus passende Aktion direkt in der Platzzeile anzeigen. Der Tooltip zu einem fremd belegten Platz muss per Maus und Tastatur erreichbar sein und darf keine Angaben zur buchenden Person enthalten.

#### Scenario: Freien Platz direkt reservieren

- **GIVEN** der Platz ist am gewählten Datum frei
- **WHEN** die angemeldete Person die Platzzeile betrachtet
- **THEN** sie kann über „Reservieren“ direkt buchen, ohne den Platz vorher auszuwählen

#### Scenario: Eigene Reservierung direkt stornieren

- **GIVEN** die eigene Reservierung ist noch stornierbar
- **WHEN** die angemeldete Person die Platzzeile betrachtet
- **THEN** sie sieht „Stornieren“ statt „Reservieren“ und kann direkt stornieren
- **AND** nach erfolgreichem Storno zeigt die Zeile am selben Datum wieder „Reservieren“

#### Scenario: Fremd belegten Platz erkennen

- **GIVEN** eine andere Person hat den Platz am gewählten Datum reserviert
- **WHEN** die angemeldete Person die Platzzeile betrachtet
- **THEN** „Reservieren“ bleibt sichtbar, ist ausgegraut und kann nicht ausgelöst werden
- **AND** beim Überfahren mit der Maus oder beim Tastaturfokus erscheint der Tooltip „Dieser Platz ist bereits reserviert.“

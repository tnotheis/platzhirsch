# Spec Delta

## ADDED Requirements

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

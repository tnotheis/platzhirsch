# Proposal

## Why

Mitarbeitende sollen vor dem Bürotag wissen, welcher konkrete Schreibtisch ihnen zur Verfügung steht. Der erste Change liefert die verbindliche Reservierung und verhindert Doppelbuchungen.

## What Changes

- Für ein Datum die Verfügbarkeit vorgepflegter Tische an einem Standort anzeigen.
- Einen ausgewählten Tisch für den ganzen lokalen Kalendertag verbindlich buchen oder erklären, dass er inzwischen vergeben ist.
- Den Ablauf in Entwicklungs- und Testumgebungen mit getrennten Testkonten prüfen. Eine produktive Freigabe setzt eine separat festzulegende Anmeldung voraus.
- Nicht enthalten: produktive Anmeldung und Freigabe, Übersicht eigener Buchungen, Stornierung, Tischverwaltung, Grundriss und Teil- oder Serienbuchungen.

## Capabilities

### New Capabilities

- `desk-reservations`: Tagesverfügbarkeit und verbindliche Reservierung konkreter Schreibtische.

### Modified Capabilities

## Impact

Erster durchgängiger Ablauf in der Webanwendung; benötigt vorgepflegte Arbeitsplatzdaten, persistente Buchungen und automatisierte Prüfungen in CI. Es gibt keine bestehende API oder Datenmigration aus einem Altsystem.

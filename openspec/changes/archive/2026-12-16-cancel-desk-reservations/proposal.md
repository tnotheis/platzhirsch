# Proposal

## Why

Wer einen reservierten Schreibtisch nicht mehr braucht, kann ihn derzeit nicht selbst freigeben. Dadurch bleibt der Tisch für andere Mitarbeitende blockiert.

## What Changes

- Eigene Reservierungen in der Tagesansicht kennzeichnen und bis zum Ende des gebuchten Tages in der Zeitzone des Standorts stornierbar machen.
- Die Aktion steht direkt in der Platzzeile: freie Plätze reservieren, eigene stornierbare Buchungen stornieren und bei fremd belegten Plätzen einen ausgegrauten Reservieren-Button mit erklärendem Tooltip anzeigen.
- Nach erfolgreichem Storno die Tagesansicht aktualisieren und den Tisch wieder zur Buchung freigeben.
- Nicht im Umfang: Storno fremder oder vergangener Buchungen, Stornohistorie, separate Buchungsübersicht und Änderungen am Login.

## Capabilities

### New Capabilities

Keine.

### Modified Capabilities

- [`desk-reservations`](../../specs/desk-reservations/spec.md): Ergänzt die bestehende Fähigkeit um Selbststorno. Die Anforderungen für Verfügbarkeit, Buchungsvergabe und Schutz vor Doppelbuchungen bleiben bestehen.

## Impact

Tagesansicht und Next.js Server Action, serverseitige Buchungslogik, versionierte PostgreSQL-Migration sowie Integrations- und Browsertests.

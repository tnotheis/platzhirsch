# Design

## Context

Das Repository enthält bisher nur OpenSpec. Dieser Change liefert den ersten Buchungsablauf aus dem [Vorschlag](./proposal.md).

## Goals / Non-Goals

**Goals:** Verfügbarkeit und Reservierung verwenden denselben Arbeitsplatzbestand; eine Zusage wird erst nach persistenter, konfliktfreier Vergabe erteilt.

**Non-Goals:** Kein separates API-Deployment und keine Festlegung eines produktiven Identitätsanbieters in diesem Change.

## Decisions

- **Fachliche Grenzen:** Der Arbeitsplatzbestand liefert Standort und Tische; das Buchungsmodul liest Verfügbarkeit und vergibt Buchungen; die Identitätsgrenze liefert eine serverseitig geprüfte Personenkennung. Die Next.js-Oberfläche ruft diese Module auf, statt Regeln in Komponenten zu duplizieren. Eine getrennte API würde für diesen einen Client zusätzlichen Betriebsaufwand erzeugen.
- **Kalenderdatum statt Zeitintervall:** Ein Standort hat eine Zeitzone, ein Tisch gehört zum Standort und besitzt dort eine sichtbare Kennung. Eine Buchung speichert Tisch-ID, Personenkennung und lokales Buchungsdatum als PostgreSQL-`date`. Zeitstempel-Grenzen wären für Ganztagesbuchungen unnötig und würden Tageswechsel komplizierter machen.
- **Datenbank entscheidet den Konflikt:** Die Migration erzwingt die Eindeutigkeit von Tisch-ID und Buchungsdatum. In diesem Change sind alle Buchungen aktiv; die spätere Stornierung muss die Eindeutigkeitsregel entsprechend anpassen. Eine aktuelle Verfügbarkeitsabfrage erleichtert die Auswahl, ersetzt aber nicht die Absicherung beim Schreiben. Nur der konkrete Eindeutigkeitskonflikt wird als „inzwischen vergeben“ behandelt.
- **Identität in Entwicklung und Tests:** Zwei getrennte Testkonten verwenden denselben serverseitigen Berechtigungsvertrag wie eine spätere produktive Anmeldung. Testidentitäten sind außerhalb ausdrücklich dafür eingerichteter Umgebungen nicht verfügbar; ohne produktive Anmeldung bleibt der Buchungszugriff dort gesperrt. Eine vom Formular übermittelte Personenkennung wäre keine vertrauenswürdige Alternative.

## Risks / Trade-offs

- Veraltete Verfügbarkeit → Die Datenbank entscheidet; nach einem Konflikt zeigt die Oberfläche aktualisierte Verfügbarkeit.
- Falsches Datum an Zeitzonengrenzen → Buchungsdatum nicht über UTC-Zeitstempel aus dem Browser ableiten.
- Versehentlich aktive Testidentitäten → Außerhalb der vorgesehenen Umgebungen sperren und diesen Fall automatisiert prüfen.
- Datenbankfehler ohne Buchungskonflikt → Keine Zusage anzeigen und den Fehler nicht als belegten Tisch ausgeben.

## Migration Plan

Initiales Schema versioniert auf einer leeren PostgreSQL-Datenbank anwenden. Standort und Tische für Entwicklung und Tests reproduzierbar laden. Bei Rücknahme zuerst den Buchungszugriff deaktivieren; gespeicherte Buchungen bleiben erhalten.

# Design

## Context

Die Tagesansicht kennt bisher nur freie und belegte Tische. PostgreSQL speichert den Besitzer und erzwingt die Eindeutigkeit von Tisch und Datum. Diese Kombination identifiziert einen belegten Platz, aber nicht eine konkrete Reservierung über mehrere Buchungsvorgänge hinweg.

## Goals / Non-Goals

**Goals:** Selbststorno über die bestehende Tagesansicht; Eigentum und Frist serverseitig durchsetzen; erneute Buchungen vor veralteten Storno-Anfragen schützen.

**Non-Goals:** Kein separates API-Projekt, kein neues Anmeldeverfahren und keine Stornohistorie.

## Decisions

- Eine versionierte Migration ergänzt eine eindeutige, unveränderliche Buchungs-ID und vergibt sie auch für Bestandsbuchungen. Die bestehende Eindeutigkeit von Tisch und Datum bleibt erhalten. Tisch, Datum und Besitzer allein reichen nicht aus, da dieselbe Person erneut buchen kann.
- Die Verfügbarkeitsabfrage liefert die Buchungs-ID nur für eigene Einträge und keine fremden Besitzerinformationen. Jede Platzzeile enthält die passende Aktion ohne vorgelagerte Radio-Auswahl oder separate Storno-Liste. Zeilenformulare verwenden die bestehenden Server Actions ohne Formularverschachtelung. Nach erfolgreicher Server Action wird dasselbe Datum mit aktualisiertem Zeilenstatus angezeigt.
- Ein fremd belegter Platz zeigt „Reservieren“ ausgegraut und nicht auslösbar. Ein fokussierbarer Tooltip-Auslöser hält die Begründung auch per Tastatur erreichbar. Eigene vergangene Reservierungen bleiben als solche erkennbar, bieten aber keine Aktion.
- Die Server Action ermittelt die Person über die bestehende Sitzung. Die Buchungslogik prüft Buchungs-ID, Besitzer, Standort und Buchungsdatum gegen das aktuelle Standortdatum in einer atomaren Löschanweisung. Kein separater Lese- und Löschschritt. Ein Treffer wird erst nach erfolgreichem Löschen bestätigt; bei keinem Treffer folgt eine neutrale Rückmeldung ohne Auskunft über fremde Reservierungen.
- Die Reservierung wird gelöscht statt als storniert markiert. Damit genügt die bestehende Eindeutigkeitsregel weiterhin, ohne dass Verfügbarkeitsabfragen und Konfliktprüfung einen zusätzlichen Status berücksichtigen müssen.

## Risks / Trade-offs

- Veraltete Ansicht oder Doppelklick → Die Buchungs-ID wird nicht wiederverwendet; ein Wiederholungsversuch kann keine Ersatzbuchung treffen.
- Ansicht bleibt über Mitternacht geöffnet → Die Frist wird beim Storno serverseitig in Standortzeit erneut geprüft.
- Gelöschte Datensätze sind nicht rekonstruierbar → Kein Verlauf vorgesehen; ein Rollback der Anwendung macht ausgeführte Stornos nicht rückgängig.

## Migration Plan

Die additive Migration vor dem neuen App-Code ausführen. Beim App-Rollback kann die zusätzliche Spalte bestehen bleiben, da der bisherige Buchungspfad sie nicht benötigt und die Datenbank die ID automatisch vergibt.

# KI-Überarbeitung – Leitfaden (K-22)

Festgelegt von Matthias am 23.12.2026. **Dieses Dokument führt durch die Überarbeitung von Budget, Kader und Markt der KI.**
Ziel: Die Logiken werden hier neu gebaut, danach prüft und kalibriert T-14 Schicht 5 das Ergebnis. **T-14 Schicht 5 ist bis dahin pausiert.**

Grundlagen: `ki-ueberarbeitung-bestand.md` (Ist) · `ki-ueberarbeitung-ueberlegungen.md` (Idee von Matthias, Prüfung, Fragen Ü1–Ü8) · `ki-ueberarbeitung-analyse.md` (Befunde S4-L2).

## Reihenfolge

| Schritt | Inhalt | Offene Fragen | Stand |
|---|---|---|---|
| **1 Preisfehler** | Rechenfehler der Preisbildung: B-39, Formel aus O-99, B-40 | S1.1, S1.2 | Vorlage liegt vor |
| **2 Planungsprozess** | drei Phasen mit je fünf Schritten; Fixkosten nur in Klassen einteilen, Höhe bleibt | Ü2, Ü3, Ü4, Ü5, Ü7 | – |
| **3 Einnahmen und Fixkosten** | Schere zwischen Arm und Reich | Ü6 | – |
| **4 Markt** | Aufrüsthürde, laufende Verträge ersetzen, Aufrüsten im August, Nachschub an Spielern | Ü8 | – |
| danach | T-14 Schicht 5: Abdeckungsliste an die neuen Logiken anpassen, prüfen, kalibrieren | E1–E12 der Abdeckungsliste | pausiert |

**Warum so:** Der Bedarf in Schritt 2 rechnet mit Marktpreisen, die müssen vorher stimmen. Fixkosten vergrößern die Schere und gehören zu den Einnahmen. Den Markt zu öffnen, bevor die Schere begrenzt ist, würde sie vergrößern.

## Arbeitsweise

- Je Schritt: Entscheidungen nach Schema (Situation, Complication, Solution, Recommendation), dann bauen, dann der nächste Schritt.
- Bau auf einem eigenen Zweig. **Veröffentlicht wird alles zusammen**, nur auf „Deploy“.
- Beim Bauen nur Tests und Rechnungen am Code. Simuliert wird erst, wenn mehrere Schritte stehen, und nur nach Rückfrage. Damit die Wirkung einzelner Schritte trennbar bleibt, ist jeder Schritt einzeln schaltbar; die Schalter werden nach dem Deploy abgebaut.
- Keine Hilfsgrößen, keine Regel nur für eine Liga, gleiche Regeln für KI und Manager-Verein.

## Entscheidungen

| Kennung | Entscheidung | Datum |
|---|---|---|
| Ü1 | Zielbild: Planung in drei Phasen mit fünf Schritten, mit den Änderungen aus `ki-ueberarbeitung-ueberlegungen.md` Abschnitt 4 | 23.12.2026 |
| L1 | Reihenfolge und Arbeitsweise wie oben; T-14 Schicht 5 pausiert | 23.12.2026 |

## Schritt 1 – Preisfehler (Vorlage, noch nicht entschieden)

Gelesen in `market/pricing.ts`, `segments.ts`, `valuation.ts`, `stats.ts`. Kein Lauf; der Anteil der einzelnen Fehler am Preisverfall ist nicht gemessen.

| # | Fehler | Beispiel | Korrektur |
|---|---|---|---|
| a | **Preis nur in ganzen Punkten** (B-39): `toDisplay` rundet | 11,4 kostet 56 T€, 11,6 kostet 117 T€ | mit einer Nachkommastelle rechnen (`toDisplay1`, vorhanden) an allen Stellen der Preisbildung |
| b | **Innerer Preis fällt unter das Mindestgehalt** (O-99) | 222 € intern, gezahlt werden 12 T€; Rückweg bei 5 % im Monat rund sieben Jahre | Preis endet beim Mindestgehalt, weil darunter niemand unterschreibt |
| c | **„Stärkere nie billiger“ zieht nur nach unten** (O-99) | fällt Stärke 11 unter Stärke 10, wird 10 mit gesenkt | beide Nachbarn auf ihren gemeinsamen Mittelwert setzen |
| d | **Rabatte senken den Marktpreis** (B-40, neu) | Treuerabatt bis 17 %, Tausch von 10 % Gehalt gegen Prämie und gesenkte Forderung Vereinsloser zählen als billiger Abschluss | Abschluss gegen das vergleichen, was dieser Spieler unter diesen Bedingungen erwarten ließ; nur echtes Über- oder Unterbieten bewegt den Preis |
| e | **Druck vergleicht Monat mit Bestand** (O-99) | siehe unten | Entscheidung S1.2 |

Zu e: Der Preis vergleicht die Angebote **eines Monats** mit **allen** offenen Spielern. Gibt es 1,4-mal so viele offene Spieler wie Angebote, fällt er schon mit dem Höchstwert von 5 %.

| Option | Regel | Vorteil | Nachteil |
|---|---|---|---|
| A | offene Spieler ÷ verbleibende Monate des Fensters gegen die Angebote des Monats | neutral bei einem Angebot je Spieler über das ganze Fenster; Ladenhüter drücken den Preis zum Schluss von selbst | mehrere Bieter je Spieler treiben den Preis, Gefahr von Inflation; Stärke des Ausschlags (`SENS`) neu eichen |
| B | Spieler mit zwei oder mehr Bietern gegen Spieler ohne Angebot | zeigt echten Wettbewerb | im November hat fast niemand ein Angebot, der Preis fiele wieder |
| C | nur Abschlüsse bewegen den Preis | einfach, stabil | Überangebot wirkt erst, wenn Vereinslose billiger abschließen |

**Empfehlung:** a bis d als Fehler beheben, bei e Option A.

**Folgen:** Alle Gehälter verschieben sich, auch beim Manager-Verein. Gehälter unten steigen, das belastet kleine Vereine; ausgeglichen wird das erst in Schritt 3. Der Marktpreis kann verraten, ob ein Spieler mit Anzeige 11 eher 10,6 oder 11,4 ist.
Der Überschuss an Mittelmaß (Ursache 1 aus O-99) bleibt und gehört in Schritt 4.

**Offene Fragen:** S1.1 Korrekturen a bis d so beheben? · S1.2 Option für e?

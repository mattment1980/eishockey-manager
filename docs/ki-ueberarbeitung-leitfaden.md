# KI-Überarbeitung – Leitfaden (K-22)

Festgelegt von Matthias am 23.12.2026. **Dieses Dokument führt durch die Überarbeitung von Budget, Kader und Markt der KI.**
Ziel: Die Logiken werden hier neu gebaut, danach prüft und kalibriert T-14 Schicht 5 das Ergebnis. **T-14 Schicht 5 ist bis dahin pausiert.**

Grundlagen: `ki-ueberarbeitung-bestand.md` (Ist) · `ki-ueberarbeitung-ueberlegungen.md` (Idee von Matthias, Prüfung, Fragen Ü1–Ü8) · `ki-ueberarbeitung-analyse.md` (Befunde S4-L2).

## Reihenfolge

| Schritt | Inhalt | Offene Fragen | Stand |
|---|---|---|---|
| **1 Preise aus Verhandlungen** | Preisformel durch Einzelverhandlungen ersetzen (L2), Abgang unter dem Basispreis (L3); B-39 beheben | S1.3–S1.5 | in Klärung |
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
| L2 | **Preise entstehen aus einzelnen Verhandlungen** (Idee Matthias): fester Basispreis aus Stärke, Alter, Position und Potenzial = Forderung des Spielers; mehrere Bieter treiben hoch, ohne Angebot sinkt die Forderung; Marktpreis = Durchschnitt echter Abschlüsse, nur zur Planung. Ersetzt die monatliche Preisformel aus P-08 | 23.12.2026 |
| L3 | **Der Markt reguliert sich über Abgänge** (Idee Matthias): Wer nicht mindestens Basispreis −25 % erzielt, beendet die Karriere (kommt nie wieder) oder geht ins Ausland (kommt nach 1 bis 3 Jahren zurück) | 23.12.2026 |

## Schritt 1 – Preise aus Verhandlungen

**Heute im Code:** Vereinslose ab Saisonalter 18 (`YOUNG.LEAVE_AGE`) verlassen am Bodenwert (−20 %) die Welt für immer, die Meldung sagt „ins Ausland“. Eine Rückkehr gibt es nicht. Spieler mit auslaufendem Vertrag senken ihre Forderung nie.
Karriereende: Vereinslose ab 33 mit steigender Chance, ab 31 bei Stärke bis 8.

**Offene Fragen:**

| # | Frage | Vorschlag |
|---|---|---|
| S1.3 | Wer hört auf, wer geht ins Ausland? | ab 31 Karriereende, bis 30 Ausland; Rückkehr nach 1 bis 3 Jahren (gezogen), im Ausland normale Entwicklung nach Alter |
| S1.4 | Nachschub | Abgänge nicht automatisch ersetzen. Heute füllt `addFreeAgents` immer auf 120 Vereinslose über den freien Plätzen auf, mindestens 60 neue Spieler; damit würde jeder Abgang ersetzt und die Regulierung aufgehoben. Neu: nur echte Lücken füllen, Rückkehrer zuerst |
| S1.5 | Wie weit bietet ein Verein mit? | offen (Bedarf und Budget) |

**Weitere Regeln, die daraus folgen:**
- Untergrenze ist das Höhere aus Basispreis −25 % und Mindestgehalt (12 T€).
- Zeitpunkt: frühestens, wenn der Vertrag ausgelaufen ist. Die Ersatzleute für Verletzte in der Saison müssen reichen.
- Rückkehrer brauchen einen Platz im Datenformat (`SCHEMA_VERSION` steigt).

**Größenordnung:** Stärke 9 und 10 wuchsen je Welt von 509 auf 777 Spieler in zehn Jahren, also rund 27 je Saison zu viel. So viele müssten zusätzlich dauerhaft gehen oder dürften nicht nachkommen. Auslandswechsel verschieben den Überschuss nur um 1 bis 3 Jahre.

## Anhang – Fehler der alten Preisformel (23.12.2026)

Fehler b bis e entfallen mit L2, a wird behoben. Die Optionen zu e sind damit erledigt.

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

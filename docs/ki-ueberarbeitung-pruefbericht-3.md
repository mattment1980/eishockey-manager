# K-22 KI-Überarbeitung – dritter Prüfbericht

25.12.2026, dritter Prüf-Chat (weder am Bau noch an den ersten beiden Prüfungen beteiligt). Stand `4e2573ee` (Zweig `k22-ki`, L1–L67). Kein Code geändert, kein Welt-Lauf.
Von Matthias erweitert: allgemeine Logik und Schlupflöcher, Einfluss auf Schicht 4, voraussichtliches Erreichen der Ziele von Schicht 5.

**Grundlage:** Code gelesen; Rohdaten und Endwelt von S5-L1b ausgewertet (eine Welt, Saisons 2027–2030); auf der Endwelt alle 54 Pläne mit dem neuen Code nachgerechnet, ohne dass Zeit vergeht; 53 vorhandene Tests zu L58–L67, Messung und Architektur bestanden (sie spielen kleine Testwelten vor). Zahlen als Liga 1 / 2 / 3.

## Urteil

**Bereit für S5-L2: nein, noch nicht.** Die Regeln L58–L67 sind richtig gebaut; dort habe ich keinen Fehler gefunden, der den Lauf wertlos macht. Der Lauf würde aber beim wichtigsten Thema (Geld) rote Zeilen liefern, deren Ursache schon feststeht, und mehrere Zeilen messen etwas anderes, als sie sagen. Danach müsste er wiederholt werden.
**Nötig sind zwei Entscheidungen (Fund 1 und 3) und kleine Korrekturen im Labor (Fund 2 und 4).**

## Funde

### 1. In der Saison geben die Vereine aus, was über der Untergrenze liegt – der Finanzplan kennt das nicht (schwer)

`lead/squad.ts` (`requestRoom`), `club/loadAi.ts` (`room`, `loadBudgetFor`), `club/campAi.ts` (`room`), `finance/moneyPlan.ts`.

- **Was passiert:** Anträge in der Saison (Ersatz, sportliche Chance) und Kurz-Trainingslager dürfen alles nutzen, was laut Hochrechnung bzw. Saisonplan über der Untergrenze liegt. Im Finanzplan stehen sie nicht. L60 hat nur das Sommerlager aufgenommen.
- **Größe:** bewilligt 1,9 / 2,2 / 2,8 % vom Umsatz (Zeile „Anträge in der Saison“, enthält die Kurzlager; Anträge zählen mit dem Jahresgehalt, bezahlt wird etwas weniger). Ihr Ziel ist höchstens 3 %, also grün – deshalb fiel es nicht auf.
- **Folge:**

| Vereine, deren Plan im September über der Untergrenze lag | Fälle | Konto am Ende gegen Plan (% vom Umsatz) | am Ende darunter |
|---|---|---|---|
| Liga 1 mit / ohne solche Ausgaben | 36 / 9 | −2,6 / −0,3 | 10 / 3 |
| Liga 2 | 23 / 5 | −2,4 / +0,4 | 8 / 2 |
| Liga 3 | 40 / 2 | −5,3 / −7,8 | 23 / 2 |

  „Ohne“ sind wenige Fälle; der Zusammenhang ist deutlich in Liga 1 und 2, in Liga 3 nicht zu trennen.
- **Beispiel:** Ein Kurzlager kostet in jeder Liga 40 T€ (`SHORT_CAMP`, 10 T€ je Tag). Oberligisten zahlten dafür im Schnitt 2,1 % ihres Umsatzes (10 Fälle), Vereine der Liga 1 0,5 %.
- **Warum vor dem Lauf:** Die Erwartung zu L65–L67 (+120 / +60 / −30 T€) gilt nur, wenn die Vereine genau so viel weniger ausgeben. Vereine über der Untergrenze haben dann aber mehr Platz für Anträge. Ein Teil der Verbesserung wird wieder ausgegeben.

*Entschieden (Matthias, 25.12.2026): Variante A.* Bitte als eigene L-Nummer in den Leitfaden übernehmen (ergänzt L60, L66). Noch nicht gebaut.
- **A (gewählt):** beide Posten in den Finanzplan, wie L60 und L66: Schnitt der eigenen letzten Saisons. Nachteil: rund 1,5 bis 2,5 % vom Umsatz weniger für den Kader, also etwas schwächere Mannschaften.
- **B:** so lassen und die Geldziele an das Verhalten anpassen (Fund 3).

### 2. Sparen ist der Normalzustand geworden, und keine Zielzeile zeigt es (schwer; wirkt auf Schicht 3 und 4)

| Vereinsmonate in Sparstufe 1 oder höher (%) | Liga 1 | Liga 2 | Liga 3 |
|---|---|---|---|
| ohne K-22 (`k22-aus`, S5-L1, gleiche Welt) | 1 | 12 | 22 |
| mit K-22 (S5-L1b) | 28 | 51 | 63 |
| davon Saison 2026 → 2030 | 28 → 37 | 36 → 60 | 53 → 72 |
| Stufe 2 oder höher, 2026 → 2030 | 0 → 2 | 1 → 11 | 3 → 21 |

- **Beschlossen war** höchstens +5 Punkte gegen den Vergleichsstand (K33 c, E13). Es sind +27 / +39 / +41. Der Wert steht nur als Info in `k22-markt.md`, ohne Ampel; in den Auswertungen kommt er nicht vor.
- **Ursache:** Wer unter der Untergrenze plant, gilt das ganze Jahr als Stufe 1 (`buildYear`, B-13). Ohne Sparziel (L61) und mit Fund 1 trifft das ständig viele Vereine.
- **Folge für Schicht 5:** In Stufe 1 füllt ein Verein nur 23 statt 25 Plätze, bietet nüchtern, holt nicht das Maximum aus dem Geld und verteilt keinen Überschuss. L41, L44, L45, L47 und L53 wirken dann bei der Hälfte der Vereine gar nicht oder nur gebremst. Geprüft würde vor allem der Sparbetrieb.
- **Folge für Schicht 3 und 4:** Stufe 1 / 2 senkt die Finanzlage in der Ruhe auf −20 / −50 (`CALM.FINANCE`), der Eintritt in Stufe 2 kostet 5 Punkte Vertrauen. Beides führt zu Krisen, Trainerwechseln und Jobgefahr. Diese Schichten wurden mit viel weniger Sparstufen freigegeben.

*Vorschlag:* zwei Zielzeilen je Liga ergänzen (Stufe ≥ 1 gegen Vergleichsstand höchstens +5 nach E13; Stufe ≥ 2 nach K13) und S5-L2 **mit** `k22-aus` rechnen, wie Abschnitt G der Abdeckungsliste es vorsieht.

### 3. Drei Geldziele passen nicht zu den eigenen Entscheidungen (mittel bis schwer)

**a) „Unter der Untergrenze höchstens 20 %“ ist ohne Sparziel kaum erreichbar.** Der Plan zielt auf das heutige Konto oder die Untergrenze, nicht darüber. Ergebnisse schwanken um rund ±6 % vom Umsatz. Kleines Rechenmodell mit den echten Grenzen und Schwankungen aus S5-L1b über 12 Saisons:

| | Liga 1 | Liga 2 | Liga 3 |
|---|---|---|---|
| gemessen in S5-L1b | 38 | 55 | 74 |
| nach L65–L67 (grob geschätzte Verbesserung) | 34 | 28 | 71 |
| wenn der Plan im Mittel genau stimmt | 30 | 37 | 46 |
| wenn die Vereine im Mittel 1 % vom Umsatz besser abschneiden als geplant | 18 | 23 | 30 |

**b) Reichste Vereine:** Überschuss 1 bis 3 % (K52 a) **und** kein wachsendes Konto (K35 d) schließen sich aus. Bei 20 % Konto und 1 % Umsatzwachstum steigt das Konto mit 1 % Überschuss um rund 4 Punkte in fünf Saisons. Dazu sollen sie nach L14 über der Obergrenze Geld entnehmen: Stuttgart plant deshalb −1,26 Mio. €.

**c) Alte Zeile „Jahresüberschuss 1 bis 3 %“** steht weiter im Bericht, obwohl seit L61 0 bis 2 % gilt.

*Entschieden zu a) (Matthias, 25.12.2026): Grenze anheben.* Unter der Untergrenze höchstens 40 % der Vereine je Liga, dazu neue Zeile: am Saisonende im Minus höchstens 20 %. Kein Sparziel, L61 bleibt. Beides sind reine Messgrenzen im Labor, das Spiel ändert sich dadurch nicht. Noch nicht gebaut.
*Entschieden zu b) (Matthias, 25.12.2026):* Das Konto der vier Reichsten darf nicht wachsen (K35 d bleibt). Ihr Überschuss (K52 a) wird nur noch gemeldet, ohne Ampel.
*Zu c), Folge aus L61:* Die alte Zeile „Jahresüberschuss“ bekommt dieselbe Grenze wie die neue, 0 bis 2 %.

### 4. Zwei Marktzeilen messen etwas anderes, als sie sagen (mittel)

- **Höchstes neues Einzelgehalt (höchstens 20 %)** ist der größte Einzelfall des ganzen Laufs (`Math.max`). Je mehr Verträge, desto sicherer rot. S5-L1b: 5 von 3.193 Verträgen über 20 %, trotzdem Liga 2 gelb und Liga 3 rot. S5-L2 hat rund elfmal so viele Vereinssaisons. *Vorschlag:* Anteil der Verträge über 20 %; den größten nur melden.
- **Bestand der Welt (K4)** vergleicht mit der ersten Saison, obwohl Saison 1 seit E3.30 nicht zählt. Fast die ganze Änderung ist der Übergang aus der Startwelt:

| Stärke | gegen Saison 1 | gegen Saison 3 | Ziel |
|---|---|---|---|
| 7–8 | 1,19 rot | 0,96 grün | 0,9–1,1 |
| ab 13 | 1,26 rot | 1,03 grün | 0,9–1,1 |

*Vorschlag:* gegen Saison 3 messen, wie bei den Preisen.

### 5. Der Vergleich mit Schicht 4 hat noch keine Basis (mittel)

A-89 ist Pflicht vor dem Merge, aber `docs/t14-daten/basen/` und das Vergleichsskript fehlen. S4-L2 lief auf den Welten 2026–2033, S5-L2 mit vier Welten nimmt 2026–2029. *Vorschlag:* vor dem Lauf die Basis aus den Rohdaten von S4-L2 für genau diese vier Welten ablegen. Dann ist S5-L2 zugleich die Regressionsprüfung und spart einen Lauf.

## Schicht 4: Was sich verschieben kann

Stand S5-L1b, eine Welt, nicht beurteilbar; genannt ist, was am Code eine Verbindung hat.

| Zeile | Verbindung | S5-L1b, Erwartung |
|---|---|---|
| Jobgefahr 10–25 % | Sparstufe, Finanznote, verfehltes Planziel (L35) | 27 / 36 / 25; `k22-aus` auf derselben Welt 20 / 34 / 24. Risiko Liga 1 und 2 |
| Erster minus Letzter, Liga 1 bis 1,5 | mehr Ehrgeiz oben, Sparbetrieb unten | 1,56 (S5-L1: 1,64; `k22-aus` 1,33). Risiko |
| Aufsteiger hält die Klasse | Budget im Mai zu niedrig, Sponsoren nach L42 | 100 / 50 %, je vier Fälle, offen |
| Titel- und Finalchance nach Rang | steuert Boni, Prämien und Playoff-Plan (L62, L65) | nach Schicht 5 nachziehen, wie beschlossen |
| Stärke-Drift | Budgets, Nachschub | −0,3 / −0,1 / −0,2, grün; besser als in S4-L2 |

## Schicht 5: Erreichen wir die Ziele voraussichtlich?

**Kader und Markt überwiegend ja, Geld nein.** Einschätzung aus Code und S5-L1b, kein Messergebnis.

| Ziel | Erwartung | Warum |
|---|---|---|
| Budget genutzt 90–100 % | ja | schon grün in allen Ligen |
| Kaderstärke gegen Plan | ja | −0,1 / −0,1 / 0,0 |
| Preise gegen Budget | eher ja | 0,93 bis 1,09 nach drei Jahren; Verlauf bis Jahr 12 offen |
| Planziel, Vertrauensabzug, Notplan | ja | L55 und L59 wirken |
| Playoffs und Sponsorenaktionen geplant ÷ gebucht | ja | nachgerechnet; Pläne gehen bei allen 54 Vereinen auf, Lücken stehen offen darin |
| Überschuss 0–2 % | Liga 1 und 2 knapp, Liga 3 nein | Fund 1; Modell −0,5 / +0,1 / −0,8 % |
| Unter der Untergrenze | nein | Fund 3 a |
| 15 % mehr Budget = +0,3 Stärke | Liga 1 möglich, Liga 2 und 3 nein | Bei heutigen Preisen gibt der Platzplan höchstens +0,35 / +0,28 / +0,27 her; gemessen 0,24 / 0,23 / 0,16. Hebel wären die Gehaltsstufen, nicht die KI |
| Belegte Plätze ab 97 %, Liga 3 | eher nein | Vereine im Sparbetrieb 94 %, übrige 97,5 % |
| Zwei Bieter bei der Hälfte der Starken | eher nein | 33 / 39 %; Grenze galt schon bei E13 als unsicher |
| Gerüst ab 85 % | Liga 1 und 3 offen | 80 / 87 / 78 % |
| Nachwuchs auf und zu höchstens 1 | nein | 2 / 2,5 / 4 je Saison |
| Verschiedene Meister | offen | braucht 10 Saisons |

## Backlog (je eine Zeile)

- Kurz-Trainingslager kosten in allen Ligen gleich viel; das Sommerlager richtet sich nach der Vereinsgröße.
- „Trainingslager vom Umsatz“ mischt Sommerlager und Kurz-Trainingslager; nur das erste steht im Plan.
- L65 plant 5 bis 10 % mehr Heimspiele nach der Hauptrunde, als S4-L2 zeigte (5,9 / 4,6 / 3,4 / 2,3 gegen 5,6 / 4,2 / 3,2 / 2,1): Serien ungleicher Gegner sind kürzer.
- Final- und Meisterprämien laufen mehrjährig weiter, wenn Ziel oder Konto sinken: Kiel hat 666 T€ für ein Finale versprochen, bei Luft von 390 T€ und Konto −1 T€. In neuen Welten gilt von Anfang an die strengere Grenze.
- Auf- und Absteiger planen im Mai die Punktprämien mit 0 Spielen (`moneyPlan`, neue Liga noch ohne Spielplan); am 1. August stimmt es.
- L59 kann bei weniger Geld ein höheres Ziel ergeben, weil das Konto dann vom Wunschziel abwärts hilft: 1 von 54 Vereinen (Bonn, 5 % mehr Sponsorengeld → Pre-Playoffs statt Viertelfinale).
- Jeden Sommer hören 125 bis 145 Talente ohne Vertrag auf, zugleich entstehen rund 130 neue Spieler als Nachschub (Schicht 7).
- Preise bei Stärke 10, dem Schnitt der Liga 2, haben keine Zielzeile (nur 9, 11, 13).
- Verdacht, Schlupfloch Manager: Der Mäzen deckt den Fehlbetrag bis eine Stufe unter dem Wunschziel. L24 begrenzt nur teure Spieler, nicht hohe Kosten für Nachwuchs oder Geschäftsstelle.

## Geprüft und in Ordnung

- **L58:** Der Merker gilt nur für die Saison der Unterschrift; spätere Abstiege lösen die Klauseln aus.
- **L65:** Heimspiele je Liga passen zusammen: Liga 1 im Plan 45,7, nach Format bei gleich starken Gegnern ebenfalls 45,7.
- **L59, L60, L66, L67:** Plan je Verein geht auf (Einnahmen minus Kosten = geplante Rücklage oder Entnahme); bei 5 von 54 bleibt eine offene Lücke von 33 bis 140 T€, wie beschlossen.
- **Zwischenspeicher (`updatePlan`, `clubsKey`):** Stärkerang, Ruhe und Abstiegsgefahr hängen nicht am Plan; jede andere Änderung am Verein erzeugt einen neuen Schlüssel.
- **Messung Geld:** erwarteter Kontostand und Finanzplan stimmen im Median auf 0,2 % vom Umsatz überein.

## Nicht geprüft

- Wirkung von L65–L67 über Saisons (braucht den Lauf); das Rechenmodell in Fund 3 ersetzt ihn nicht: eine Welt, Verbesserung grob geschätzt.
- Rest der Lücke in Liga 3 (rund 1 %), einzeln je Posten.
- Dynastie, Mäzen in Not und Rückkehrer über Jahre; Manager-Verein über Saisons; Browser; Multiplayer; Rechenzeit; vollständiges `check:full`; Fingerabdruck.

## Reihenfolge

1. Fund 1: entschieden, Variante A (25.12.2026). Fund 3 a: entschieden, Grenze 40 % und „im Minus“ höchstens 20 %. Fund 3 b: Konto wächst nicht, Überschuss nur melden. Damit sind alle Entscheidungen getroffen.
2. Bau-Chat: Fund 1 nach Entscheidung; im Labor Fund 2 (zwei Zeilen), 3 und 4; Basis für Fund 5.
3. S5-L2 auf dem Laptop nach Rückfrage: 4 Welten × 12 Saisons, neu und `k22-aus`.

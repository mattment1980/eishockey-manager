# Ruhe im Verein – Laborvariante „ohne Eingriffe“ (T-14 S3 Punkt 5, 21.12.2026)

Code `t14-runde` c3d4615. Aufruf: `pnpm tsx scripts/t14/ruhe-zerlegung.ts <welt> <saisons> p7-fans-vorstand ohne-eingriffe`.

## Grundsatz (Matthias 21.12.2026)
In einer ungesteuerten Zufallswelt liegt **jeder Teil der Ruhe für sich** im Schnitt bei ±0 (nicht nur die Summe). Eine Regel, die dort nicht 0 ergibt, ist einseitig gebaut.

## Ablauf (Matthias 21.12.2026, 21:48; ersetzt den Plan im Start-Briefing)
1. **Lauf 1 ohne Eingriffe** mit vollem Bericht (8 Welten × 4 Saisons, Basis = `p7-fans-vorstand`) und Zerlegung (Welten 11–14)
2. **Vorlage 1 Grundlinie:** Gegenstücke (bringen den Schnitt je Wert auf ±0; Negatives nicht abschwächen, sonst sterben Spiralen) und Dämpfer an den Rändern (2 Niederlagen in der Euphorie wiegen schwerer, 2 Siege in der Krise bringen mehr – Stoß, kein Reset; Struktur entscheidet mit) → bauen → **Lauf 2** (±0 je Wert **und** weiter Kipp-Phasen in allen Ligen)
3. **Vorlage 2 Führung:** KI-Eingriffe, Belastungssteuerung nachmessen (A23), Staff-Skala (A24, O-61) → bauen → **Lauf 3** mit KI
4. Überarbeitung (einmal), **Bestätigungslauf**, Gegenprüfung durch zweiten Chat, Freigabe. Abgeschlossen = jede Zeile grün oder bewusst akzeptiert

**Reihenfolge der Themen in Vorlage 1 (Matthias 21.12.2026, 23:23):** 1. Gehalt über dem Rahmen (aus Vorlage 2 vorgezogen) → 2. Pleitenserie → 3. Dämpfer in der Euphorie; dann alles zusammen bauen → Lauf 2.

### E3.45 Gehalt über dem Rahmen (O-86, Matthias 21.12.2026: A + B + C)
Ursachen (Lauf 1 ohne Eingriffe, nachgerechnet aus Rahmen und Gehältern je Verein, Nebenleistungen im Ligaschnitt; Anteil am Vertrauensverlust L2/L3): Rahmen sinkt, Verträge laufen weiter 47/49 % · Abstieg 35/16 % (Rahmen ≈ −30 %, Gehälter ≈ −5 %) · Zugänge über den Rahmen 16/27 % · Rest Aufsteiger und neue Vereine.
- **A** Vorplanung der KI bindet nur einen Teil des geschätzten Rahmens (Richtwert 90 %), Puffer nach der Leitlinie „Absicherung“; im Sommer mit dem echten Rahmen auffüllen.
- **B** KI vereinbart weniger Gehalt bei Abstieg (`relegationCut` ist im Vertrag vorhanden, KI nutzt sie nie).
- **C** Von der Vereinsführung bewilligte Ausgaben über dem Rahmen zählen im Monatsabschluss nicht als Überzug (KI und Manager).
- Strafe je Überzug (`PLAN.TRUST_OVERSPEND`) bleibt.
- In Lauf 2 mitmessen: Zugänge über den Rahmen nach bewilligtem Antrag und Mindestbesetzung getrennt.

### E3.46 Pleiten- und Siegesserie des Vorstands gegen die Erwartung (Matthias 21.12.2026, 23:37: B × 1,5)
Ab dem 3. regulären Ergebnis in Folge: Niederlage −, Sieg + `BOARD_STREAK.TRUST` × Zermürbung (`streakWear`) × 2 × Abstand zur Erwartung (Niederlage: eigene Siegchance; Sieg: 1 − Siegchance; dieselbe Siegchance wie bei den Fans, E3.42). `TRUST` 1 → 1,5. Ergebnis n. V./P. beendet beide Serien. Kein neuer gespeicherter Wert. Ersetzt Punkt 6 der Gesamtvorlage 1 („keine Siegesserie“); **nur zusammen mit dem Dämpfer** (starke Vereine bekommen mehr Rückenwind).
- Überschlag (Zufallsrechnung, keine Spielsimulation; Vertrauen je Saison): Schnitt −6 → 0, schwaches Viertel −13 → −8, starkes −1 → +8, enttäuschender Verein −9 → −10.
- Bau: die Siegchance (`homeWinChance`, heute in `flow/eventWeek.ts`) liegt über dem Bereich `board` → an einen gemeinsamen tieferen Ort verschieben, keine Kopie.
- In Lauf 3 prüfen: Trainerwechsel je Liga (in Lauf 2 abgeschaltet). In Lauf 2 prüfen: Euphorie ≥ 20 Wochen, Vorstand je Viertel der Liga.

### E3.47 Dämpfer an den Rändern (Matthias 21.12.2026, 23:40: Variante A bei Fans und Kabine)
Ab der 2. regulären Niederlage in Folge wirkt die Niederlage auf Fans und Kabine (Reibung nach Charakter) stärker, wenn der Verein in der Euphorie ist: × 1 bei Ruhe +25, linear bis × 3 bei +60. Spiegelbildlich in der Krise (−25 … −60) der Sieg ab dem 2. in Folge, dort zählen auch Siege n. V./P. Stoß aus dem Ergebnis, kein Reset, kein gespeicherter Wert. Der Vorstand bekommt keinen Dämpfer (E3.46 wirkt dort). Schwellen und Stärke in `config/`.
- Verworfen: Zufallsereignis „Ernüchterung“ (trifft unzuverlässig), schnelleres Rückpendeln (schwächt jede Spirale).
- In Lauf 2 prüfen: Euphorie ≥ 20 Wochen (≤ 20 %), Kipper je Liga (1–2, Liga 1 ohne KI heute 1,3), zurück, Kabine je Teil, Anteil der Kabine am Dämpfer.

### E3.48 Rest der Grundlinie (Matthias 21.12.2026, 23:43)
1. Finanzen: `CALM.FINANCE[0]` +20 → 0 (Konto im Plan ist normal). 2. Mäzen misst das Vorstandsvertrauen an 60 statt 50 (`lead/backers.ts`). 3. Fanlieblinge: ein aufgestellter Liebling ist normal, jeder weitere hebt die Mitte der Fanstimmung, keiner senkt sie.
4. Grenze: „±0“ = im Schnitt höchstens 5 Punkte Beitrag zur Ruhe je Wert und Liga.
- Zufallsereignisse: Wunsch Matthias – unterschiedliche **Schweregrade**, auch welche, die wirklich weh tun oder ordentlich etwas bringen, insgesamt balanciert (Vorschlag in Arbeit). Volle Halle und Kabinen-Anlässe bleiben bis Lauf 2.

### E3.49 Zufallsereignisse mit Schweregrad (Matthias 21.12.2026, 23:43–23:53)
- Fester Grad je Ereignis: klein ±2–3, mittel ±5–7, schwer ±15–20 auf einen Wert (Fitness etwa 10). Schwere im Schnitt **alle 3 Saisons je Verein**.
- Schwere ohne direkte finanzielle Wirkung; nur Fans, Vorstand, Kabine, Moral, Fitness.
- Schlecht: schwere Grippewelle (nur Winter) · Alkoholexzess in den Medien · Handgreiflichkeiten in der Vorstandssitzung · Eskalation mit der Kurve · Verrat in der Kabine. Gut: Alle Mann an Bord · Rückhalt von ganz oben · Schulterschluss · Gänsehaut-Abend · Der Schwur.
- Je Grad gut = schlecht (Test); die Antwort kann den Schaden etwa halbieren oder verschlimmern, nicht in Gewinn drehen (auch Fanprotest). Charakter zählt mit.
- **Vor der Freigabe von Schicht 3:** Bilder und Social-Media-Beiträge dazu (A-74, Matthias 23:54).

### E3.50 Gehaltsrahmen auch für die Mindestbesetzung (Matthias 22.12.2026, 06:47: Variante A ohne Änderungen)
- **Ursache, warum E3.45 kaum griff:** Beim Auffüllen im Saisonwechsel galt noch der alte Rahmen (Absteiger: der der alten Liga). Und bis zur Mindestbesetzung prüfte die Vorplanung den Rahmen gar nicht.
- **Regel:** Auffüllen mit dem erwarteten Rahmen der neuen Liga samt Puffer; in der Vorplanung bleibt je weiterem offenen Pflichtplatz 60 % des Durchschnittsanteils frei (`SLOT_RESERVE`, gesetzt, nicht kalibriert). Schalter `SQUAD.FRAME_FOR_MIN`, `t14-runde` c558c85.
- **Probe** (`scripts/t14/gehalt-ursache.ts`, Welten 21 und 22, je 3 Saisonwechsel): Überzieher über 102 % bei gleicher Liga 46 → 11 (alle Liga 3), Absteiger über dem Rahmen 7 → 1 von 12.
- **Preis:** Nachwuchsverträge (12.000 €) je Verein nach dem Sommer L1/L2/L3 2,1/4,7/9,7 → 2,2/4,7/11,5; Absteiger in Liga 3 14,6 → 17,4 von rund 26 Spielern, ihre besten 18 Spieler 8,3 → 7,9. Bewusst so gelassen; **Testkriterium in Schicht 6 (O-89)**.
- Hinweis für Schicht 6: Der Staff kostet Absteiger in Liga 3 35 % des neuen Rahmens, Vereine, die in Liga 3 bleiben und im Rahmen liegen, 19 %. Vermuteter Hauptgrund, nicht belegt.
- **Nicht geprüft:** Wirkung auf Ruhe, Kipper und Vorstandsvertrauen (kommt mit Lauf 3), Durchreichen von Absteigern, Grund der 11 übrigen Überzieher.

### E3.51 Baseline ohne KI-Eingriffe abgeschlossen (Matthias 22.12.2026, 08:30)
- Vorstand bleibt wie in E3.46 (kein zusätzlicher Dämpfer, Serie × 1,5).
- **Neue Ziele**, Krise und Euphorie: höchstens 10 % der Phasen ab 40, höchstens 5 % ab 60 Spielwochen. Ersetzt „Euphorie ≥ 20 Wochen höchstens 20 %“. Heute 10/4 % (Euphorie) und 3/1 % (Krise), alle Ligen zusammen.
- **Wirkung von E3.50** (Welten 11–14, Saisons 2–4, Zählung je Saison): Krisen 84 → 53, Euphorie 149 → 163 (ab 20 Wochen 51 → 51), Vorstand L1/L2/L3 +4/−2/−5 → +5/+1/−2.
- Krisen-Phasen je 14 Vereine und Saison (Welten 11–18): 0,7/1,3/1,7; kippende Vereine 0,66/1,03/1,50. Liga 2 liegt bei der Euphorie mit 12/6 % knapp über den neuen Obergrenzen. Rückfall in Lauf 3 prüfen: Euphorie ab 40 Wochen über 10 % → Serie × 1.
- Offen für die KI-Eingriffe: „beendet“ heißt nur Ruhe über −40; zurück über −10 zum Saisonstart war in Lauf 2 32/18/9 % (Ziel 70 %). Baseline mit E3.50: 13/46/36 % (von 15/26/45 Fällen).
- **Gespeichert:** Kennzahlen `S3c-hochphasen/baseline.txt`, Code `t14-runde` c567420, Variante `p7-fans-vorstand+ruhe-grundlinie+ohne-eingriffe`; Rohdaten nur auf dem Laptop (`t14-hoch-ergebnis.tgz`). **Fehlt:** der Vollbericht aller Zielzeilen (Moral, Form, Fitness, Geld) mit E3.50 – der letzte ist Lauf 2, davor. In Lauf 3 deshalb beide Stände auf denselben Welten rechnen.

### E3.52 Ziel der KI-Eingriffe (Matthias 22.12.2026, 08:35)
Gut geführte Vereine stehen besser da als schlecht geführte; mehr Streuung durch Würfeln zählt nicht.

| Prüfpunkt | gut geführt | schlecht geführt |
|---|---|---|
| Krisen | seltener, kürzer | häufiger, länger |
| Euphorie | häufiger, etwas länger | seltener, endet früher |
| Erholung (Ruhe über −10 zum nächsten Saisonstart) | deutlich über 70 % | deutlich darunter |

Leitplanken: Ruhe im Gesamtschnitt höchstens 5 Punkte neben der Baseline (16/8/3); Obergrenzen 40/60 Wochen (10/5 %) gelten weiter; Vergleich innerhalb einer Liga.

**Prüfung am Code (nichts gebaut):**
- Antworten auf Anlässe (`leanChoice`): gewürfelt, gewichtet nach dem **Charakter** des Cheftrainers (Pressekonferenz: Co-Trainer). Können zählt nicht; ohne Neigung im Eintrag sind alle Antworten gleich wahrscheinlich.
- Rat vor Terminen (`psychAdvice`): Treffer 45–90 % nach Qualität des Psychologen, ohne ihn schwächer der Co-Trainer – hier zählt Können.
- Übrige Termine, Trainerwechsel, Auflösung, Sommerlager, Fan-Aktionen: feste Schwellen, für alle gleich.
- Euphorie: Rat nur bei Ruhe unter 10 → in der Euphorie greift die KI kaum gezielt ein.

### E3.53 KI-Maßnahmen Schritt für Schritt (Matthias 22.12.2026; gebaut wird erst, wenn alle entschieden sind)
Reihenfolge: 1 Trainerwechsel · 2 Unruhestifter abgeben · 3 Zerstrittene im Sommer abgeben · 4 Suspendieren · 5 Kapitän wechseln · 6 Mäzen ehren · 7 „Spiel der Saison“ · 8 Fan-Aktionen.

**1 Trainerwechsel – entschieden (09:01), noch nicht gebaut**
- **Weg 1 Krise** (wie heute): ab Spiel 10, 3 Niederlagen in Folge, Vertrauen unter der Geduld des Vereinstyps, Ruhe unter −30.
- **Weg 2 Saisonziel verfehlt** (neu): ab Spiel 15, 2 Niederlagen in Folge, mindestens 3 Plätze hinter dem Ziel (Klassenerhalt: Platz 13 oder schlechter), Vertrauen unter 40.
- **Sommer** (neu): nach der Saisonbilanz, Vertrauen unter der Geduld. **Eskalationsstufe 2** erlaubt, wenn bezahlbar.
- **Vertrauen:** halber Weg zu 60, zweiter Wechsel in drei Jahren ein Viertel, danach nichts; ersetzt die +3. Im Sommer zusätzlich zur Neubewertung (20 → 40 → 50).
- Moralschub eines Sommerwechsels zum ersten Spieltag. Fans, Moralwerte, Kabine, Fitness und Wahl des Nachfolgers bleiben.
- Grundlage (Baseline, 86 Fälle): gekippte Vereine starten mit Ruhe −20, davon Vorstand −22; erholt 35 %, mit halbem Weg höchstens 58 %, ganz auf 60 höchstens 77 %.
- **Im Lauf messen:** Entlassungen je Liga und Weg, Abfindungen, erneutes Kippen nach einem Wechsel in derselben oder nächsten Saison.

**2 Unruhestifter abgeben – entschieden (09:05, Option B mit Schutzregel), noch nicht gebaut**
- **Definition** (für alle, auch Anzeige): mindestens **2** Feindschaften, die der Trainer sieht (vorher 3); Bindung zählt nicht mehr.
- **KI handelt** bei Kabine unter **−10** und Ruhe unter **−30** (vorher −40/−30), auch in Eskalationsstufe 1, höchstens einmal je 30 Tage, nur über der Mindestbesetzung und mit Geld im Korridor. **Schutz:** die drei besten Spieler nie.
- Ursache, warum bisher nie: nur 0–0,5 Unruhestifter je Liga und Saison (1,3–1,7 Feindschaften je Verein); Kabine unter −40 in 0,1 % der Vereinswochen. Korrigiert Vorschlag 7c („oder“ statt „und“ hätte nichts bewirkt).
- Grundlage (161 Krisen der Baseline): Kabine größter Treiber in 23 %; im Schnitt unter −10 in 59 %; Kabine +5 hebt 23 % der Krisenwochen über −40, +10 40 %. Zum nächsten Saisonstart liegt die Kabine schon bei +1.
- **Mitzuziehen:** keine Verlängerung (`NO_RENEWAL`), Freigabe auf Wunsch (`ON_WISH`), Markierung in der Kabinengrafik.
- **Im Lauf messen:** Unruhestifter und Auflösungen je Liga, Abfindungen, Kaderstärke danach.

**3 Zerstrittene Spieler im Sommer abgeben – entschieden (09:09): nicht bauen**
- Der Sommer räumt die Kabine schon auf (`SUMMER_KEEP` 0,4; gekippte Vereine −12 → +1); nur 15 % von 86 starten unter −10, von 56 nicht erholten 11. Rest über Maßnahme 2 (keine Verlängerung, Auflösung in den ersten Wochen).

**4 Suspendieren – entschieden (09:10): vorerst nicht bauen**
- Wirkt am selben Problem wie Maßnahme 2, nur vorübergehend. **Im Lauf mitzählen:** wie oft Maßnahme 2 an Schutzregel (Top 3), Geld, Eskalationsstufe oder Mindestbesetzung scheitert. Kommt das häufig vor: Notlösung mit 6 Spielen Pause, höchstens einmal je Spieler und Saison.

**5 Kapitän – entschieden (09:20), noch nicht gebaut**
- **Fehler:** KI-Vereine haben nie einen Kapitän (`matchplan.captain` leer: 0 von 54 zum Start, 0 von 14 nach einer Saison); auf dem Eis springt der Führungsstärkste ein, in Kabine und Ereignissen niemand („Kapitän schlichten lassen“ misslingt immer).
- **Regel:** KI ernennt jeden Sommer einen Kapitän, Ersatz bei Abgang. Beziehungen des Kapitäns zählen **3-fach** (vorher 1,5; übrige Integrationsfiguren bleiben 1,5).
- **Wahl** aus den fünf Führungsstärksten: mit 45–90 % nach Motivationswert des Cheftrainers der in der Kabine Beliebteste (nur was der Trainer sieht), sonst der, mit dem der Trainer selbst am besten auskommt.
- **Wechsel in der Saison** (Matthias, Regel bestätigt 09:22): Kosten wie vorhanden (Moral neu +5, alt −6; Trainer ±6; zweiter Wechsel −1,5 für alle). Wie Maßnahme 2 bei Kabine unter −10 und Ruhe unter −30, höchstens einmal je Saison, vor der Trennung von einem Unruhestifter; dieselbe Trefferchance; dazu prüft ein neuer Trainer den Kapitän einmal bei Amtsantritt.
- Grundlage (Faktor 3, nach KI-Saison): Führungsstärkster −0,4, Beliebtester der fünf +1,7, Unbeliebtester −3,3 (bis −13).
- **Im Lauf messen:** Kapitäne, die der Kabine schaden; Wechsel je Saison; Kabine je Liga (Grenze ±5).

**6 Mäzen ehren – entschieden (09:22, Option B), noch nicht gebaut**
- KI wählt beim Mäzen-Abend die Ehrung (+15, einmal je Saison) bei Ruhe unter −30 und Mäzen-Stimmung unter 60; Dinner (+6) wie bisher unter 40.
- Grundlage: +15 ≈ +8 Ruhe; 19 % der Vereins-Saisons mit Mäzen, davon 5 % mit Krise (ohne Mäzen 9 %).
- **Im Lauf messen:** Ehrungen je Saison, Mäzen-Stimmung in Krisen.

**7 „Spiel der Saison“ – entschieden (09:24): bleibt dem Manager vorbehalten, die KI nutzt es nicht**
- Form +12 für ein Spiel ≈ +0,4 Stärkepunkte (+4 bis +5 Prozentpunkte Siegchance), danach Moral −4 und Frische −5; für Krisen zu wenig.

**8 Fan-Aktionen – entschieden (09:27, Option B: nur die Aktionen, die beim Vorstand wirken)**
- KI setzt bei Ruhe unter −30 ein Benefizspiel an (Vorstand +2, Fans +2), sonst einen Kindertag (+1/+2), höchstens bei jedem vierten Heimspiel; ab Eskalationsstufe 2 nur Kindertag. Übrige Aktionen nutzt die KI weiter nicht.
- Grundlage: Vertrauen +4 hebt 13 % der Krisenwochen über −40.

### Bau E3.53 und Wirkungstabelle für Lauf 3 (22.12.2026, `t14-runde` 875d84d)
Alle Vorgaben = Spiel unverändert (Fingerabdruck gleich). 190 Tests der betroffenen Bereiche bestanden; `check:full` steht vor dem Merge aus. Variante `ki-massnahmen`.

| Geändert | Wo gelesen | Folge im Spiel | Kennzahl in Lauf 3 |
|---|---|---|---|
| `COACH_FIRE.GOAL`, `SUMMER`, `MAX_STAGE` 2 | `club/coachChange.ts`, `data/summerFlow.ts` | mehr Trainerwechsel, Abfindungen, Beziehungen zum Trainer neu | Wechsel je Weg, Abfindungen in der Saison, Krise nach dem Wechsel |
| `COACH_CHANGE.TRUST_SHARE` | `flow/personnel.ts` (auch Manager) | Vertrauen steigt → Ruhe, Druck auf die Moral, Mäzen, Konzerngeld | Vorstand, erholt zum Saisonstart |
| `TROUBLE` 2 Feinde | `team/cabin.ts` → Auflösung, keine Verlängerung, Freigabewunsch, Kabinengrafik | mehr Unruhestifter, mehr Abgänge | Unruhestifter (Ziel höchstens 2), Trennungen, Kaderstärke, Marktzeilen |
| `TROUBLE_RELEASE` (−10, Stufe 1, 3 geschützt) | `club/troubleRelease.ts`, `club/marketAi.ts`, `flow/lageEvents.ts` | Kabine steigt, Kader dünner, Abfindung | Trennungen, Gründe des Scheiterns, Abfindungen |
| `CABIN.CAPTAIN_W` 3 | `team/cabin.ts` | Kapitän hebt oder drückt die Kabine | Wirkung des Kapitäns, Kapitäne unter −1 Punkt, Kabine (±5) |
| `CAPTAIN_AI` | `flow/captainAi.ts` | Kapitän wirkt in Ereignissen (Streit schlichten) und Besprechung | Kapitänswechsel |
| `EVT.AI_P12.HONOR` | `flow/eventWeek.ts` | Mäzen +15 | Ehrungen, Mäzen unter 60 in Krisenwochen |
| `ST.AI_CRISIS` | `arena/stadium/demand.ts` → Prognose und Abrechnung | Vorstand +1/+2, Fans +2, weniger Ticketgeld | Aktionen je Saison, Ergebnis der Vereine |

- **Genauer als besprochen:** Der neue Trainer prüft den Kapitän nicht am ersten Tag, sondern nach 6 Wochen – vorher sieht er die Kabine schlechter (vorhandene Regel). Ein zweiter Wechsel binnen 300 Tagen bringt wie bisher −3 Vertrauen statt eines Vorschusses.
- **Schutz der drei Besten** gilt auch bei Verlängerung und Freigabewunsch.
- **Führungsqualität** in der Messung: Können des Cheftrainers und Motivation von Psychologe bzw. Co-Trainer, je halb; Drittel je Liga und Saison, um die Mannschaftsstärke bereinigt.

**Lauf 3** (Laptop, 8 Welten × **8** Saisons, Matthias 22.12.2026, 09:51): ohne KI `p7-fans-vorstand+ruhe-grundlinie+ki-massnahmen+ohne-eingriffe`, mit KI dieselbe Kette ohne `ohne-eingriffe`. Kapitän und neue Definition der Unruhestifter gelten in beiden.

**Erwartungen (vor dem Lauf festgelegt):** Trainerwechsel 1–4 je Liga und Saison; erholt 45–60 % (Ziel 70 % eher verfehlt); Krisen mit KI seltener als ohne, Liga 1 unter 1; Euphorie ab 40 Wochen mit KI über 10 %; gut geführte Vereine mit weniger Krisen, Unterschied unsicher.

**Nicht geprüft:** Abfindungen im Sommer; Anzeige für den Manager (Texte, mehr Markierungen in der Kabinengrafik); Verhalten der Variante über eine ganze Saison (nur Tests einzelner Regeln, kein Probelauf); Durchreichen von Absteigern; ob einzelne Maßnahmen allein wirken (der Lauf misst sie zusammen).

### Dauer von Euphorie und Krise (22.12.2026)
- **Grundsatz (Matthias 22.12.2026, 06:53):** Ohne KI-Eingriffe dürfen Hoch- und Tiefläufe vorkommen, sofern sie irgendwann enden. Prüfstufen 10/20/30/40/60 Wochen für beide.
- **Messung** (Laptop, Welten 11–18 × 5 Saisons, Saison 1 nicht gezählt, `t14-runde` c567420): Spielwochen über den Sommer hinweg; vorher endete jede Phase in der Auswertung am Saisonende. Die Regeln sind auf denselben Ergebnissen nachgerechnet, ohne Rückwirkung auf Moral, Form und Mäzen.
- **Ergebnis heute:** Euphorie ≥ 20/30/40/60 Wochen 43/21/10/4 %, Krise 34/16/3/1 %. Etwa die Hälfte der laufenden Phasen endet je 10 Wochen, auch bei langen; kein Festfahren.
- **Gegenmittel, Euphorie ≥ 20 Wochen:** Dämpfer wie bei Fans und Kabine 38 %, Serie × 1 37 %, beides 36 %, Sieg bringt bei vollem Vertrauen weniger 35 %. Keines erreicht das alte Ziel (höchstens 20 %).
- Dateien: `S3c-hochphasen/`

### Pflichtmessung in Lauf 2: Top-Zustand (Wunsch Matthias 21.12.2026, 23:41)
Frage: Wie oft kommen Vereine nach Serien-, Gehalts- und Dämpferregel noch in einen Zustand mit deutlichem Bonus aus Fitness + Moral + Form?
- Anteil der Team-Spieltage mit Tagesstärke ≥ Nennstärke + 0,6 (vorhandene Zeile A9/K3.3), dazu ≥ + 0,3 und ≥ + 1,0
- **neu:** Zahl der Vereine je Liga und Saison, die + 0,6 mindestens einmal erreichen, und Dauer der Phasen
- Bonus zerlegt in Moral, Form, Fitness (Werkzeug `scripts/t14/kipp-spielstaerke.ts`, um diese Zeilen erweitern)
- Vergleich mit dem Stand von Lauf 1 auf denselben Welten (11–14, ohne Eingriffe); die neuen Zeilen dafür mit dem alten Stand (Schalter aus) mitrechnen
- Stand Lauf 1 mit KI (8 Welten): 6,8 / 3,0 / 2,8 % der Team-Spieltage ≥ + 0,6 (Soll höchstens 10); Euphorie ohne Eingriffe Ø + 0,39 Punkte
- Zielbild (Matthias 20.12.2026): Mannschaften sollen öfter an 0,6–1,0 Punkte herankommen → sinkt der Anteil durch den Dämpfer deutlich, Dämpferstärke neu vorlegen

Lauf 1: `pnpm simlab --welten 8 --saisons 4 --kerne 8 --basis p7-fans-vorstand --name t14-ruhe-l1 p7-fans-vorstand+ohne-eingriffe`; dazu die Zerlegung je Welt 11, 12, 13, 14.

## Aus
| Eingriff | Schalter |
|---|---|
| Rat Psychologe/Co-Trainer | `EVT.AI_P12.ASK_CALM`, `ASK_CALM_COACH` −101 |
| Pressekonferenz, Mäzen-Abend | `EVT.AI_P12.PRESS_BELOW`, `BACKER_BELOW` 0 |
| Termin ohne Anlass | `EVT.AI_TERMIN_CHANCE` 0 |
| Besprechung, Teamabend, Autogrammstunde aus der Lage | `EVT.AI_TERMINE` (neu) |
| Lichtshow, Fan-Tag | `ST.AI_ACTIONS` (neu) |
| Trainerwechsel | `COACH_FIRE.TRUST` 0 |
| Unruhestifter: Auflösung, Freigabe, keine Verlängerung | `TROUBLE_RELEASE.CABIN` −101, `ON_WISH`, `NO_RENEWAL` (neu) |
| Psychologe | `PSYCH_STAFF.AI_SHARE` 0 |
| Sommerlager, Kurz-Trainingslager | `CAMP.AI_ON` aus, `LOAD.AI_CAMPS` 0 |
| Fanbetreuung | `DEGRESSIVE.FANCARE_*` wie „normal“ |
| Preisschritt im Sommer | `PRICE_SEASON.STEP` 0 |
| Neuer Vorstand | `LEAD.RESET_MONTHS` 999 |

## An (bewusst)
Werbedreh und Sponsorenabend (verpasster Pflichttermin kostet 30 Zufriedenheit), Krisengeld ab Stufe 2 (Geldgeber, Spenden, Notprogramm), Antworten auf Anlässe und Playoff-Prämie, Bau der Heimkabine.

## Funktionsprobe (Welt 11, erste Saison, keine Messung)
Mit KI je Verein: Fan-Tag 2,0, Lichtshow 1,0, Autogrammstunde 1,2, Fanclub-Besuch 0,9, offenes Training 0,9, Teamabend 2,4, Gespräch 1,7, Besprechung 1,3. Ohne Eingriffe: alle 0, nur Werbedreh und Sponsorenabend.
Fingerabdruck mit Vorgaben gleich dem Stand davor.

## Bau der Grundlinie und Wirkungstabelle für Lauf 2 (22.12.2026, `t14-runde` 9aaa8fa)
Alle Schalter aus = Spiel unverändert (Fingerabdruck gleich 9a3ec47, ohne das neue Feld `lead.approved`). 233 Tests der betroffenen Bereiche grün; `check:full` steht vor dem Merge aus.

| Geändert | Wo gelesen | Folge im Spiel | Kennzahl in Lauf 2 |
|---|---|---|---|
| `SQUAD.PRE_SHARE` 1 → 0,95/0,9/0,85 | `club/marketAi.ts` (Vorplanung) | weniger früh gebunden, mehr Kauf im Sommer | Vereine über 100 %, Kaderstärke je Liga, Marktzeilen |
| `SQUAD.RELEGATION_CUT` 0 → 0,1/0,2/0,3; `LEVEL_PAY_NEXT` | `marketAi.ts` `standardTerms`, `market/valuation.ts` (Preis), `data/transition.ts` | Absteiger mit weniger Gehalt; Angebote etwas weniger attraktiv | Überziehung der Absteiger, Abschlüsse/Absagen, Insolvenzen |
| `PLAN.APPROVED_FREE`, `lead.approved` | `finance/forecast.ts` `frameUse` → Monatsabschluss, Saisonbilanz, Aufstiegslizenz | kein Abzug für bewilligte Gehälter | Vorstand „ueberzogen“, Monate nach Deckung, Lizenzverweigerungen |
| `BOARD_STREAK.EXPECT`, `TRUST` 1,5 | `board/streak.ts` | Serien in beide Richtungen | Vorstand „serie“, Euphorie; Trainerwechsel erst in Lauf 3 (in `ohne-eingriffe` aus) |
| `DAMPER.MAX` 3 | `team/calm.ts` → `team/relations.ts`, `flow/eventWeek.ts` | kürzere Hochs und Tiefs | Euphorie ≥ 20 Wochen, Kipper, zurück, Quelle „daempfer“ |
| `CALM.FINANCE[0]` 0 | `team/calm.ts` | Ruhe −5 bei gesunden Vereinen | Finanzen-Beitrag, Moral-Mitte, Anlässe |
| `BACKER.PATRON_TRUST_MID` 60 | `lead/backers.ts` | Mäzen neutral bei 60 | Mäzen-Beitrag, Ausstiege |
| `FANS_T14.FAV_NORMAL` 1 | `flow/eventWeek.ts` | kein Liebling senkt die Mitte | Fans „mitte“ |
| `GRADES_T14.ON` | `effects/eventCompile.ts`, `flow/lageEvents.ts` | allgemeine Ereignisse ohne Schärfe 1,67, Fanprotest nie Gewinn, schwere Ereignisse | schwere je Saison, Kipper danach, Fans „ereignis“/„schwer“ |

**Funktionsprobe** (Welt 11, 2 Saisons, ohne Eingriffe, keine Messung): Vorstand +4/+2/−1 (Lauf 1, gleiche Welt: −4/−11/−15), alle Teile innerhalb ±5; schwere Ereignisse 0,36/0,32/0,25 je Saison (Soll 0,33); Anträge decken einen großen Teil der Monate über dem Rahmen.

**Nicht geprüft:** Anzeige für den Manager (Texte zu Serien, neue Ereignisse im Fenster); Wirkung mit KI-Eingriffen (Lauf 3); Anlässe aus Kabine und Führung (unverändert, größter Rest bei den Fans).

**Korrektur zum Vorschlag E3.49:** Seit P4 wirken alle Anlässe × 1,67; die genannten Beträge (+3/−4) waren die Werte vor diesem Faktor. Mit Schalter gelten die Beträge der allgemeinen Ereignisse wie geschrieben (klein × 0,8).

**Vorschlag Lauf 2** (Laptop): `p7-fans-vorstand+ruhe-grundlinie+ohne-eingriffe`, 8 Welten × 4 Saisons (Vergleich: Variante aus Lauf 1, nicht neu gerechnet); Zerlegung Welten 11–14; `kipp-spielstaerke.ts` Welten 11–14 neu und mit altem Stand.

## Erwartungen vor Lauf 2 (22.12.2026, festgelegt vor dem Lauf; ohne Eingriffe, Saison 1 nicht gezählt)
| Prüfung | Lauf 1 (L1/L2/L3) | Erwartung | Wenn nicht |
|---|---|---|---|
| Beitrag je Wert | Vorstand −5/−12/−16 · Fans +6/+5/+3 · Kabine +7/+4/+3 · Finanzen +5/+4/+4 · Mäzen +2/+1/+2 | jeder innerhalb ±5; Kabine L1 knapp | Quelle des Werts nachstellen |
| Kipper je Liga und Saison | 1,3/1,9/3,3 | weniger; L1 evtl. unter 1, L3 noch über 2 | L1 unter 1 → Dämpfer in der Krise schwächer |
| zurück zum nächsten Start | 23/6/11 % | deutlich höher, unter 70 % (Rest KI, Lauf 3) | gleich → Fehler in der Grundlinie, nicht bei der KI |
| Euphorie ≥ 20 Wochen | 31/31/27 % | 20–30 %; Risiko: Siegesserien heben den Vorstand | ≥ 30 % → Dämpfer stärker oder Serie 1,5 → 1 |
| Bonus-Zustand ≥ +0,6 | alter Stand wird mitgerechnet | etwas seltener und kürzer | deutlich weniger → Dämpferstärke neu vorlegen |
| Vereine über dem Gehaltsrahmen | 14/41/52 % | deutlich weniger, vor allem ungedeckt | Absteiger/Puffer einzeln ansehen |
| Moral Ø, Moral-Hochs | 64,5/60,8/57,0 · 2,1/0,8/0,4 | Ø gleich bis leicht tiefer, L2/L3 weiter unter Ziel | – |
| schwere Ereignisse | – | 0,33 je Verein und Saison, gut = schlecht; selten Auslöser eines Kippers | Rate bzw. Stärke anpassen |
| übriges Spiel (Vollvergleich) | – | kaum Änderung; Markt und Finanzen leicht | Ursache je Zeile benennen |

## E3.54 Fans bewerten auch Tabellenplatz gegen Saisonziel (Matthias 22.12.2026, 12:18: Weg B; 12:42: Größe bestätigt) – gebaut c814113
Befund (Stand KI, 648 Vereins-Saisons): Fans messen nur jedes Spiel gegen die Kaderstärke (E3.42). Unter 0,6 Punkten je Spiel Fans Ø 54, kein Verein im Saisonschnitt unter 40; Ereignisse/Termine +18 bis +24 je Saison, Ergebnisse ≈ +1.
Entschieden: KI-Fan-Aktionen nur mit Anlass (Zufallstermine weg, Fan-Tag im Derby nur bei Fans unter 50); dazu verschiebt der Platz gegen das Saisonziel (`PLAN.GOAL_PLACE`) die Mitte, zu der die Fans zurückpendeln, in beide Richtungen.
Größe: 4 Punkte je Platz, höchstens ±15, ab dem 10. Spiel; Klassenerhalt mit Platz 13 oder schlechter zählt wie 3 Plätze hinter dem Ziel (dieselbe Grenze wie `COACH_FIRE.GOAL.SURVIVAL_PLACE`). Überschlag mit Endplätzen, ohne Rückwirkungen: `S3c-ruhe-l3/diagnose/fans-saisonziel-rechnung.txt`.
Die Wirkung der Ergebnisse (E3.42) bleibt unverändert; beides läuft nebeneinander.

## E3.55 Vertrauensvorschuss nach Können, größerer Trainermarkt (Matthias 22.12.2026, 12:58) – gebaut c814113
- **Vorschuss:** Anteil des Wegs zu 60 = 1/6 + 1/6 je Punkt Können über dem Schnitt der Cheftrainer derselben Ligastufe, 0 bis 1/2; zweiter Wechsel in 3 Jahren die Hälfte, danach nichts. Ersetzt den festen halben Weg (E3.53). Gilt auch für den Manager. Ein zweites Szenario (1/4 ± 1/8) entfällt: Unterschied 2–5 Vertrauenspunkte, nicht messbar.
- **Markt:** 20 statt 4 freie Cheftrainer, jeden Sommer aufgefüllt. Vorher in 27 % der Fälle kein passender Nachfolger (Rechnung).
- **Auswahl:** Der Sportdirektor trifft den besten der passenden mit 45–90 % nach Können (Scouting), ohne Sportdirektor Können 0 = 45 %; sonst irgendeiner davon. Spanne alt − 2 bis + 1 bleibt.
- Echter Trainermarkt: Idee I-66.

### Wirkungstabelle E3.54/E3.55
| Wert | Stelle | Folge im Spiel | Kennzahl |
|---|---|---|---|
| `FANS_T14.GOAL` | `flow/eventWeek.ts goalMid` → `updateMoods` | Fans fallen hinter dem Ziel, steigen davor; damit Ruhe, Zuschauer, Dauerkarten, Sponsoren | Krisentabelle (Fans, Platz), Fans Ø/Streuung, Auslastung, Einnahmen, Ergebnis der Vereine |
| `EVT.AI_TERMIN_CHANCE` 0 | `flow/eventWeek.ts planAiTermine` | keine Fan-Termine und kein Teamabend ohne Anlass; mehr Training (Termin ersetzt eine Einheit) | Fans Ø, Gegenmittel A17, Fitness (p25) |
| `ST.AI_ACTIONS.DERBY_BELOW` 50 | `arena/stadium/demand.ts aiAction` → Prognose, Abrechnung | weniger Fan-Tage: Stimmung in der Halle, Heimvorteil, 5 T€ | Fans Ø, Auslastung |
| `COACH_CHANGE.TRUST` | `flow/personnel.ts newCoachWeek` | Vertrauen nach dem Wechsel, damit Ruhe | neuer Trainer gegen Ligaschnitt, Krise nach dem Wechsel, erholt |
| `STAFF_POOL.HEAD_COACHES` 20 | `data/generator.ts ensureStaff` (Weltaufbau, Laden, Sommer) | mehr Wechsel gelingen; Manager sieht 20 Trainer | passende Nachfolger, „ohne passenden Nachfolger“, Wechsel je Liga, freie Cheftrainer (Anstieg?) |
| `COACH_FIRE.DIRECTOR` | `club/coachChange.ts pickCoach` | schwächere Nachfolger ohne guten Sportdirektor | neuer gegen alten Trainer |

**Nicht geprüft:** Liste mit 20 Cheftrainern in der Oberfläche, Texte für den Manager zu Fans und Saisonziel, Bilder und Feeds (A-74); Ligadrift des Trainerkönnens nur über 8 Saisons.

### Prüflauf (kurz) und Lauf 4
Prüflauf 1 Welt × 8 Saisons, ohne und mit KI (Laptop, 22.12. 13:19): nur ob die Mechanismen greifen, keine Bewertung der Ziele. Greifen sie, folgt Lauf 4 (8 × 8, Ja von Matthias 12:58).

## E3.56 Erholung nach der Krise: nur das Ziel geändert (Matthias 22.12.2026, 15:03/15:05)
- **Der Vorstand geht im Sommer weiter 50 % des Wegs zu 60** (`BOARD_T14.SUMMER_PULL` 0,5). Der Vorschlag 0,7 ist abgelehnt; er stand kurz in der Variante und ist zurückgenommen (d0f07c7), gerechnet wurde damit nichts.
- **Neues Erholungsziel** (ersetzt „70 % der Gekippten zum Saisonstart über −10“, E3.52): **70 % der gekippten Vereine rutschen in der folgenden Saison nicht wieder in die Krise.** Lauf 4: 71 %.

### Befund zur Führung (Lauf 4, `S3c-ruhe-l4/fuehrung.txt`)
- Können von Trainer und Ratgeber: +1 Punkt bei gleicher Kaderstärke = −1,1/+0,1/+0,5 Tabellenpunkte je Saison, praktisch keine Wirkung. Zum Vergleich +1 Stärkepunkt ≈ 20 Punkte.
- Wirtschaften (Eskalationsstufe der **Vorsaison**): Krise 5 / 15 / 32 % bei Stufe 0 / 1 / 2+.

## E3.57 Führung (Matthias 22.12.2026, 15:13: C)
Maßstab in Schicht 3 ist das Wirtschaften: solide Vereine haben deutlich weniger Krisen (erfüllt in Liga 2 und 3). In Liga 1 soll der Zusammenhang entstehen, wenn Schicht 6 die Liga wirtschaftlich schwieriger macht – dort nachmessen. Die sportliche Wirkung des Trainers wird ein eigenes Konzept (K-21), nicht in Schicht 3.

## E3.58 Restabweichungen angenommen (Matthias 22.12.2026, 15:16)
Bewusst angenommen mit dem Stand von Lauf 4: kippende Vereine L1/L2 0,7/0,9 (Ziel 1–2), Ruhe +6/+7/+5 über dem Stand ohne KI (Ziel ≤ 5), Euphorien ab 40/60 Spielwochen 14/8 % (Ziel 10/5 %). Gesamtblick im **finalen Endlauf** zusammen mit der Wirtschaft (Schicht 6) und dem Kadermanagement der KI (O-90, Schicht 5).
Damit ist Punkt 5 „Ruhe im Verein“ inhaltlich entschieden. Offen bis zur Freigabe von Schicht 3: A-74, Technik, Gegenprüfung.

## E3.59 Teststand übernommen (Matthias 22.12.2026, 15:38)

- Schwere Ereignisse lösen immer mehrere, nur eigene Feed-Beiträge aus (Variante C).
- Alle Werte aus Lauf 4 sind die Vorgabe auf `t14-runde` (nicht online), je Änderung eine Kennung und ein Commit, einzeln zurücknehmbar: `schicht3-aenderungen.md`.
- Fingerabdruck gleich dem Teststand von Lauf 4. Würfeltabelle neu: +1 Stärkepunkt 64,4 / 64,4 / 65,1 %. Spiel-Labor (1.500 Spiele je Liga) gegen den Vorgänger: Liga 1 und 3 ohne nachweisbaren Unterschied; Liga 2 Tore 6,18 → 6,01 (nachweisbar, im Ziel), Siegchance +1 Stärkepunkt 65,8 → 63,4 % (ohne Intervall, Ziel 64–66; Eichung mit 12.000 Spielen 64,4).
- Offen: Gegenprüfung durch einen zweiten Chat, Freigabe der Schicht, Deploy.

## E3.60 Drei Restabweichungen des Zustands angenommen (Matthias 22.12.2026, 17:23)

Angenommen mit dem Stand von Lauf 4 (L1/L2/L3), ohne Ursachensuche:

- Vereine mit Moral-Phase ≥ 75 über ≥ 8 Spiele je Liga und Saison 3,3 / 1,5 / 0,7 (Ziel 2–3, mit KI)
- P-25 Zuspitzen, Frische vor den Playoffs über dem Saisonschnitt 2,1 / 0,2 / 0,2 Punkte (Ziel 2–4, ohne KI-Eingriffe)
- Aufgestellte mit Frische im roten Bereich 1,7 (ohne KI-Eingriffe) / 5,3 / 6,9 % (Ziel höchstens 5)

Kein neuer Lauf nach der Übernahme des Teststands: gleiche Werte, gleicher Fingerabdruck wie Lauf 4. Im finalen Endlauf erscheinen die drei Zeilen wieder im Vollvergleich.

## E3.61 Gut gebaute Vereine (Matthias 22.12.2026, 18:04)

Ziel neu: Gut gebaute Vereine geraten höchstens etwa halb so oft in die Krise wie andere, über alle Ligen (ersetzt „höchstens 10 % der Krisenvereine“). Lauf 4 mit KI: 5,3 gegen 10,2 % der Vereins-Saisons.

## E3.62 Vorstand und Jobgefahr (Matthias 22.12.2026, 18:14)

Bleibt so; Schwelle für das Ultimatum bleibt 35. Der „Wechsel an der Vereinsspitze“ (`LEAD.RESET_*`) greift seit der Neubewertung im Sommer nicht mehr und wird in Schicht 11 ausgebaut (A-76). Echte Ultimaten werden im finalen Endlauf gezählt (A-75). Fühlt sich der Vorstand beim Spielen zu zahm an: `BOARD.ULTIMATUM_BELOW` 35 → 40.

## E3.63 Kondition im März (Matthias 22.12.2026, 18:30)

Die Kondition bleibt, das Ziel wird um die gemessenen Werte neu gesetzt: 75–79 / 72–76 / 70–74 (vorher 72–76 / 68–72 / 65–69, F20/F40). Grund: Im Spiel wirkt die Fitness am Spieltag, sie liegt im Ziel und am unteren Rand. Schließt die Wiedervorlage E3.29.

## E3.64 Frische der Vielspieler (Matthias 22.12.2026, 18:43)

Bleibt so, Ziel neu je Liga 85–88 / 82–85 / 81–84 % (vorher 80–82 für alle, P-25 F14). Vielspieler sind überall 4,5–5,5 Punkte müder als der Schnitt. Fühlt sich das Durchspielen der Stars in Liga 1 zu leicht an: gezielt lange Eiszeiten über 25 Minuten härter bestrafen (`COND.OVERLOAD_*`).

## E3.65 Restliche Zeilen (Matthias 22.12.2026, 19:10)

Sammelentscheidung zu V9: Zuordnung in `schicht3-freigabe-pruefung.md` Abschnitt 10. Wichtigster Verweis: Der schlechter ausgeschöpfte Gehaltsrahmen (78 / 85 / 80 %) ist vermutlich eine Folge von S3-18; Schicht 5 und 6 müssen das lösen, sonst wird Liga 1 wirtschaftlich zu leicht.

## E3.66 Fans messen an der Kaderstärke (M1, Matthias 22.12.2026)

Das Paket „Konsolidierung“ senkte auch den Maßstab der Fans (bis +15 Mitte bei gleichem Platz, jedes Jahr wiederholbar). Jetzt gilt für die Fans das Ziel nach Kaderstärke ohne Verschiebung, für den Vorstand das vereinbarte (S3-37). Verworfen: so lassen; einmaliger Abzug bei den Fans. **Nicht geprüft:** Wirkung auf einen Manager mit „Angriff“ (die Fans erwarten nicht mehr als die Kaderstärke), nur am Code beurteilt.

## E3.67 Favoriten (V8, Matthias 22.12.2026, 19:44)

Angenommen: +1 Stärkepunkt 63,2 / 62,5 / 65,1 % (Ziel 64–66), +3 83,5 / 82,3 / 86,7 % (85–88), 3+ Tore Unterschied 33,0 / 31,9 / 33,4 % (33–39). Ursache zum großen Teil der Schub „Jetzt erst recht“ (`MOOD.REACT_UP` 19, seit P-22; Messung `S3d-v4/auswertung.md`). Ist die Tabelle in Schicht 4 zu ausgeglichen, ist er der erste Hebel; er wirkt in allen Ligen, Liga 3 liegt schon oben im Band. Verworfen: jetzt auf ≈ 14 senken (geschätzt nur +0,5, neuer Lauf nötig).

## E3.68 Abbau der Schalter (Matthias 22.12.2026, 20:04)

Die Schalter der Schicht 3 bleiben bis zum **Ende von Schicht 6** und werden spätestens dann abgebaut (A-78). Bis dahin ist jede Änderung einzeln rücknehmbar. Ergebnisse von Schicht 5 und 6 (Gehaltsrahmen, Kontostand) entscheiden, ob vorher etwas zurückgenommen wird.

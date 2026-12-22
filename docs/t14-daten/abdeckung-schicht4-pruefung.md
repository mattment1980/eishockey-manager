# T-14 Schicht 4 – Gegenprüfung der Abdeckungsliste („Was fehlt?“)

Stand 22.12.2026, Prüf-Chat (hat an Schicht 4 nicht mitgearbeitet). Geprüft: `abdeckung-schicht4.md` (Spiel-Code `main` 8401e7b,
Messwerkzeug `t14-runde` c0029ae) gegen die `config/`-Dateien aus dem Auftrag, `core/src/competition/`, `season/licence.ts`,
`base/leagues.ts`, `data/transition.ts`, `leagueSystem.ts`, `del2.ts`, `generator.ts`, `board/`, `lead/`, `market/valuation.ts`, die Ansichten Ligen,
Spieltag, Saisonende, Vorstand, Halle und Ruhmeshalle, `saison-del.md`, E4.1–E4.9 und die Verweise aus Schicht 2 und 3.
Keine Läufe, kein Code, keine Bewertung der Ziele. Alle Verhaltensaussagen sind **am Code gelesen, nicht nachgestellt**.

## 1 Fehlende Zeilen

| # | Fundstelle | Warum sie zählt | Vorschlag |
|---|---|---|---|
| F1 | **Playdowns Liga 2:** `LeagueFormat.playdowns` [11, 14], `playdownBestOf` 7, zwei Runden (`competition.ts`) | Sie entscheiden den Absteiger der Liga 2. Die Liste nennt sie nur als Stellschraube in A16, ohne Kennzahl. Der Messfühler zeichnet die Serien schon auf (`SeriesLg` „playdowns“), der Bericht wertet sie nicht aus. `saison-del.md` hat dazu nichts | Neue Zeile A-II: „Absteiger nach Hauptrundenplatz 11 / 12 / 13 / 14“ und „schlechter Platzierter gewinnt“. **Matthias entscheidet:** Band oder ohne Ziel |
| F2 | **Weitere Chancen-Tabellen:** `OUTLOOK` (`market.ts`: Auf- und Abstiegschance nach Stärkerang, 35 / 15 / 4 %), `CALC.PLAYOFF_REACH` und `PLAYOFFS` (`economy.ts`: Chance und Heimspiele je Saisonziel) | Gleiche Art wie A27: fest eingetragene Wahrscheinlichkeiten, die aus der Tabelle folgen. `OUTLOOK` steuert den Wert der Klauseln, `PLAYOFF_REACH` den Etat. Ändert Schicht 4 die Spreizung, veralten sie unbemerkt | A27 erweitern: gemessene Auf-/Abstiegsquote je Stärkerang und Heimspiele nach der Hauptrunde je Saisonziel gegen die Tabellen. Toleranz **Matthias**; Folgen für den Etat → Schicht 6 |
| F3 | **Achtelfinale der Liga 3 fehlt im Urteil des Vorstands:** `achieved` (`board/board.ts`) kennt Viertel-, Halbfinale und Finale, nicht das Achtelfinale | Beispiel: Platz 3 der Staffel, Aus im Achtelfinale → Bilanz „Platz 3, Pre-Playoffs“, Stufe 1. Das trifft Sportnote, Vertrauen und Auftrag und damit A25 und A26 in Liga 3. Sponsorenboni und Mannschaftsprämie zählen ebenfalls erst ab Viertelfinale, die Playoff-Prämie der Spieler schon ab Achtelfinale | Neue genaue Zeile „Erreichte Runde wird in jeder Liga richtig bewertet und benannt“, Messung T. **Vor dem ersten Lauf klären**, sonst misst A25 in Liga 3 den Befund statt des Ziels |
| F4 | **Nachrücker aus dem Tabellenkeller:** `promotionOrder` enthält alle Vereine des Wettbewerbs, auch Playdown-Teilnehmer und den Absteiger | Werden genug Vereine abgelehnt, steigt z. B. der Zwölfte auf. Bekäme der sportliche Absteiger als Letzter die Lizenz, stünde er zugleich als Auf- und Absteiger da; die höhere Liga würde dann mit einem Verein aus der Regionalliga aufgefüllt | Kennzahl „Platz des Aufsteigers, wenn der Meister nicht aufsteigt“ (Information, der Fühler kennt `promoted`). Regelgrenze (z. B. nur Playoff-Teilnehmer) **Matthias**; Sonderfall als Test |
| F5 | **Nachrücker bei Zwangsabstieg:** `leagueAssignment` nimmt die Bestplatzierten der Liga darunter **ohne Lizenzprüfung** | Zweiter Weg nach oben neben A21. Ein Verein, dem die Lizenz gerade verweigert wurde, kann so aufsteigen; die Reihenfolge folgt dem Hauptrundenplatz, nicht der Playoff-Runde | A20 um diese Regel ergänzen, genau, Messung T; **Matthias:** gilt die Lizenz auch hier? |
| F6 | **Zwangsabstieg und Insolvenz als Regel:** A20 zählt nur die Häufigkeit (0 in 64 Saisons) | Der Weg kommt im Lauf nie vor, seine Folgen prüft also kein Lauf: Nachrücker, zusätzliche Absteiger bei überzähligen Vereinen, verfallener Aufstieg, `DEBT.TRUST_FORCED_DOWN`, Sponsoren, Entlassung. Vorhandener Test: nur ein Verein der Liga 1 | Eigene Zeile „Sonderfälle der Ligazuordnung“, genau, T: Zwangsabstieg in Liga 1 / 2 / 3, des Meisters, des Absteigers, zwei zugleich, zusammen mit „niemand hat eine Lizenz“. Ligagrößen immer 14/14/12/14 |
| F7 | **Vorrat an neuen Vereinen:** `NEWCOMER_CITIES` 16 Nord, 16 Süd (`leagueSystem.ts`), `newcomerClub` | Absteiger in die Regionalliga kommen nie zurück, ihre Stadt bleibt vergeben. Bei zwei Neulingen je Saison sind 32 Städte nach etwa 16 Saisons weg, in einer Region auch früher. Danach heißt ein Verein „Coburg 2043“ | Zeile A-IV „Neue Vereine: Stadt ohne Jahreszahl, keine Dublette“, genau, bis zur geplanten Spieldauer. Test ohne Lauf; lange Spieldauer → Schicht 7. **Matthias:** Städte ergänzen oder Rückkehrer zulassen |
| F8 | **Auftrag und Planungsnote des Vorstands:** `LEAD.TASK_*`, `PLAN_TOL`, `PLAN_PER_YEAR`, `PLAN_MAX_YEARS`, `CLAIM_ADAPT` (`lead/trust.ts`), `PLAN.TRUST_*`, `BOARD_T14` | Bewegen das Vertrauen und stehen in keiner Zeile. A26 nennt nur `BOARD_WEIGHTS`, `ULTIMATUM_BELOW`, `FINANCE`, `CHARACTER`; A24 nur den Anspruch ans Gelände. Der Auftrag ist in der Bilanz sichtbar | A26-Stellschrauben ergänzen; Kennzahlen „Vereine mit Auftrag / Auftrag erfüllt“ und „Vereine mit Abzug der Planungsnote“ – ohne Ziel – Matthias entscheidet. `RESET_*` entfällt (A-76) |
| F9 | **Saisonkalender:** `seasonDateOf`, Abstände der Nachsaison (5, dann 2–3 Tage), Termine der Sommerpause (`OFFSEASON_PHASES`: Bilanz 01.05., Gespräche 25.05.) | A28 prüft nur Spiele je Verein. Nachgerechnet für 2026/27: letzter Hauptrundentag 14.03.; Saisonende Liga 1 21.04.–16.05., Liga 3 28.04.–28.05. Die Nachsaison kann also nach beiden Sommerterminen enden | Zeile A-VII „Saisonende und Reihenfolge der Termine“: Datum stimmt, kein Termin springt zurück; genau, T am Kalender. Wunschspanne für das Saisonende: **Matthias** |
| F10 | **Aufstieg ohne Vorwarnung:** Lizenz wird erst nach dem letzten Spiel geprüft (`reviewLicences`); in der Oberfläche steht vorab nur die Gästekabine (`Venue.tsx`) | B6 führt nur die Meldung danach. Der Manager sieht vorher nirgends, ob Kontostand und Gehaltsrahmen für die Lizenz reichen | B-Zeile „Stand der Aufstiegslizenz vorab“ – heute nicht vorhanden. **Matthias:** gewünscht (Schicht 9) oder bewusst nicht |

**Fehlende Anzeigen (Abschnitt B)**

- **B-a** Vorstand: Der Name des Ziels passt nicht zur Wertung. Angezeigt wird „Direkt ins Viertelfinale“, die Bilanz zählt jedes erreichte
  Viertelfinale, auch über die Pre-Playoffs. In Liga 3 gibt es kein direktes Viertelfinale. Das Titelziel heißt je nach Stelle „Meisterschaft“ oder
  „Finale erreichen“; gewertet wird das Finale. → B10, zusammen mit F3.
- **B-b** Saisonende Liga 3: Es steigen zwei Vereine ab, die Karte „Absteiger“ zeigt nur `comp.relegated`, also den Letzten der Staffel Nord – auch
  einem Verein aus dem Süden (`Offseason.tsx`). → B5.
- **B-c** Ligen, frühere Saisons: Meister und Absteiger aus dem Archiv (`season/history.ts`); betroffen von C2. → neue B-Zeile, genau.
- **B-d** Ruhmeshalle: Meisterschaften und Bestenlisten; Schicht 2 (B21) hat sie an Schicht 4/6 verwiesen, hier fehlt sie. → B12, ohne Ziel – Matthias entscheidet.
- **B-e** Vorstand: Auftrag, Planungsnote, Paket „Angriff“/„Konsolidierung“ (verschiebt das Saisonziel des Managers). → F8, A25.
- **B-f** Spielende durch Abstieg aus Liga 3 oder Insolvenz (`checkDropOut`, `World.fired`). → B7, genau; für den Abstieg gibt es schon einen Test.

## 2 Lücken in vorhandenen Zeilen

**Messung passt nicht zur Aussage**

- **L1 A26 misst nicht die Jobgefahr.** Gemessen wird das Vertrauen der letzten Spielwoche, **vor** der Saisonbilanz. Das Ultimatum kommt aber **nach** der
  Bilanz, und die kann das Vertrauen um mehr als 20 Punkte bewegen. E4.8 sagt „am Saisonende“. Der Überschlag zu E3.62 ergab Ultimaten in ≈ 10 / 23 / 27 %
  der Vereins-Saisons, die Zeile zeigt 9,4 / 14,0 / 14,1 %. → Zusätzlich „unter 35 nach der Bilanz“ messen (A-75 verlangt es vor dem nächsten Welt-Lauf,
  noch nicht gebaut). **Matthias:** Für welchen der beiden Werte gilt 5–15 %?
- **L2 A12 Liga 3 über beide Staffeln.** `lgStartGap` bildet Schnitt und Schwächsten aus allen 26 Vereinen – derselbe Fehler wie C1. → Je Staffel (E4.4).
- **L3 A12 „höchstens“ gegen Durchschnitt.** E4.6 sagt „der schwächste Verein höchstens 1,5 unter dem Schnitt“, die Ampel nimmt das Mittel über die Welten.
  Beispiel: 1,0 und 2,0 ergeben grün. Der größte Abstand steht nur als Information. → **Matthias:** jede Welt oder im Mittel?
- **L4 A12, zweite Kennzahl** „Abstand Stärkster–Schwächster je Liga“: kein Band, kein „ohne Ziel“, kein Messweg.
- **L5 A25 Aufteilung fehlt.** „Ziel erreicht“ heißt für den Titelfavoriten Finale, für Rang 11–14 nur Klassenerhalt. Mit den heutigen Tabellen
  (`FINAL_CHANCE`, `PLAYOFF_CHANCE`) und einem Absteiger liegt Liga 1 grob überschlagen bei rund 60 % oder darüber, also am oberen Rand des Bands. → Quote je Saisonziel
  ausweisen, sonst ist nicht erkennbar, welcher Rang klemmt. Liga 3 zusätzlich F3.
- **L6 A22 Liga 3 ist immer grün.** Dort gibt es weder Raum- noch Komfortauflagen, und die Gästekabine hat Mindeststufe 0. Die Strafen für Ebene 3
  (`LICENCE_FINE`, `AWAY_FINE`) greifen nie. → Liga 3 „–“. `AWAY_FINE` fehlt als Stellschraube; die Gästekabine hat keine eigene Frist → getrennt zählen.
- **L7 A22, zweite Kennzahl** „Aufsteiger, die nach der Frist erfüllen“: in der Liste als Information, im Bericht `schicht4.md` nicht vorhanden. Abschnitt F nennt sie nicht als Lücke.
- **L8 A27 vergleicht einen anderen Rang.** Das Spiel nimmt den Rang der **bestmöglichen** Aufstellung (`strengthRanking`), der Bericht den der eingestellten zum
  Saisonstart. → Gleiche Rangbildung oder Abweichung vermerken.
- **L9 C6 gilt auch fürs Finale.** `FINAL_CHANCE` summiert sich je Staffel auf rund 2, in Liga 3 gibt es aber nur zwei Finalisten für beide Staffeln. C6 nennt nur den Titel.
- **L10 A16 ohne Staffeln und Regionen.** `moveFaults` prüft nur Ebenen, nicht ob ein Absteiger der Liga 2 in die Staffel seiner Region kommt. Größen deckt die Dauerprüfung ab. → T ergänzen.
- **L11 A18 Liga 3 „–“:** Ob Neulinge die Klasse halten, misst niemand (A17 misst nur Punkte). → Information, ohne Ziel – Matthias entscheidet.

**Laufgröße trägt das Ziel nicht** (Überschlag, 95 %, 8 Welten × 10 gezählte Saisons, Saisons als unabhängig gerechnet; tatsächlich eher ungenauer)

| Zeile | Ziel | Werte | Zufall | Folge |
|---|---|---|---|---|
| L12 A27 | ≤ 5 Punkte Abweichung auf Rang 1–4 | 160 Tabellen (L1+L2) | ± 7 (Titel 36 %), ± 8 (Finale 60 %) | Für ± 5 wären rund 370 Tabellen nötig: größerer Lauf, mehrere Läufe zusammen oder weitere Toleranz |
| L13 A13 | derselbe Verein in ≤ 50 % der Welten | 8 Welten | Bei wahren 60 % zeigt der Lauf in 4 von 10 Fällen trotzdem Grün | Braucht nur Saison 1, also viele Welten × 1 Saison |
| L14 A6 | ≤ 1 von 10 Saisons | 80 (L3: 160 Staffel-Saisons) | Bei wahren 10 % in 4 von 10 Fällen Rot | Grenzwerte als Gelb behandeln; Zahl der Fälle nennen |
| L15 A11a, A18 | Bänder 15–30 Punkte breit | je 80 | ± 7 bis ± 11 | Nur deutliche Abweichungen sind belastbar |
| L16 A11b | 3–6 in 10 Saisons | Fenster von 10 gezählten Saisons | 1 Wert je Welt | M4a im Testkonzept plant 10 Saisons: Die Zeile bliebe leer. **11 Saisons** dort eintragen |

**Bänder und Quellen**

- **L17 A5, A6 Definition der Quelle fehlt.** Der Fühler zählt jede Niederlage der Hauptrunde, auch nach Verlängerung. `saison-del.md` sagt nicht, ob die DEL-Serien
  genauso gezählt sind. Im Spiel selbst beendet eine Niederlage n. V. die Serie (`REL.STREAK_REG_ONLY`). → Beim Recherche-Stand nachtragen.
- **L18 A8 „best of 7“.** Die 63 DEL-Serien enthalten die Saison 2020/21, die laut derselben Datei kürzere Serien hatte. → Vermerken oder Quote ohne 2020/21 nachtragen.
- **L19 A1–A6 Sondersaisons.** 2020/21 (38 Spiele, zwei Gruppen) und die zwei DEL-Saisons mit 15 Teams stecken in den Spannen. → Als bewusste Entscheidung vermerken.
- **L20 A29 „genau“ ohne Referenz.** Der Wechselschluss liegt 58 Tage vor dem letzten Hauptrundentag, 2026/27 am 15.01. Ob das zur DEL passt, ist nicht recherchiert. → Recherche oder „ohne Ziel“, **Matthias**.

**Feste Zahlen und Code-Leser**

- **L21 C4 unvollständig.** Auch fest in der Logik: der 1. November (`market/offers.ts` zweimal, `lead/squad.ts`, `Market.tsx`, `Planner.tsx`, `hints.ts`), obwohl
  `TRANSFER_WINDOW.PLANNING_MONTH` dasselbe Datum führt; die Zielränge zweimal (`flow/economy.ts` **und** `lead/goal.ts` `goalOfRank`); Platz 10 beim
  Playoff-Versprechen (`transition.ts`); Kapazität und Vereinstyp der Neulinge (`newcomerClub`). → A-79 erweitern, sonst erreicht eine Änderung nur einen Teil der Stellen (wichtig für A30).
- **L22 Stellschrauben in `data/`.** `LEAGUE_SPREAD`, `LEVEL_QUALITY`, Vorlagen `base`, `BUDGET_BY_PROFILE` stehen nicht in `config/`; im Labor-Katalog fehlen
  außerdem `LICENCE`, die Chancen-Tabellen und `BOARD.ULTIMATUM_BELOW`. M4c (Varianten der Startwelt) braucht dafür einen Weg.
- **L23 C2 hat mehr Leser.** Neben den genannten auch das Archiv (B-c), der Auftrag (`taskMet`) und die Prestige-Bilanz über `achieved`. A25 wertet einen geretteten Absteiger dadurch als „Ziel verfehlt“.

**Querbezüge und Rahmen**

- **L24 Ketten stehen nur im Bericht, nicht in der Liste.** Vorschlag:
  - **Startwelt → Tabelle:** A12 → A13, A4, A5, A6, A1. Eine flachere Startwelt wirkt vor allem in den ersten Saisons.
  - **Neulinge → Liga 3:** A17 → A4, A5, A6, A1. Zwei Neulinge je Saison prägen dort das Schlusslicht; deshalb Liga 3 mit und ohne Neulinge ausweisen.
  - **Stärkekurve → Playoffs → Chancen → Ziel:** A7 → A8, A9, A11 → A27, F2 → A25 → A26. Ändert sich A8, sind A27 und A25 mit zu lesen.
  - **Lizenz → Aufstieg:** A21 → A16, A18, A11b (bleibt der Meister in der Liga, kann er den Titel verteidigen). Hängt am Geld: Schicht 6 verschiebt A21, A22 und A23, danach nachmessen.
  - **Rückwirkung auf Schicht 3:** A1, A5, A25 → Vertrauen, Trainerwechsel, Ruhe. E4.8 nennt das nur für die Zielränge.
- **L25 Laufbudget** fehlt in der Liste und im Testkonzept (Projektanweisung D, Pflicht vor dem ersten Lauf).
- **L26 Noch ohne Werkzeug trotz Zielzeile:** A15 „erste Reihe gegen den Rest“ (Standbild; dazu fehlt ein Band oder „ohne Ziel“) und die Tests zu A28–A31. Der Funktionslauf des Fühlers steht aus.

## 3 Andere Schicht

| Fundstelle | Ziel-Schicht |
|---|---|
| Klauselwert aus `OUTLOOK`, `SALARY.DANGER_*` (Ligavertrag in Abstiegsgefahr), Playoff-Versprechen beim Saisonwechsel, `FINE.START_CLAUSE_*`, `FINE.BONUS_*` | 5 |
| `CALC.PLAYOFF_REACH`/`PLAYOFFS` (Wirkung im Etat), Sponsorenboni „Playoffs“ in Liga 3, Folgen des Abstiegs bei Sponsoren und Fans, `COSTS.LICENSE`, `GROUNDS` Preise und Unterhalt | 6 |
| Schwelle der Jugendarbeit in Liga 3 (`youthBelowMinimum`: kein Jahrgang), Nachwuchsligen mit eigenem Auf- und Abstieg, `STRONG_IMPORTS`, `FRESH_LEVELS` | 7 |
| `TEST` (Testspiele: Zahl, Heimvorteil, Einnahmen) – bisher in keiner Liste | 6, Vorschlag ohne Ziel |
| `NEWS_MAX`, `GROUNDS.SHOW_*`, Texte zu Lizenz und Saisonziel | 9 |
| `BOARD_STREAK`, `COACH_FIRE`, `TROUBLE_RELEASE`, `SUMMER`, `AWARDS`, `SHORTAGE`, `THREE_STARS` | in 3 abgedeckt |
| `STARS` (Schicht 2 B16), `PREVIEW` (Schicht 3 B5, E3.11) | erledigt |

Abschnitt D der Liste um diese Zeilen ergänzen.

## 4 Vor dem ersten Lauf nötig

1. **F3 klären** (Achtelfinale) und **B-36 nachstellen**, weil beide A25 und A26 verfälschen.
2. **Fühler ergänzen:** L1 (nach der Bilanz), L2 (je Staffel), L5 (je Saisonziel), L7, F1, F2, F4.
3. **Entscheidungen Matthias:** F1, F2, F4, F5, F7–F10, B-d, L1, L3, L4, L11, L12 (Toleranz oder Laufgröße), L20, L25, L26.
4. **Vorschläge fürs Backlog** (vom Runde-Chat anzulegen): F3 mit B-a, B-b, F4/F5, F7; A-79 um L21 erweitern.

## 5 Fazit

**Nicht vollständig:** 10 fehlende Zeilen, 6 fehlende Anzeigen und 26 Lücken – am schwersten wiegen das nicht gewertete Achtelfinale der Liga 3 (F3),
die Jobgefahr, die vor statt nach der Saisonbilanz gemessen wird (L1), und die Prämienchancen, die der geplante Lauf nicht genau genug messen kann (L12).

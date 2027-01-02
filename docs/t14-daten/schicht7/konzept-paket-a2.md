# Konzept Paket A2: Talente, Ausländerkurve, Superstars (T-14 Schicht 7)

Stand 2.1.2027. Zusammenfassung für die Entscheidung von Matthias und die Gegenprüfung. Noch nicht gebaut.
Baut auf Paket A auf (`konzept-talente-markt.md`, Zweig `t14-schicht7`). Ersetzt dort 3.7 bis 3.10. Messdaten: `../S7-L1/auswertung.md`.

Kennzeichen: **E** = Matthias hat entschieden · **V** = Vorschlag von Claude, offen.

---

## 1 Ausgangslage

Paket A ist gebaut und gemessen (S7-L1: 8 Welten × 15 Saisons). Es bremst die Drift, hält die Ligen auf Abstand und lässt die Preise stabil. Vier Dinge passen noch nicht:

| Problem | online | Paket A | Ziel |
|---|---|---|---|
| Talente der Liga 3 steigen auf | 38 % | 44 % | ab 60 % |
| Talente wechseln zu einem anderen Drittligisten | 36 % | 32 % | höchstens 15 % |
| Liga 1: Saisons mit abgehängtem Letzten (fast immer der Aufsteiger) | 36 % | 66 % | höchstens wie online (V) |
| Liga 1: Spielerbudget genutzt | 92,0 % | 89,7 % | ab 92 % |

## 2 Überblick

| Teil | Löst | Kern |
|---|---|---|
| A · Aufstiegsoption | Talente wechseln seitwärts | Talent verlängert beim eigenen Verein und darf trotzdem nach oben |
| B · Ausländerkurve | Aufsteiger ohne passende Ausländer | je Liga eine Mischung aus Spitze, Stammspielern und Breite |
| C · Superstars | Geld der Reichen bleibt liegen | wenige teure Altstars, um die geboten wird |

Jeder Teil bekommt einen eigenen Schalter.

---

## 3 Teil A: Talente mit Aufstiegsoption (V)

**Ursache (gemessen).** Das Talent sagt bis Juni jedem Verein seiner Liga ab, auch dem eigenen. Danach verlängern nur noch 16 % beim eigenen Verein (online 34 %); 75 % der Seitwärtswechsel liegen im Juli. Vermutung: Der eigene Verein hat den Platz dann schon besetzt.

**Regeln**
1. Ein Talent darf beim **eigenen** Verein jederzeit verlängern, für genau ein Jahr und mit Aufstiegsoption.
2. Die Option erlaubt den Wechsel zu einem Verein einer **höheren** Liga bis zum **31. Juli**. Der Vertrag wird damit erfüllt, nicht gebrochen (Vorgabe Matthias: Verträge gelten).
3. Andere Vereine derselben Liga lehnt es vor dem 1. Juni weiter ab, danach nur ein Jahr (Notfall, E).
4. Der Zug nach oben beginnt 0,3 statt 0,6 unter der Entwicklungsgrenze.
5. Unverändert: bis 24 Jahre, mindestens 0,5 Luft bis zum Potenzial, 20 % Nachlass für den Aufstieg.

*Beispiel:* Ein 20-Jähriger mit 8,8 verlängert im Februar bei seinem Drittligisten. Im Juli will ihn ein Zweitligist. Er geht, sein Verein sucht Ersatz. Kommt kein Angebot, spielt er noch ein Jahr dort.

**Warum 31. Juli und nicht 30. Juni:** 47 % der Aufstiege ab Stärke 8,7 fallen in den Juli (1.135 von 2.395). Der frühere Vorschlag „30. Juni“ hätte sie verhindert.

**Was die Schwelle allein bringt:** wenig. Auch ab 8,7 wechseln mit Paket A 40 % seitwärts. Der wirksame Hebel ist die Option.

**Bau**
- Neue, freiwillige Vertragsklausel (`schema/basics.ts`, kein Bruch des Datenformats). Die vorhandene Ausstiegsklausel taugt nicht: Sie gilt ab Stärke 13, wird gewürfelt, und der Spieler verlässt das Spiel.
- `market/offers.ts`: `availability` sperrt heute jeden mit unterschriebenem Folgevertrag. Ausnahme: Option und Bieter aus höherer Liga. Beim Abschluss ersetzt der neue Vertrag den alten.
- `training/development.ts` (`climbRefusal`): der eigene Verein ist ausgenommen.
- KI: Der abgebende Verein plant nach einem Abgang neu; der Manager bekommt eine Meldung.

### Nachtrag 2.1.2027: Steigen die Seitwärtswechsler später auf?

Deutsche bis 24 Jahre ab Stärke 8,7 in Liga 3, mindestens vier Saisons weiterverfolgt (S7-L1):

| Erstmals in einer höheren Liga | online (1.204) | Paket A (1.281) |
|---|---|---|
| nach höchstens 1 Jahr | 7 % | 25 % |
| nach 2 Jahren | 20 % | 16 % |
| nach 3 bis 4 Jahren | 18 % | 12 % |
| bis dahin nicht | 55 % | 47 % |

- Wer beim eigenen Verein bleibt, steigt nicht öfter auf (Paket A: 57 % auch nach vier Jahren nicht). **Die Aufstiegsoption macht aus „quer“ also „bleibt“, löst aber das Festhängen nicht.**
- **Ursache ist die Entwicklungsbremse, nicht das Potenzial:** In den Endwelten (3 Welten) haben diese Talente im Mittel Stärke 8,9 und Potenzial 10,4; 73 % könnten 10,0 erreichen. Zwischen zwei Verträgen wachsen sie in Liga 3 um 0,07 je Jahr, gleich starke in Liga 2 um 0,33.
- Die Bremse greift bei 8,9. Der 18. Feldspieler eines Zweitligisten hat 9,0. Das Talent bleibt knapp unter dem Niveau stehen, ab dem es gebraucht wird.

**Vorschlag dazu (V):** Die Bremse oberhalb der Grenze mildern: 50 statt 10 % des normalen Wachstums (`DEV.CAP_STALL`). Die Grenze selbst (oberstes Viertel, E) bleibt. Das Talent wächst langsamer als oben, aber über die Schwelle der Liga 2. Gilt auch für Liga 2 zu 1. Risiko: mehr Drift, und der Abstand der Ligen schrumpft wieder (P3, P4).

**Messung neu:** P1 und P2 zählen heute alle unter 31 ab der Grenze. Künftig: bis 24 Jahre, ab der Schwelle des Zugs nach oben, dazu als dritte Zahl „bleibt mit Option“. **Die Ziele 60 % und 15 % müssen dann neu bestätigt werden:** Mit der Option ist „bleibt“ ein gutes Ergebnis, das den Anteil der Aufsteiger senken kann.

---

## 4 Teil B: eine Ausländerkurve je Liga (E)

**Ursache (gemessen).** Aufsteiger haben 5,0 Ausländer (online 6,1) bei gleichem Budget. Neue Ausländer entstehen um 13,6 und 11,2; dazwischen fehlt, was ein Aufsteiger braucht. Spieler um 11,5 wurden gut 20 % teurer. Rund zwei Drittel des Rückstands kommen aber daher, dass die Liga 2 insgesamt schwächer ist.

**Kurve (E).** Startwerte; im Spiel gilt der Abstand zum Ligaschnitt, damit sie mitwächst.

| Kategorie | Liga 1 | Liga 2 | Liga 3 |
|---|---|---|---|
| Spitze | 13 bis 14,5 (25 %) | 11 bis 12 (20 %) | 9,5 bis 10 (15 %) |
| Stammspieler | 12 bis 13 (40 %) | 10 bis 11 (45 %) | 8,5 bis 9,5 (45 %) |
| Breite | 11 bis 12 (35 %) | 9 bis 10 (35 %) | 7,5 bis 8,5 (40 %) |
| *Abstand zum Ligaschnitt* | *−0,8 bis +2,7* | *−0,6 bis +2,4* | *−0,5 bis +2,0* |

**Menge (E)**
1. Offene Plätze je Verein: 9 / 4 / 3 minus Ausländer mit Vertrag für die neue Saison.
2. Davon ab, je Kategorie: jeder passende Ausländer ohne Vertrag für die neue Saison.
3. Liegen die Abschlüsse unter dem Marktpreis, kommen weniger (Regel der Lückenfüller, `dealSignal`).

**Lückenfüller (E):** nur noch Deutsche, rund 2,0 unter dem Ligaschnitt wie in Paket A.

**Ankunft (V):** im Mai mit dem Kaderplan nach der Saisonbilanz statt beim Saisonwechsel am 1. August. Dann haben die Aufsteiger ihr Geld noch.

**Bau:** Die Erzeugung ersetzt `STRONG_IMPORTS` und den Ausländeranteil in `gapFillers` (`data/src/transition.ts`). Für den Mai gibt es ein Vorbild: Die Geheimtipps der Berater entstehen schon im Sommerablauf in `data/src/agents.ts`. Werte nach `data/src/leagueSystem.ts`, Katalog im Labor.

---

## 5 Teil C: Superstars im Karriereherbst (E)

- 3 je Sommer, ab 33 Jahren, Ankunft im Mai.
- Einstieg 25 % über dem normalen Preis. Ohne Angebot sinkt die Forderung um 5 Punkte je Monat.
- Wer bis zum Saisonstart keinen Verein hat, verlässt das Spiel.
- Die Zahl ist fest und hängt nicht am übrigen Geld der Reichen (keine Hilfsgröße).
- Keine Sonderregel für Reiche: Der Preis und das höchste Einzelgehalt (15 bis 20 % des Spielerbudgets) trennen von selbst.

**Stärke: bitte neu entscheiden.** Vereinbart waren 15 bis 16. Nachgerechnet ist 16 zu teuer: normaler Preis geschätzt 1,7 Mio. €, im Mai also rund 2,1, im August rund 1,9 Mio. €. Die KI der Reichen gibt höchstens 1,4 bis 1,9 Mio. € für einen Spieler aus. **Vorschlag (V): 15 bis 15,5.**

**Erwartung:** 2 bis 3 Punkte mehr genutztes Budget bei den vier Reichsten, kaum Wirkung auf die Kräfteverhältnisse, weil die KI ab 31 im Regelfall nur ein Jahr bietet.

---

## 6 Erwartung und Prüfung

Vergleich auf denselben 8 Welten × 15 Saisons. Die Stände online und Paket A liegen schon vor.

| # | Kennzahl | Paket A | erwartet mit A2 | Stopp |
|---|---|---|---|---|
| Q1 | Talente wechseln seitwärts (neue Messung) | wird neu ausgewertet | höchstens 15 % | über 25 % |
| Q2 | Talente steigen auf (neue Messung) | wird neu ausgewertet | nicht weniger als mit Paket A | 5 Punkte weniger |
| Q11 | Festhängende Talente: nach vier Jahren nie höher gespielt | 47 % (Seitwärtswechsler) | höchstens 30 % | über 45 % |
| Q3 | Ausländer je Aufsteiger, Liga 1 | 5,0 | 7 bis 9 | unter 6 |
| Q4 | Saisons mit abgehängtem Letzten, Liga 1 | 66 % | höchstens 40 % | über 55 % |
| Q5 | Spielerbudget genutzt, Liga 1 | 89,7 % | ab 92 % | unter 90 % |
| Q6 | Spielerbudget übrig, vier Reichste | 12,8 % | 9 bis 11 % | über 12,8 % |
| Q7 | Superstars mit mindestens zwei Bietern | neu | ab 50 % | unter 25 % |
| Q8 | Neue Ausländer, die einen Verein finden | neu | ab 70 % | unter 50 % |
| Q9 | Einsätze deutscher Spieler bis 25 | wird ausgewertet | höchstens 10 % weniger | über 20 % weniger |
| Q10 | Verschiedene Meister in 10 Saisons, Liga 1 | 5,2 | bleibt (3 bis 6) | unter 3 |
| P3 bis P12 | wie im Konzept Paket A | | Ziele unverändert | wie dort |

**Lauf:** ein Stand mit allen drei Teilen, dazu `ohne-kurve` als zweiter Stand (V), weil die Kurve am meisten verschiebt. Rund 80 Minuten je Stand. Freigabe durch Matthias nötig.

---

## 7 Risiken

1. **Drift kommt zurück.** Die Kurve liegt im Mittel über dem Ligaschnitt (Liga 1 rund +0,7, Liga 2 +0,8, Liga 3 +0,7). Liga 3 bekommt erstmals gezielt starke Ausländer. Betroffen: P3, P4, P5.
2. **Deutsche verlieren Plätze**, vor allem die Jahrgänge direkt nach der U23.
3. **Angebot im Mai falsch gezählt.** Auslaufende Verträge zählen als verfügbar, auch wenn diese Spieler bei ihrem Verein verlängern. Dann entstehen zu wenige.
4. **Option verschiebt die Lücke.** Der Drittligist verliert sein Talent im Juli und muss spät Ersatz finden.
5. **Aufsteiger bleiben arm:** 2,6 gegen 4,4 Mio. € bei den Vereinen davor. Q4 kann trotz voller Plätze verfehlt werden.

## 8 Nicht geprüft

- Wirkung in einer Welt mit Manager, Zeit nach Saison 15.
- Paket A und A2 gegen die eingefrorenen Basen der Schichten 4 bis 6 (am endgültigen Stand).
- Ausbildungsentschädigung, wenn die Option gezogen wird.
- Ob der Manager die Superstars oder die Option ausnutzen kann (Extremstrategien).

## 9 Offene Entscheidungen

1. Teil A so bauen, mit Frist 31. Juli?
2. Ziele für Talente nach der neuen Messung bestätigen (Q1, Q2)?
3. Superstars 15 bis 15,5 statt 15 bis 16?
4. Auch die normalen neuen Ausländer schon im Mai?
5. Lauf mit zwei Ständen (alles / ohne Kurve)?
6. Entwicklungsbremse mildern (10 → 50 %)?

### Entschieden nach der Gegenprüfung (Matthias, 2.1.2027)

- **E-A2.0 Potenzial-Bedingung (Option 6):** Ein Talent bis 24 will nur nach oben, wenn sein Potenzial mindestens den Schnitt der nächsthöheren Liga erreicht (`niveauOf`). Liga 3 zu 2 und 2 zu 1. Entwicklungsbremse bleibt 10 %, Option 5 ist Reserve.
- **E-A2.1 Wechselwunsch über der Entwicklungsgrenze (Variante C):** dieselbe Bedingung bis 24; ab 25 zählt die heutige Stärke gegen den Schnitt der höheren Liga. Gilt auch für das Saisongespräch „will höher“, Treue und Rabatt. Ändert die Entscheidung vom 29.11.2026.
- **E-A2.2 Zählung im Mai:** Ausländer ab 35 ohne Vertrag zählen nicht als Angebot (sie hören am 1. August sicher auf, `data/src/transition.ts`), alle jüngeren schon. Am 1. August zweiter Abgleich: nur noch fehlende kommen nach. Ändert Mengenregel Punkt 2 und weicht vom Prüfbericht ab (dort ab 33). Nachgerechnet, 2 Welten, 24 Sommer, neue je Sommer Liga 1 / 2 / 3: alle zählen 3,7 / 5,6 / 20,4 · ohne 33+ 12,0 / 10,2 / 30,5 · ohne 35+ 8,3 / 9,0 / 28,2 · gebraucht 9,1 / 10,0 / 24,9.
- **E-A2.3 Abstand der Ligen und Aufsteiger:** P3 bleibt Ziel. Der Aufsteiger soll sich im Sommer stark verbessern können, zunächst nur über die Ausländerkurve. Messung: Rückstand in Stärkepunkten (online 0,87, Paket A 1,16: +0,16 aus dem Abstand der Ligen, +0,13 aus dem schwächeren Sommer). **Reserve, nicht bauen:** `PROMOTION.PHASE` 35 / 70 → 50 / 75 %, falls die Kurve nicht reicht.
- **E-A2.4 Superstars:** Stärke 15 bis 15,5. Kein eigener Star-Tausch, es gilt der vorhandene Austausch aus dem Kaderplan (Wer ersetzt werden soll, gibt Platz und Lizenz im Mai frei, `club/planMarket.ts` 54 bis 59). Mitte Mai haben 22 % der vier Reichsten schon 11 Ausländer für die neue Saison (2 Welten, 24 Sommer). Messen: Stars ohne Verein, obwohl ein Reicher das Geld hätte. **Reserve:** eigener Star-Tausch.
- **E-A2.5 Aufstiegsoption:** Frist 31. Juli. Der eigene Verein bietet nicht mit; das Talent nimmt ein ausreichendes Angebot von oben an, ohne Vergleich mit seinem Vertrag. Hinweis im Verhandlungsfenster, Meldung beim Weggang. Bauliste ergänzt: auch `decide` (`club/marketAi.ts` 57) überspringt heute jeden mit Folgevertrag.
- **E-A2.6 Ankunft:** alle neuen Ausländer im Mai, direkt vor dem Kaderplan nach der Saisonbilanz (`data/src/summerFlow.ts`, vor `planClubs(…, 2, …)`), dazu der Abgleich am 1. August.

## 10 Ablauf

Gegenprüfung → Entscheidungen Matthias → Bau mit Tests → Wirkungsprüfung als Tabelle → Lauf nach Freigabe → Auswertung → Paket B (Talentpool) → langer Lauf 25 Saisons → Freigabe Schicht 7 → Deploy nur auf „Deploy“.

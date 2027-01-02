# Konzept Paket A2: Talente, Ausländerkurve, Superstars (T-14 Schicht 7)

**Fassung 2, 2.1.2027.** Gegengeprüft (`pruefbericht-a2.md`), alle sieben Entscheidungen von Matthias eingearbeitet. Baufreigabe steht aus.
Baut auf Paket A auf (`konzept-talente-markt.md` 3.0 bis 3.6, Zweig `t14-schicht7`) und ersetzt dort 3.7 bis 3.10. Messdaten: `../S7-L1/auswertung.md`. Fassung 1 steht in der Git-Historie.

Kennzeichen: **E** = Matthias hat entschieden · **V** = Vorschlag von Claude, gilt mit der Baufreigabe.

---

## 1 Ausgangslage und Überblick

Paket A bremst die Drift, hält die Ligen auf Abstand und lässt die Preise stabil (S7-L1, 8 × 15). Offen sind Talente, Aufsteiger und das Geld der Reichen.

| Teil | Schalter | Löst | Kern |
|---|---|---|---|
| A · Talente | `OPTION` | Seitwärtswechsel, Festhängen | nur wer oben mithalten kann, will hoch; Verlängerung mit Aufstiegsoption |
| B · Ausländerkurve | `CURVE` | Aufsteiger ohne passende Ausländer | je Liga Spitze, Stammspieler, Breite; ab Mai |
| C · Superstars | `STARS` | Geld der Reichen bleibt liegen | 3 Altstars je Sommer |

Alle drei Schalter kommen in `TALENTS_ON` (`config/talents.ts`). Aus = Stand Paket A.

---

## 2 Teil A: Talente

### 2.1 Wer will nach oben? (E)

| Alter | Bedingung |
|---|---|
| bis 24 | **Potenzial** mindestens Schnitt der nächsthöheren Liga (`niveauOf(Liga − 1).avg`) |
| ab 25 | **heutige Stärke** mindestens dieser Schnitt |

- **Zug nach oben** (ein Jahr, kein Seitwärtswechsel vor Juni, 20 % Nachlass): bis 24, ab 0,6 unter der Entwicklungsgrenze, mindestens 0,5 Luft, dazu die Bedingung oben.
- **Wechselwunsch über der Entwicklungsgrenze** (`capWish`, Wegfall von Treue und Rabatt) und **Saisongespräch „will höher“**: dieselbe Bedingung, für jedes Alter. Ändert die Entscheidung vom 29.11.2026.
- Gilt für Liga 3 zu 2 und 2 zu 1. Die Entwicklungsbremse bleibt bei 10 %.

*Warum zwei Maßstäbe:* Über der Grenze in Liga 3 haben 76 % der 25- bis 30-Jährigen genug Potenzial, aber nur 25 % genug Stärke. Sie erreichen ihr Potenzial meist nicht mehr.

### 2.2 Aufstiegsoption (E)

1. Ein Talent mit Zug nach oben verlängert beim **eigenen** Verein jederzeit, für genau ein Jahr, mit Option.
2. Bis **31. Juli** darf es zu einem Verein wechseln, der in der neuen Saison **höher spielt als sein eigener Verein in der neuen Saison**.
3. Der eigene Verein bietet nicht mit. Das Talent nimmt ein ausreichendes Angebot an, ohne Vergleich mit seinem Vertrag.
4. Mit Option entfallen beim eigenen Verein der Abzug `capWish` und der Verlust von Treue und Rabatt: Der Wunsch ist durch die Option erfüllt.
5. Andere Vereine derselben Liga: unverändert Notfall ab 1. Juni.

### 2.3 Bauliste

| Stelle | Änderung |
|---|---|
| `training/development.ts` | eine Funktion „kann oben mithalten“; `outgrows`, `aboveLeagueCap`-Nutzer, `climbView` (beide Vereine in der neuen Saison), `climbRefusal` (eigener Verein ausgenommen) |
| `schema/basics.ts` | freiwillige Klausel, kein Bruch des Datenformats |
| `market/offers.ts` | `availability`, Abschluss ersetzt den Folgevertrag |
| `club/marketAi.ts` 57 | `decide` überspringt heute jeden mit Folgevertrag |
| `market/segments.ts` 60 | Forderung läuft mit Option weiter wie ohne Folgevertrag |
| `lead/slotPlan.ts` 112 | Kaderplan höherer Ligen sieht das Talent weiter als verfügbar |
| `market/pricing.ts` | `lowersAsking` ebenso |
| `market/valuation.ts` 315, 418, 432 | Rabatt, `capWish`, Treue |
| `season/exitTalks.ts` 209 | Bedingung aus 2.1 |
| Oberfläche | Hinweis im Verhandlungsfenster, Klausel im Spielerprofil, Meldung beim Weggang |

---

## 3 Teil B: Ausländerkurve (E)

| Kategorie | Liga 1 | Liga 2 | Liga 3 |
|---|---|---|---|
| Spitze | 13 bis 14,5 (25 %) | 11 bis 12 (20 %) | 9,5 bis 10 (15 %) |
| Stammspieler | 12 bis 13 (40 %) | 10 bis 11 (45 %) | 8,5 bis 9,5 (45 %) |
| Breite | 11 bis 12 (35 %) | 9 bis 10 (35 %) | 7,5 bis 8,5 (40 %) |

Gespeichert als Abstand zum Ligaschnitt, damit die Kurve mitwächst. Alter wie bisher (23 bis 30 / 22 bis 31, Liga 3 wie Liga 2, V).

**Menge**
1. Offene Plätze je Verein: 9 / 4 / 3 minus Ausländer mit Vertrag für die neue Saison, verteilt nach den Anteilen.
2. Abgezogen wird jeder passende Ausländer **unter 35** ohne Vertrag für die neue Saison. Ab 35 hört er am 1. August ohne Vertrag sicher auf.
3. Jeder freie Ausländer zählt genau einmal: bei der höchsten Liga, in der seine Kategorie noch Bedarf hat, sonst bei der nächsten (V).
4. Liegen die Abschlüsse **von Ausländern** unter dem Marktpreis, kommen weniger.

**Zeitpunkt:** im Mai, direkt vor dem Kaderplan nach der Saisonbilanz (`data/src/summerFlow.ts`, vor `planClubs(…, 2, …)`). Zweiter Abgleich am 1. August mit derselben Rechnung, nach den Rückkehrern; es kommen nur noch fehlende nach.

**Lückenfüller:** nur Deutsche, 2,0 unter dem Ligaschnitt wie in Paket A.

**Bau:** eine Funktion für beide Zeitpunkte in `packages/data`; ersetzt `STRONG_IMPORTS` und den Ausländeranteil in `gapFillers`. Werte in `data/src/leagueSystem.ts`.

---

## 4 Teil C: Superstars (E)

- 3 je Sommer und oberster Liga, ab 33 Jahren, Stärke **15 bis 15,5**, Ankunft im Mai mit der Kurve.
- Einstieg **10 %** über dem normalen Preis (Matthias 2.1.2027, 11:37; vorher 25 %), 5 Punkte weniger je Monat ohne Angebot. **Liegt ein Angebot vor, bleibt die Forderung stehen.**
- Ohne Verein zum Saisonstart: weg. Das zählt **nicht als Abschluss** und bewegt keinen Preis.
- Kein eigener Tausch. Der vorhandene Austausch im Kaderplan gibt Platz und Lizenz frei.
- Am Spieler gekennzeichnet, keine Liste an der Welt. Sie zählen nicht in der Kurve.

**Bau:** `market/pricing.ts` 107 (Forderung über 1 mit Angebot behalten), Abgang ohne Eintrag in `recentDeals`.

---

## 5 Reserven (nicht bauen)

| Reserve | Wann |
|---|---|
| Höhere Ligen suchen Talente auch für normale Plätze (Option 5) | Q11 über 35 % |
| Einnahmen nach dem Aufstieg 50 / 75 statt 35 / 70 % (`PROMOTION.PHASE`) | Q4 verfehlt, obwohl Q3 erfüllt ist |
| Eigener Star-Tausch | Stars bleiben liegen, obwohl ein Reicher das Geld hätte |

---

## 6 Ziele und Stopp-Grenzen (E)

Talente: bis 24, mit genug Potenzial für die höhere Liga, ab 0,6 unter der Grenze. Ausgangswerte aus S7-L1, Stand Paket A, 8 Welten; Potenzial nur bekannt, wer am Ende noch in der Welt war.

| # | Kennzahl | Paket A | Ziel | Stopp |
|---|---|---|---|---|
| Q1 | Liga 3: wechselt seitwärts | 35 % | höchstens 15 % | über 25 % |
| Q2 | Liga 3: steigt auf | 56 % | ab 55 % | unter 50 % |
| Q11 | nicht gleich aufgestiegen und auch nach vier Jahren nicht höher | 35 % | höchstens 25 % | über 35 % |
| Q3 | Ausländer je Aufsteiger, Liga 1 | 5,0 | 7 bis 9 | unter 6 |
| Q4 | Rückstand des Aufsteigers auf die fünf Vereine davor | 1,16 | höchstens 1,0 | über 1,16 |
| Q4b | Saisons mit abgehängtem Letzten, Liga 1 | 66 % | höchstens 50 % | über 66 % |
| Q5 | Spielerbudget genutzt, Liga 1 | 89,7 % | ab 92 % | unter 90 % |
| Q6 | Spielerbudget übrig, vier Reichste | 12,8 % | 9 bis 11 % | über 12,8 % |
| Q7 | Superstars mit mindestens zwei Bietern | 38 % (Ausländer ab 14,5, neu verpflichtet) | ab 50 % | unter 30 % |
| Q7b | Superstars, die einen Verein finden | – | ab 67 % | unter 33 % |
| Q8 | neue Ausländer, die einen Verein finden | nahe 100 %, aber nur 22 Neue je Sommer; künftig deutlich mehr | ab 70 % | unter 50 % |
| Q9 | deutsche Feldspieler je Team und Spiel, bis 23 und 24 bis 28 (Liga 1 / 2 / 3) | 3,6 / 5,9 / 6,3 und 3,1 / 4,3 / 4,3 | höchstens 10 % weniger | über 20 % weniger |
| Q10 | verschiedene Meister in 10 Saisons, Liga 1 | 5,2 | 3 bis 6 | unter 3 |
| P3, P3b | Abstand Liga 1 zu 2 und Liga 2 zu 3, Änderung | −0,10 / −0,08 | −0,15 bis +0,2 | unter −0,3 |
| P4 bis P12 | wie Konzept Paket A | | unverändert | unverändert |

**Ohne Ziel, im Bericht:** Q1, Q2, Q11 für Liga 2 zu 1 (26 / 70 / 14 %) und getrennt nach Alter (bis 21, 22 bis 24); „nicht mehr im Spiel“ getrennt; Ausländer je Verein und Liga; Superstars je Verein; Stärke des Aufsteigers im Jahr davor; Spieler ab 25 mit Wechselwunsch; `niveau.top` je Liga und Saison.

**Gegen falsches Grün:** Q1 immer mit Q11 lesen, Q5 und Q6 mit der Verteilung der Stars, Q8 mit Q3.

**Lauf:** zwei Stände auf denselben 8 Welten × 15 Saisons, alles und `ohne-kurve`. Freigabe nötig.

---

## 7 Die 19 Befunde der Gegenprüfung

| Nr | Befund | Umgang | Wo / Grund |
|---|---|---|---|
| 1 | Option scheitert über der Grenze | übernommen | 2.2 Punkt 4 |
| 2 | Option verteuert, Talent unsichtbar | übernommen | 2.3 |
| 3 | Zählung im Mai unterschätzt den Bedarf | anders gelöst | Grenze 35 statt 33: Auch ab 33 bleiben 58 % in Liga 1 (bis 32: 66 %); ab 33 wegzulassen erzeugt zu viele |
| 4 | Aufsteiger gegen Abstand der Ligen | anders gelöst | Abstand bleibt Ziel. Er erklärt 0,16 von 0,29 Punkten Mehr-Rückstand, 0,13 kommen aus dem schwächeren Sommer; dort setzt die Kurve an |
| 5 | „Platz schon besetzt“ widerlegt | übernommen | Begründung gestrichen; Zählung nicht selbst nachgerechnet |
| 6 | Festhängende ohne Potenzial | übernommen | 2.1, ab 25 zusätzlich mit heutiger Stärke |
| 7 | Bremse berührt E | erledigt | Bremse bleibt bei 10 % |
| 8 | Eigener Verein steigt auf | übernommen | 2.2 Punkt 2 |
| 9 | Eigener Verein kann nicht mitbieten | so gewollt | 2.2 Punkt 3, mit Hinweis im Fenster |
| 10 | Reiche ohne Platz für Stars | **übernommen** (2.1., beim Bau) | Mein Gegenargument war halb falsch: Der Kaderplan gibt die Lizenz zwar frei, `checkLimits` lehnte das Gebot bei elf Ausländern aber trotzdem ab. Behoben. Richtig bleibt: Mitte Mai haben nur 22 % der vier Reichsten schon elf |
| 11 | Aufschlag verschwindet beim ersten Angebot | übernommen | 4 |
| 12 | Unverkaufte Stars heben Preise | übernommen | 4 |
| 13 | Ausgangswert Q7 | übernommen | 38 % nachgerechnet |
| 14 | Überlappende Stufen | übernommen | 3, Menge Punkt 3 |
| 15 | Liga 3 bekommt die meisten | übernommen | P3b mit Stopp-Grenze |
| 16 | Preisbremse greift kaum | übernommen | nur Ausländer vergleichen; ob sie wirkt, zeigt der Lauf |
| 17 | Rückkehrer kommen später | übernommen | Abgleich im August nach den Rückkehrern |
| 18 | Mildere Bremse trägt sich selbst | entfällt | Bremse unverändert; `niveau.top` trotzdem im Bericht |
| 19 | 3 Stars je Welt | übernommen | je oberster Liga |

---

## 8 Tests beim Bau

- Talent ohne genug Potenzial verhandelt wie jeder andere, auch über der Grenze. 28-Jähriger mit hohem Potenzial, aber zu wenig Stärke: ebenso.
- Talent **über** der Grenze verlängert mit Option beim eigenen Verein.
- Forderung an höhere Ligen im Juli: mit Option nicht höher als ohne. Kaderplan des Zweitligisten enthält das Talent.
- Eigener Verein steigt auf: ein anderer Zweitligist ist dann keine höhere Liga. Bieter steigt ab: Option gilt nicht.
- Nach dem 31. Juli und für Vereine derselben Liga ist das Talent gesperrt.
- Superstar mit offenem Angebot behält am Monatswechsel den Aufschlag; ohne Verein verschwindet er, `recentDeals` bleibt unverändert.
- Superstar bei elf belegten Lizenzen: mit geplantem Austausch möglich, ohne nicht.
- Jeder freie Ausländer zählt genau einmal; ab 35 gar nicht; der zweite Abgleich ohne Bedarf erzeugt niemanden.
- Lückenfüller sind Deutsche. Alle Schalter aus: Fingerabdruck gleich.

## 9 Risiken

1. **Drift:** Die Kurve liegt im Mittel rund 0,7 über dem Ligaschnitt. P3, P3b, P4, P5.
2. **Deutsche von 24 bis 28** verlieren Plätze, am meisten in Liga 3 (rund 28 neue Ausländer je Sommer, gebraucht 25). Q9.
3. **Aufsteiger bleiben arm** (2,6 gegen 4,7 Mio. € bei der übrigen unteren Hälfte). Q4, Reserve vorhanden.
4. **Liga 3 wird oben beständiger**, weil Ältere ohne Chance nicht mehr wegwollen. P3b.
5. **Superstars sind für die meisten Vereine zu teuer** (beim Bau gefunden, `wirkungspruefung-paket-a2.md`): Ein Verein zahlt einem einzelnen Spieler höchstens 15 bis 20 % seines Spielerbudgets.

## 10 Nicht geprüft

- Welt mit Manager, Zeit nach Saison 15, Extremstrategien (auch: Option oder Superstars ausnutzen).
- Regression von Paket A und A2 gegen die Basen der Schichten 4 bis 6: am endgültigen Stand.
- Getrennte Wirkung von Teil A und C: Der zweite Stand nimmt nur die Kurve heraus.

## 11 Ablauf

Baufreigabe → Bau je Teil mit Tests → Messungen → Wirkungsprüfung als Tabelle, `check:full`, Ausgangswerte → Lauf nach Freigabe → Auswertung → Paket B (Talentpool) → langer Lauf 25 Saisons → Freigabe Schicht 7 → Deploy nur auf „Deploy“.

# Konzept: Talente und Markt (T-14 Schicht 7, Paket A)

Stand 1.1.2027. **Von Matthias freigegeben (1.1.2027, 18:46)**, Bau auf Zweig `t14-schicht7`; Vergleichslauf und Deploy brauchen eine eigene Freigabe.

**Gebaut und gemessen sind 3.0 bis 3.6** (`../S7-L1/auswertung.md`). Die Abschnitte 3.7 bis 3.10 sind in `konzept-paket-a2.md` zusammengefasst; dort gilt der aktuelle Stand.

Kennzeichen: **E** = Matthias hat entschieden · **V** = Vorschlag von Claude, offen.

---

## 1 Worum es geht

**Problem.** Über die Jahre wird die Welt stärker, aber nicht alles wächst mit. Einige Stellen im Spiel hängen an festen Zahlen, und neue Spieler kommen auf einem Niveau dazu, das nicht zu ihrer Aufgabe passt. Folgen heute (Lauf `o151-l3`, 8 Welten × 12 Saisons):

| Beobachtung | Wert |
|---|---|
| Stärke der Welt in 12 Saisons | +0,38 |
| Liga 1 / 2 / 3 | −0,03 / +0,31 / +0,21: Die Ligen rücken zusammen |
| Spieler ab Stärke 13 | 22 % mehr |
| Talente an der Grenze der Liga 3, Vertrag läuft aus | nur 37 % steigen auf, 41 % gehen zum nächsten Drittligisten (eine Welt) |
| Preis für Stärke 9 und 10 | rund −1 % je Jahr |

**Leitidee (E).** Die Welt darf besser werden. Dann müssen aber auch die Anforderungen steigen, und die Schwächsten fallen unten heraus. Der Wettbewerb am Markt muss erhalten bleiben.

**Was schon funktioniert und bleibt:** Saisonziele messen sich am Niveau der Liga. Wer kein Angebot bekommt, senkt seine Forderung und hört schließlich auf oder geht ins Ausland. Laufende Verträge werden erfüllt (E).

---

## 2 Was wir ändern

Sechs Änderungen. Jede bekommt einen eigenen Schalter, damit wir sie einzeln prüfen können.

| # | Änderung | Heute | Neu |
|---|---|---|---|
| 1 | Entwicklungsgrenze | fest: Liga 3 9,5 · Liga 2 13,5 | oberstes Viertel der eigenen Liga: am Anfang 9,0 · 10,7 |
| 2 | Talente wollen nach oben | Wunsch zählt erst über der Grenze, ein Argument unter vielen | ab 0,6 unter der Grenze: nur 1 Jahr Vertrag, kein Seitwärtswechsel, 20 % Nachlass für den Aufstieg |
| 3 | Höhere Ligen suchen Talente | erst Stammplätze, dann Breite | U23-Plätze schon ab November |
| 4 | Starke neue Ausländer | fest 13,6, für jede freie Lizenz | wachsen mit der Liga, nur für echten Bedarf |
| 5 | Erzeugte Lückenfüller | ungefähr Ligaschnitt | rund 2 Punkte unter dem Ligaschnitt, also unteres Zehntel |
| 6 | Übernahme in Liga 3 | feste Zahl: Potenzial ab 11 | nach Wert für den Verein, wie in Liga 1 und 2 |

---

## 3 Die Änderungen im Einzelnen

### 3.0 Grundlage: das Niveau jeder Liga

Mehrere Regeln brauchen „Wie stark ist diese Liga gerade?“. Das rechnen wir **einmal je Saison am 1. August** und legen es an der Liga ab.

**Bau**
- Neues Feld `League.niveau` mit `season`, `avg` (Schnitt) und `top` (Beginn des obersten Viertels). Es ist freiwillig: Fehlt es, wird es gerechnet. Alte Spielstände laufen weiter, `SCHEMA_VERSION` bleibt.
- Gerechnet über alle Spieler mit Vertrag in der Liga, ohne Jugend. Beide Staffeln der Liga 3 zusammen.
- Gesetzt beim Erzeugen der Welt und am Ende des Saisonwechsels (`data/src/transition.ts`), gelesen nur über einen Helfer in `base/leagues.ts`.

**Warum nur einmal im Jahr:** Die Grenze soll nicht mitten in der Saison springen. Du kannst sie dann auch in der Oberfläche lesen.

### 3.1 Entwicklungsgrenze = oberstes Viertel der Liga (E)

**Regel.** Wer zu den besten 25 % seiner Liga gehört, lernt dort kaum noch dazu (wie heute noch 10 % des Wachstums). Liga 1 hat keine Grenze.

**Bau**
- `training/development.ts`, `devCapOfClub`: liest `niveau.top` statt `LEVEL_CAP`. Wachstum, Wechselwunsch, Eigengewächs-Rabatt und Saisongespräch hängen schon an dieser Funktion und ziehen mit.
- `LEVEL_CAP` bleibt nur für die Regionalliga (8,5).
- Zwei Stellen lesen die Zahl heute direkt und müssen umgestellt werden: die Förderlizenz (`youth/coop.ts`) und ihre Seite (`views/youth/Coop.tsx`).

**Erwarteter Effekt**
- Liga 3: kaum anders als heute.
- Liga 2: deutlich strenger. Gute junge Zweitligaspieler müssen in die Liga 1, um besser zu werden.
- Förderlizenz: Erstligisten dürfen nur noch Spieler unter 10,4 in die Liga 2 geben (Grenze minus 0,3). Das sind weniger als heute.

### 3.2 Talente wollen nach oben (E)

**Für wen.** Spieler in Liga 2 oder 3, die alle drei Bedingungen erfüllen (V):
- höchstens 24 Jahre,
- mindestens 0,5 Punkte Luft bis zum Potenzial,
- höchstens 0,6 unter der Grenze ihrer Liga oder darüber.

**Regeln**
1. **Nur ein Jahr.** In ihrer Liga unterschreiben sie keinen längeren Vertrag. Der Fördervertrag nach der Jugend (drei Jahre) bleibt.
2. **Kein Seitwärtswechsel.** Bis zum 31. Mai nehmen sie aus der eigenen Liga kein Angebot an, auch nicht vom eigenen Verein. Ab dem 1. Juni ist das der Notfall: ein Jahr, am liebsten beim eigenen Verein. (V)
3. **Nachlass.** Von einem Verein aus einer höheren Liga verlangen sie 20 % weniger. (V)

**Beispiel** (Preise der Startwelt). Ein 30-Jähriger mit Stärke 9,5 kostet rund 45.000 €. Ein 21-Jähriger gleicher Stärke aus Liga 3 kommt für rund 30.000 €.

**Bau**
- Neuer Helfer `outgrows(world, p)` in `training/development.ts`: Erfüllt der Spieler die drei Bedingungen? Eine Stelle für alle Regeln.
- `market/offers.ts`, `submitOffer`: Ein zu langer oder zu früher Vertrag wird mit Begründung abgelehnt („will höher spielen, höchstens ein Jahr“, „wartet bis Juni auf ein Angebot von oben“). Das kostet keine Geduld.
- `lead/squad.ts`, `contractYears`: Die KI bietet ihm nur ein Jahr.
- `club/terms.ts`, `offerable`: Vereine derselben oder einer tieferen Liga fragen ihn vor Juni gar nicht erst. Sonst verbrauchen sie ihre wöchentlichen Gebote.
- `market/valuation.ts`: Der Nachlass wirkt auf die Forderung gegenüber dem höheren Verein.
- **Wichtig:** Der Nachlass darf den allgemeinen Marktpreis nicht drücken. Der Abschluss wird deshalb ohne Nachlass in die Preisbildung eingetragen (`market/stats.ts`, wie heute schon bei anderen Rabatten).
- Zahlen in `config/market.ts` als Gruppe `CLIMB`.

**Erwarteter Effekt**
- Die meisten solchen Talente steigen binnen ein bis zwei Jahren auf statt festzuhängen.
- Liga 2 wird jünger, ältere Mittelklassespieler verlieren dort ihren Platz (gewollt).
- **Engpass:** Zu Beginn stehen in Liga 3 rund 30 Spieler je Welt nahe an oder über der Grenze. Liga 2 hat nur 42 U23-Plätze insgesamt, und nicht alle werden jedes Jahr frei. Nicht jeder findet also sofort einen Platz.

### 3.3 Höhere Ligen suchen gezielt (E)

**Regel.** Fehlt einem Verein in Liga 1 oder 2 ein Spieler für die U23-Pflichtplätze, darf er dafür ab November bieten, auch wenn seine Stammplätze noch offen sind.

**Bau.** `club/planMarket.ts`: Heute sind in dieser Phase nur eigene Spieler erlaubt (Regel L86). Neu zählen auch fremde Spieler, die einen offenen U23-Platz füllen und für die `outgrows` gilt. Geldgrenze und Höchstgebot bleiben.

**Erwarteter Effekt.** Zweitligisten bieten gleichzeitig mit Liga 3 statt Wochen später. Die U23-Regel gilt bis 22 Jahre; 23- und 24-Jährige profitieren nur vom Nachlass.

### 3.4 Starke neue Ausländer (E)

**Regel.** Sie bleiben Spitzenleute und wachsen mit ihrer Liga. Es kommen nur so viele, wie gebraucht werden.

**Bau** (`data/src/transition.ts`, `leagueSystem.ts`)
- **Stärke:** Ligaschnitt + 1,8 in Liga 1 und + 1,6 in Liga 2, Streuung wie heute. Am Anfang ergibt das 13,6 und 11,2, also genau die heutigen Werte.
- **Bedarf je Verein:** Ausländer, die spielen dürfen (Liga 1: 9, Liga 2: 4), minus Ausländer, die er schon hat. Passende Vereinslose zählen wie heute zuerst.
- Der Faktor 0,8, der feste Zuschlag und die Obergrenze entfallen.

**Warum Abstand zum Schnitt und nicht „oberstes Viertel“?** Das oberste Viertel der Liga 1 besteht zum großen Teil aus Ausländern. Sie würden sich dann an sich selbst messen und könnten davonlaufen. Am Schnitt sind nur rund 40 % der Spieler Ausländer, das dämpft.

**Erwarteter Effekt**
- Weniger neue Stars je Jahr: heute 14, erwartet grob 5 bis 10.
- Der Zuwachs der Spieler ab 13 (22 %) geht deutlich zurück.
- **Risiko:** Liga 1 wird dadurch eher schwächer. Der Ausgleich muss über die Talente aus 3.1 bis 3.3 kommen.

### 3.5 Lückenfüller aus dem unteren Zehntel (E)

**Regel.** Spieler, die das Spiel nur erzeugt, damit Kader voll werden, sind Ergänzungsspieler und keine Konkurrenz für gute.

**Bau** (`data/src/transition.ts`, `gapFillers`)
- Stärke: Ligaschnitt − 2,0, Streuung 0,8 wie heute. Am Anfang 9,8 / 7,6 / 6,0; das unterste Zehntel liegt bei 9,7 / 7,6 / 6,1.
- Der Aufschlag von einem Punkt für Ausländer entfällt.
- Anzahl wie heute: offene Plätze minus vorhandene Vereinslose, weniger bei fallenden Preisen.

**Warum Abstand zum Schnitt?** Das unterste Zehntel würde sich mit jedem Jahrgang selbst nach unten ziehen. Der Schnitt bewegt sich viel langsamer.

**Erwarteter Effekt**
- **Der stärkste Hebel im Paket.** Heute kommen rund 150 solcher Spieler im Jahr, etwa auf Ligaschnitt. Künftig sind sie rund zwei Punkte schwächer.
- Weniger Überangebot bei 9 und 10, die Preise dort stabilisieren sich.
- **Risiko:** Die Stärke-Drift kann ins Negative kippen, besonders in Liga 3.

### 3.6 Liga 3 übernimmt nach Wert (E)

**Regel.** Ein Drittligist übernimmt ein eigenes Talent, wenn es ihm mehr bringt, als es kostet.

**Bau.** `youth/youth.ts`, `aiYouthDecisions`: dieselbe Wertrechnung wie in Liga 1 und 2, nur ohne U23-Pflichtplätze. Die feste Zahl 110 und die Höchstzahl ein bis zwei entfallen; es gilt die allgemeine Grenze von vier.

**Erwarteter Effekt** (am ersten Jahrgang von acht Startwelten ausprobiert, Änderung wieder entfernt)

| je Welt und Sommer | heute | neu |
|---|---|---|
| Übernahmen in Liga 3 | 15 | **47** |
| davon Potenzial unter 11 | 9 | 40 |
| mittleres Potenzial | 10,9 | 9,9 |

- Das ist mehr, als ich erwartet hatte: im Schnitt 1,7 statt 0,5 Talente je Verein.
- Gut: mehr Eigengewächse, und es werden weniger Lückenfüller gebraucht.
- **Risiko:** Insgesamt kommen dann rund 88 Talente je Jahr statt 56; die Startwelt hat 75 je Jahrgang. Wird das zu viel, ist die Stellschraube der Wert, ab dem sich ein Vertrag lohnt.

---

### 3.7 Altstars aus Übersee (Idee Matthias 1.1.2027, aufgenommen; Bau nach der Auswertung von S7-L1)

**Warum:** Die vier Reichsten der Liga 1 lassen mit Paket A 12,8 % ihres Spielerbudgets liegen (typisch 1,1 Mio. €). Kader voll, laufende Verträge sind tabu, Spieler ab Stärke 15 gibt es kaum (1,5 Abschlüsse mit Ausländern je Sommer).

**Entschieden (E):**
- Spitzenspieler im Karriereherbst, **33 Jahre und älter**.
- **Hoher Einstieg statt fester Untergrenze** (Matthias, 23:42): Die Forderung beginnt so hoch, dass sie auch nach drei Monaten noch ein großer Betrag ist. Sie sinkt wie bei allen Spielern ohne Angebot.
- **Ankunft, wenn die Vereine ihren Kader planen** (Matthias, 23:42).
- Zahlt niemand, **verschwinden sie zum Saisonstart**.
- Zweck: Wettbieten der reichsten Vereine, 2 bis 3 Punkte mehr genutztes Budget, kaum Wirkung auf die Stärkeverteilung.

**Vorschlag (V):**
- 3 je Sommer, Stärke 15 bis **16** (16,5 wäre mit über 2 Mio. € für jeden Verein zu teuer). Die Zahl ist fest und hängt nicht am übrigen Geld der Reichen (keine Hilfsgröße).
- Einstieg 25 % über dem Auslandspreis ihrer Stärke, danach die übliche Senkung um 5 Punkte je Monat: Stärke 15,5 (Auslandspreis rund 1,3 Mio. €) im Mai rund 1,6, im August rund 1,4 Mio. €.
- Ankunft im **Mai mit dem Kaderplan nach der Saisonbilanz** (nicht im November): Liga und Geld stehen fest, und nur dann plant die KI den Austausch von Spielern unter Vertrag.

**Am Code geprüft:** Ab 31 bietet die KI im Regelfall ein Jahr (S7-L1: 33+ im Schnitt 1,1 Jahre), es sammeln sich also keine Stars an. Alter senkt den Preis von Ausländern nicht. Wer ab 31 den Markt verlässt, kommt nicht zurück.

**Beim Bau zu lösen:** Die Forderung kennt heute keinen Wert über dem Marktpreis, der Einstieg darüber ist neu; Vereinslose gehen heute erst im September oder Oktober und nur am Bodenpreis, Altstars müssen zum Saisonstart gehen; neue Spieler entstehen heute nur beim Saisonwechsel; die Reichen haben 10,2 von 11 Lizenzen belegt, die KI muss für einen Altstar einen schwächeren Ausländer weglassen oder tauschen.

**Prüfung:** Budget ungenutzt (vier Reichste), Zahl der Altstars mit mindestens zwei Bietern, Anteil bei den vier Reichsten, verschiedene Meister, Abstand Reich zu Arm in der Kaderstärke.

---

### 3.8 Ausländer für Aufsteiger (Vorgabe Matthias 1.1.2027, 23:48; Lösung noch nicht entschieden)

**Vorgabe (E):** Aufsteiger sollen ihre Ausländerplätze voll bekommen, mit Spielern, die ihnen helfen, unten mitzuspielen.

**Befund (S7-L1, 8 Welten × 15 Saisons, je Stand 112 Aufsteiger in Liga 1):**

| | online | Paket A |
|---|---|---|
| Saisons mit abgehängtem Letzten, Liga 1 | 36 % | 66 % (77 von 79 Fällen Aufsteiger) |
| Kaderstärke Aufsteiger | 11,0 | 10,6 |
| Ausländer im Kader (11 erlaubt, 9 dürfen spielen) | 6,1 | 5,0 |
| Spielerbudget / ungenutzt | 2,6 Mio. € / 235 T€ | 2,6 Mio. € / 298 T€ |
| Neuzugänge Deutsche, Stärke | 8,3, Stärke 10,3 | 10,4, Stärke 10,2 |
| Neuzugänge Ausländer, Stärke | 4,5, Stärke 11,9 | 4,3, Stärke 11,8 |
| Abschlüsse mit Ausländern Stärke 11 bis 13, Liga 1 und 2, je Saison | 67 | 60 |
| Gehalt Ausländer Stärke 11,5 (Deutsche) | 139 T€ (159) | 171 T€ (192) |

**Ursachen:** Neue Ausländer werden um 13,6 (Liga 1) und 11,2 (Liga 2) erzeugt, dazwischen klafft eine Lücke. Paket A zählt nur noch Plätze bis 9 statt 11. Das knappere Angebot macht Spieler um 11,5 rund 20 % teurer, das Budget der Aufsteiger ist gleich. Neue Ausländer kommen erst beim Saisonwechsel, da hat der Aufsteiger sein Geld meist schon für Deutsche ausgegeben.

**Lösung:** die Kurve in 3.9 (ersetzt den Einzelvorschlag für Aufsteiger). Ob die Lückenfüller aus 3.5 die Hauptursache sind (ausländische Lückenfüller Liga 1: 12,4 → 9,8), zeigt der Stand `ohne-lueckenfueller` in S7-L1.

---

### 3.9 Eine Ausländerkurve je Liga (Matthias 1.1.2027, 23:49 und 23:55: Konzept passt, Angebot weiter begrenzen)

**Heute drei Wege:** starke Ausländer (nur Liga 1 und 2), 45 % der Lückenfüller (gewürfelt), Rückkehrer. In S7-L1 mit Paket A rund 23 starke Ausländer und 141 Lückenfüller je Sommer, davon rund 60 Ausländer.

**Neu (E):** Ausländer entstehen nur noch über eine Kurve je Liga oder kommen zurück; Lückenfüller sind Deutsche. Stärken als Abstand zum Ligaschnitt, heutige Werte:

| Kategorie | Liga 1 | Liga 2 | Liga 3 |
|---|---|---|---|
| Superstars (3.7) | 15–16, 3 je Sommer | – | – |
| Spitze | 13–14,5 (25 %) | 11–12 (20 %) | 9,5–10 (15 %) |
| Stammspieler | 12–13 (40 %) | 10–11 (45 %) | 8,5–9,5 (45 %) |
| Breite | 11–12 (35 %) | 9–10 (35 %) | 7,5–8,5 (40 %) |

**Menge heute (am Code):** je Verein 9 (Liga 1) bzw. 4 (Liga 2) minus Ausländer mit Vertrag für die neue Saison, Summe der Liga, abzüglich vereinsloser Ausländer ab rund 12,9 (Liga 1) bzw. 10,6 (Liga 2). Schwächere Vereinslose zählen nicht mit; Preise spielen keine Rolle.

**Menge neu (E, Matthias 1.1.2027, 23:58):**
1. Plätze nur bis zu denen, die spielen dürfen: 9 / 4 / 3 je Verein (nicht 11 / 6 / 4).
2. Abgezogen wird **jeder** passende Ausländer ohne Vertrag für die neue Saison, je Kategorie, auch wessen Vertrag ausläuft.
3. Liegen die Abschlüsse unter dem Marktpreis, kommen weniger (dieselbe Regel wie heute bei den Lückenfüllern).

**Prüfung zusätzlich:** Zahl und Anteil der neuen Ausländer, die einen Verein finden; Einsätze deutscher Spieler bis 25; Ausländer je Verein und Liga.

---

### 3.10 Nachbesserung bei den Talenten (V, Entscheidung offen; Befund `../S7-L1/auswertung.md`)

1. **Zug nach oben erst ab 0,3 statt 0,6 unter der Grenze.** Spieler um 8,5 sind für Liga 2 zu schwach und verhandeln wieder normal.
2. **Aufstiegsoption beim eigenen Verein:** Ein Talent darf dort jederzeit für ein Jahr verlängern; der Vertrag erlaubt bis 30. Juni den Wechsel zu einem Verein einer höheren Liga. Der Verein hat Planungssicherheit, das Talent seine Chance, der Vertrag wird erfüllt.
3. **P1 und P2 neu messen:** bis 24 Jahre, ab der Stärke, bei der der Zug nach oben beginnt.

---

## 4 Wie die Änderungen zusammenwirken

| Treibt die Stärke nach oben | Zieht nach unten |
|---|---|
| mehr Übernahmen in Liga 3 (3.6) | schwächere Lückenfüller (3.5) |
| Talente wachsen oben weiter (3.1–3.3) | strengere Grenze in Liga 2 (3.1) |
| Ausbau der Akademien (wie heute) | weniger neue Stars (3.4) |

Deshalb bauen und messen wir sie **zusammen**. Einzeln eingestellt würde jede Änderung die nächste verschieben.

---

## 5 Erwartung und Prüfung

So lesen wir den Vergleichslauf: neuer gegen heutiger Stand, **dieselben** 8 Welten × 12 Saisons. Die Erwartungen sind Schätzungen, damit wir hinterher ehrlich prüfen können, ob das Konzept stimmt.

| # | Kennzahl | heute | erwartet | Stopp: zurück zum Konzept, wenn |
|---|---|---|---|---|
| P1 | Talente Liga 3, Vertrag läuft aus: steigen auf | 37 % | **ab 60 %** (E) | unter 50 % |
| P2 | … gehen zu einem anderen Drittligisten | 41 % | **höchstens 15 %** (E) | über 25 % |
| P3 | Abstand Liga 1 zu Liga 2, Änderung im Lauf | −0,34 | zwischen −0,15 und +0,2 | kleiner als −0,3 |
| P4 | Stärke der Welt, letzte minus erste Saison | +0,38 | −0,1 bis +0,4 | unter −0,3 oder über +0,6 |
| P5 | Spieler ab 13, letzte Saison ÷ Saison 3 | 1,22 | 0,9 bis 1,15 | außerhalb 0,85 bis 1,2 |
| P6 | Preis eines für seine Liga typischen Spielers zum Spielerbudget | 0,96 / 0,95 / 1,02 (Saison 12 ÷ 3) | bleibt etwa gleich (±10 %) | über ±20 % |
| P7 | Abschlüsse mit mindestens zwei Bietern | rund 28 % (S6-L2) | bleibt oder steigt | sinkt um mehr als 5 Punkte |
| P8 | Spielerbudget genutzt, Liga 1 / 2 / 3 | 92 / 95 / 94 % | ab 92 % | unter 90 % |
| P9 | Eigengewächse, Liga 3 | 1,06 | 1 bis 2 | unter 0,8 |
| P10 | U23-Plätze leer oder mit Platzhalter, Liga 1 / 2 | 0,1 / 0,3 % | höchstens 2 % | über 2 % |
| P11 | unterstes Zehntel je Liga, Änderung im Lauf | nicht gemessen | ±0,3 | unter −0,5 |
| P12 | Neuzugänge je Verein | nicht neu ausgewertet | etwas mehr, höchstens +15 % | über +25 % |

Dazu läuft die normale Regression aller früheren Schichten mit. P3, P6, P7 im Verlauf und P11 brauchen noch eine Messung; die baue ich vor dem Lauf.

**Neu beim Preis:** Das alte Ziel „Stärke 9 und 10 dürfen nicht fallen“ entfällt (V). Wird eine Liga besser, ist ein 9er dort weniger wert, sein Preis **soll** dann fallen. Entscheidend ist der Preis des typischen Spielers (P6).

**Tests beim Bauen** (ohne lange Simulation)
- Grenze: bestes Viertel stagniert, der Rest wächst; Liga 1 ohne Grenze.
- Talent mit 8,4 bei Grenze 9,0: lehnt zwei Jahre ab, lehnt im März einen Drittligisten ab, nimmt ihn im Juni für ein Jahr, verlangt vom Zweitligisten 20 % weniger.
- Gegenprobe: Ein 30-Jähriger gleicher Stärke verhält sich wie heute.
- Der Nachlass verändert den Marktpreis nicht.
- Ein Verein mit 9 Ausländern erzeugt keinen Bedarf, einer mit 7 genau zwei.
- Alle Schalter aus: Spiel unverändert (Fingerabdruck gleich).

### Ausgangswerte aus dem vorhandenen Lauf (1.1.2027)

Ausgewertet aus `o151-l3` (8 Welten × 12 Saisons, Stand vor Paket A, kein neuer Lauf):

| Was | Liga 1 | Liga 2 | Liga 3 |
|---|---|---|---|
| Preis eines typischen Spielers zum Spielerbudget, Saison 12 ÷ 3 | 0,96 | 0,95 | 1,02 |
| Abschlüsse mit mindestens zwei Bietern am Ende, letzte drei Saisons minus Saison 2–4 | +1,9 Punkte | −3,0 Punkte | −2,4 Punkte |
| Stärke-Drift der letzten fünf Saisons | +0,11 | +0,10 | +0,17 |
| Vereine über 20 % vom Umsatz, je Saison | 4,8 | 2,6 | 3,9 |
| Vereine über 35 %, je Saison (höchstens gleichzeitig) | 0,8 (2) | 0,0 (1) | 0,3 (2) |

- Abstand Liga 1 zu 2: 2,32 → 1,98; Liga 2 zu 3: +0,10. Über 50 % bleibt ein Verein höchstens zwei Saisons am Stück.
- **Folgerung:** Preise und Nachfrage sind schon heute im Kern stabil; der Preisverfall bei fester Stärke ist die normale Folge der Drift. Paket A muss sich deshalb an Talenten (P1, P2), Stars (P5) und am Abstand der Ligen (P3) beweisen. Die Lückenfüller (3.5) sind der riskanteste Hebel und vielleicht unnötig: im Vergleichslauf eine dritte Variante `ohne-lueckenfueller` mitrechnen.
- P11 (unterstes Zehntel) steht nicht im alten Lauf, der Vergleichslauf misst es in beiden Ständen.

---

## 6 Was du als Manager merkst

- Junge Spieler nahe der Grenze verlängern bei dir in Liga 2 und 3 nur noch für ein Jahr, und erst ab Juni.
- Von oben kannst du Talente aus tieferen Ligen günstiger holen.
- Deine guten Zweitligaspieler entwickeln sich früher kaum noch weiter.
- Das Verhandlungsfenster nennt den Grund. Die Grenze der Liga wird im Spielerprofil sichtbar (V).

---

## 7 Nicht in diesem Paket

- **Talentpool** (Paket B, Grundidee E): ein fester Jahrgang für die ganze Welt. Akademien finden mehr Talente und bilden sie besser aus. Start klein wie heute, Ausbau lohnt sich. Dazu die Top-Talente der KI (O-156).
- Extremstrategien, Geld der Reichen, langer Lauf über 25 Saisons.

## 8 Ablauf

1. Prüfung dieses Konzepts durch Matthias.
2. Vorhandenen Lauf `o151-l3` auswerten: Ausgangswerte für P3, P6, P7, P11. Kein neuer Lauf.
3. Bauen in der Reihenfolge 3.0 → 3.1 → 3.2 → 3.3 → 3.4 → 3.5 → 3.6, nach jedem Schritt Tests.
4. Probelauf, dann Vergleichslauf, rund 1¾ Stunden auf dem Laptop (nach Freigabe).
5. Auswertung gegen Abschnitt 5. Passt es, Paket B.

## 9 Was unsicher ist

- **Die Zahlen in Abschnitt 5 sind Schätzungen**, keine Rechnung. Am unsichersten ist P4, weil mehrere starke Hebel gegeneinander arbeiten.
- Der Vergleichslauf zeigt die Summe. Reißt etwas, schalten wir einzelne Änderungen ab und messen noch einmal; das kostet je Variante rund 50 Minuten.
- Ob Zweitligisten heute zu spät oder gar nicht bieten, ist am Code gelesen, nicht gezählt.
- 37 % und 41 % stammen aus einer einzigen Welt.
- Die Wirkung auf eine Welt **mit** Manager zeigt der Lauf nicht.

## 10 Entscheidungen (mit der Freigabe wie vorgeschlagen übernommen)

1. Talente: ab 0,6 unter der Grenze, bis 24 Jahre, mindestens 0,5 Luft?
2. Notfall ab 1. Juni, auch für den eigenen Verein?
3. Nachlass 20 %?
4. Ausländer und Lückenfüller am **Schnitt** der Liga ausrichten (+1,8 / +1,6 und −2,0) statt am Viertel und Zehntel?
5. Altes Preisziel durch den Preis des typischen Spielers ersetzen?

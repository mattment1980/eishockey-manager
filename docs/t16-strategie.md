# T-16 – Spielstrategie für Schicht 10: von der Oberliga an die Spitze (Entwurf Claude, 30.12.2026)

Auftrag Matthias (30.12.2026): auf Basis von Code und Doku eine Strategie, mit der Claude einen Oberliga-Verein in 20 Jahren in die
erste Liga führt und dort erfolgreich macht. Gespielt wird in T-14 Schicht 10 über die Befehlsliste (`core/flow/commandList.ts`).
Stand der Regeln: `main` vom 30.12.2026 (nach Schicht 5, Schicht 6 läuft). **Alle Zahlen hier sind Annahmen aus Code und Läufen –
in der Probesaison prüfen, bevor die Strategie gilt.**

## 1 Was das Spiel verlangt (die harten Regeln)

| Regel | Fundstelle | Folge für die Strategie |
|---|---|---|
| Nur der **Meister** steigt auf, aus der Oberliga einer von 26 Vereinen (zwei Staffeln, Playoffs über Kreuz) | `docs/ligensystem.md` | zwei Titel nötig (Oberliga, 2. Liga); Playoffs sind Lotterie (Liga 3: stärkeres Team verliert ≈ 42 % der Serien) → über mehrere Jahre klarer Favorit sein, nicht einmal knapp |
| **Abstieg aus der Oberliga = Game Over** | `ligensystem.md` | Jahr 1 und 2: nie ans Limit gehen |
| **Aufstiegslizenz:** Kontostand am Saisonende ≥ 0 und Gehälter höchstens 5 % über dem Gehaltsrahmen | `config/season.ts` `LICENCE` | Aufstieg nicht mit Geld erzwingen; sportlich ist Stärke pro Euro der Kern |
| **+1 Stärkepunkt ≈ 64 % Siegchance, +3 ≈ 86 %** | S5-L8 Bericht | jeder halbe Punkt zählt; Ziel in der Aufstiegssaison ≈ +2 bis +3 über dem Ligazweiten |
| **Abstand der Ligen:** 2. Liga ≈ 1,7 Punkte über Oberliga, 1. Liga ≈ 2,4 über 2. Liga | `LEVEL_QUALITY` | Aufsteiger sind sofort Außenseiter; vor dem Aufstieg Reserve und Kader für die neue Liga aufbauen |
| **Entwicklungsgrenze:** Oberliga 9,5, 2. Liga 13,5, 1. Liga ohne | `DEV.LEVEL_CAP` | Talente stagnieren in der Oberliga über 9,5 und wollen weg → Jugend erst ab der 2. Liga voll ausbauen |
| **Marktwert-Gehalt** nach Stärke (bis 8 Oberliga-Niveau, 10 = 2. Liga, ab 12,5 = 1. Liga) und **Liga-Prestige** (starke Spieler meiden tiefe Ligen) | `ligensystem.md` | Spieler 8–9,5 sind in der Oberliga der beste Preis; über 9,5 kaum zu bekommen |
| **Gehalt bei Aufstieg/Abstieg** (+0…30 %) und **Ligavertrag** (gilt nur in einer Stufe) | `ligensystem.md`, `schema/basics.ts` | Aufstiegsklauseln niedrig halten, sonst frisst der Aufstieg den Rahmen; Ligaverträge für Spieler, die man nach dem Aufstieg nicht mehr braucht |
| **Sponsoren-Ligaklausel** `adjust` / `leagueOnly` / `none` | `schema/sponsors.ts` | als Aufsteiger immer `adjust` verhandeln: der Betrag wächst mit der Liga |
| **Vorstand** gewichtet Sport 7, Finanzen 4, Kader 2, Jugend 1, Fans 1; Sport gemessen am **Saisonziel nach Kaderstärke** | `config/board.ts` | über der eigenen Stärke abschneiden zählt; Finanzen fast so wichtig wie Sport |
| **Kooperation:** höchstens 4 deutsche U23 als Förderspieler vom Partner aus 1–2 Ligen höher, Partner und Einsatzverein teilen das Gehalt | `youth/coop.ts`, `config/young.ts` | in der Oberliga der billigste Weg zu Stärke und U23-Plätzen |

## 2 Grundsätze

1. **Stärke pro Euro**, nicht Stärke um jeden Preis. Die Lizenz verbietet Schulden-Aufstiege.
2. **Erst überleben, dann sparen, dann aufsteigen.** Reserve vor jedem Aufstieg: das erste Jahr in der neuen Liga ist das gefährlichste.
3. **Zweimal Favorit sein**, nicht einmal Glück haben. Playoff-Lotterie mit Breite und Torhüter abfedern.
4. **Infrastruktur in der Reihenfolge der Rendite:** was sofort Geld bringt (Plätze, Business, Sponsoren) vor dem, was in 8 Jahren Spieler bringt (Akademie).
5. **Vertrauen ist Lebensversicherung:** Saisonziel realistisch verhandeln, Finanzen nie schlechter als Plan.

## 3 Fahrplan in fünf Phasen

### Phase 0 – Vereinswahl (Spielstart)

Kriterien in dieser Reihenfolge: (1) **große Stadt / Fanbasis** (Nachfrage, Sponsoren), (2) **Mäzen-Verein mit großem Vermögen** – Bitten
im Monat, Ausgleich eines Minus zu Saisonbeginn; alternativ Ausbildungsverein (toleranter Vorstand), (3) Halle mit Ausbaumöglichkeit,
(4) ein Verein der 1. oder 2. Liga in der Region als Kooperationspartner. Vergleich: denselben Verein danach unter KI-Führung laufen lassen.

### Phase 1 – Oberliga stabilisieren (Jahre 1–2)

- **Saisonziel** niedrig verhandeln (Pre-Playoffs), Finanzplan konservativ; Rahmen zu 95 % nutzen, nicht 100.
- **Kader:** Sportdirektor einstellen, Suchaufträge auf 26–31-Jährige mit Stärke 8–9,5 und kurzen Verträgen; alle 4 Ausländerplätze
  mit Geheimtipps aus dem Ausland (15 % Schnäppchen) und starken Importen besetzen; Aufstiegsklausel 0–10 %.
- **Kooperation** mit einem Partner aus Liga 1 oder 2: vier Förderspieler mit Eiszeit-Zusage – billige Stärke und U23-Plätze.
- **Geld:** Sponsoren mit `adjust`-Klausel, Dauerkarten früh verkaufen, Preise nach Auslastung (volle Halle → Preis hoch),
  Catering selbst betreiben, wenn die Halle voll ist. Keine Bauten auf Kredit.
- **Training und Zustand:** Belastung so steuern, dass Topspieler zu den Playoffs frisch sind; Kabine ruhig halten
  (keine Dauerbank für Stammkräfte, Unruhestifter früh abgeben).

### Phase 2 – Aufstieg in die 2. Liga (Jahre 3–5)

- Erst angreifen, wenn der Kader in der Vorbereitung **≈ +2 Punkte über dem Ligazweiten** steht und die Reserve ≥ 10 % vom Umsatz ist.
- Spieler mit Ligavertrag Oberliga für die Breite, Kern mit Verträgen bis in die 2. Liga.
- Saisonziel dann „Titel“ annehmen – erst wenn die Stärke es trägt (Vorstand misst am Ziel nach Kaderstärke).

### Phase 3 – 2. Liga als Sprungbrett (Jahre 5–11)

- **Etat ≈ ×2,2** der Oberliga, Gehaltsniveau ×2. Die Aufstiegsklauseln aus Phase 1 schlagen jetzt zu – deshalb niedrig.
- **Bauen:** zuerst Plätze und Business (A-150 Tribünen, Logen), dann Geschäftsstelle (Sponsoren), dann **Akademie** (Grenze 13,5 –
  jetzt lohnt Jugend). Eigenmittel vor Kredit; Kreditraten senken den Gehaltsrahmen.
- **Jugend:** jedes Jahr 1–2 Talente mit Eiszeit und Mentor; gute Noten treiben die Entwicklung (Sommer-Bericht).
- **Kooperation weiter** nach oben (Partner aus Liga 1); eigene Talente selbst spielen lassen statt verleihen.
- **Zweiter Aufstieg erst mit Vorlauf:** ein bis zwei Jahre als Spitzenteam der 2. Liga, Reserve ≥ 15 % vom Umsatz, Kern unter 28.
  Grund: Aufsteiger in Liga 1 haben ≈ 53 % des Ligaumsatzes, nur ≈ 48 % halten die Klasse (O-126).

### Phase 4 – 1. Liga halten (Jahre 11–14)

- Saisonziel „Klassenerhalt“, Finanzen vor Sport. Spieler mit Ligavertrag 2. Liga sind jetzt vereinslos – vorher ersetzen.
- Stärke gezielt im Tor und in der ersten Reihe (Playoff-Lotterie zählt hier weniger, Hauptrunde mehr).
- Akademie liefert erste Spieler; Gehaltsniveau ×2 gegenüber der 2. Liga – eigene Spieler sind der billigste Weg.

### Phase 5 – an die Spitze (Jahre 14–20)

- Top 6 stabil, dann Halbfinale, dann Titel. Fanbasis und Sponsoren wachsen mit Erfolg; Gelände (P-23) und Prestige erst mit Überschuss.
- Ziel nach 20 Jahren: **mindestens ein Titel in Liga 1 oder dreimal Halbfinale**, Konto im Plus, Akademie-Spieler im Stamm.

## 4 Rollen und Gegenproben für Schicht 10

| Rolle | Spielt | Was geprüft wird |
|---|---|---|
| **Normaler Manager** | die Strategie oben, ohne Tricks | Sind Entscheidungen spürbar? Schafft man den Weg in 20 Jahren? Wie viel besser als die KI im selben Verein? |
| **Experte / Lückensucher** | gezielt Grenzfälle | Mäzen-Bitten bis an die Schwelle (O-107), Geheimtipp-Flut, alte billige Spieler, Förderspieler stapeln, Preise extrem, Klauseln ausreizen, Belastung extrem, Kooperation als Dauer-Leihe |
| **Gegenprobe Geld** | alles in den Kader, Rahmen 105 %, keine Bauten | Lohnt sich Infrastruktur? Wird Geld-Aufstieg von der Lizenz gestoppt? |
| **Gegenprobe Jugend** | Akademie früh, kaum Zukäufe | Trägt eigene Jugend über 20 Jahre? |

Messen je Saison (Tagebuch): Platz und Playoff-Runde, Kaderstärke gegen Liga, Etat, Konto, Rahmen-Nutzung, Vertrauen, Ruhe, Fanbasis,
Auslastung, Bauten, Akademie-Spieler im Kader, wichtigste Entscheidungen und warum. Vergleich mit dem KI-Lauf desselben Vereins.
Alarm, wenn eine Rolle den Weg **deutlich unter 10 Jahren** schafft (Spiel zu leicht) oder die normale Rolle nach 20 Jahren nicht in
Liga 1 ist (zu schwer oder Entscheidungen wirkungslos).

## 5 Vor dem Start klären (Probesaison)

- Rechenzeit einer Saison mit Manager-Verein über die Befehlsliste; 20 Jahre × 4 Rollen passt in welches Budget?
- Welche Entscheidungen die Befehlsliste abdeckt und wo Claude „wie ein Mensch“ entscheiden muss (Gespräche, Ereignisse, Presse).
- Ob die Annahmen in Abschnitt 1 stimmen (Lizenz, Ligavertrag, Klauseln, Kooperation, Grenzen).
- Mit Matthias: Spielt Claude jede Woche selbst oder delegiert er Alltag an den Co-Trainer/Geschäftsführer?

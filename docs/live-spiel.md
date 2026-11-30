# Live-Spiel spannender machen – Konzept

Stand: 29.11.2026 · nur Konzept, Umsetzung nach Aufräumrunde 2 und Bildern (Punkt 4 der Planung)

## Entscheidungen von Matthias (29.11.2026)

- Fokus auf **Darstellung** (Teil A), dazu **Vorbericht** und **Three Stars**.
- **Kein Eingreifen während des Spiels** (keine Haltepunkte, Auszeit, Kabinenansprache): Das Spiel muss vorab komplett berechnet werden können, sonst funktioniert der spätere Online-Modus nicht. Taktik bleibt „vorher als Regeln festlegen, dann laufen lassen“.
- **Eisfläche mit Spielern**, wenn sich die Spieler halbwegs sinnvoll und passend zum Text bewegen; sonst nur Scheibe und Zonen.
- **Mehr in den Ticker investieren:** soll nach echtem Kommentar klingen – nur, wenn es wirklich gut wird.
- Konferenz (andere Spiele) und Spielbericht als Zeitungsartikel vorerst nicht Teil des Pakets (Zeitungsbericht ggf. mit Prio 3 „Bilder“).

## Was die Engine schon liefert

Ereignisse mit Spielsekunde, Drittel, Spielstärke (5v5, 5v4 …), beteiligten Spielern, Ergebnis, Schussort (Slot, Bullykreis, blaue Linie, Abpraller) und xG: Bully, Spielaufbau, Einbruch ins Drittel, Schuss, Tor, Check, Scheibenverlust, Strafe, Strafende, Reihenwechsel (mit Reihe/Paar), Penaltyschießen. Das reicht für Eisfläche, Druckkurve und Kommentar, ohne etwas zu erfinden.

## 1. Eisfläche mit Spielern (Show auf Basis der Ereignisse)

**Grundidee:** Die Engine kennt keine Laufwege, aber sie weiß in jedem Moment, *was* passiert, *wo* (Zone, Schussort), *wer* die Scheibe hat und *wer* auf dem Eis steht. Daraus entsteht die Bewegung über **Formations-Vorlagen** je Spielsituation, zwischen denen weich übergeblendet wird.

- Vorlagen (je Team gespiegelt): Bully (Mittelkreis / Bullypunkte in den Dritteln), Spielaufbau aus dem eigenen Drittel, Einbruch über die blaue Linie, Angriffszone (Umbrella/Überladung, passend zur gewählten Taktik), Verteidigung in der eigenen Zone (Box bzw. Box+1 in Unterzahl), Torhüter raus (6 Angreifer).
- **Scheibenführer** = der Spieler aus dem Ereignis (Schütze, Passgeber, Checkender …) – er steht an der Scheibe, deshalb passt das Bild immer zum Ticker-Text. Mitspieler und Gegner nehmen ihre Vorlagen-Position relativ zur Scheibe ein (mit leichtem Zufallsversatz und Nachziehen, damit es nicht steif wirkt).
- Schuss: Scheibe fliegt vom Schussort zum Tor; Parade (Torhüter-Punkt zuckt), Tor (Netz blinkt), Block (Verteidiger an der Linie), daneben.
- Strafe: bestrafter Spieler fährt zur Strafbank, Unterzahl-Formation. Reihenwechsel: Spieler fahren zur Bank, neue kommen.
- Darstellung: Punkte in Vereinsfarbe mit Rückennummer, Scheibenführer hervorgehoben, Name beim Überfahren; Schüsse bleiben als kleine Punkte liegen, Tore als Sterne (bisherige Schusskarte geht darin auf).
- **Prüfpunkt bei der Umsetzung:** zuerst ein Prototyp mit einem echten Spiel. Wirkt die Bewegung unpassend oder hektisch, fällt die Eisfläche auf Scheibe + Zonen zurück (Spieler nur als Aufstellung daneben).

## 2. Weitere Darstellung (Teil A)

- **Auf dem Eis:** unter der Eisfläche die 5 (bzw. 4/6) Spieler je Team mit Porträt und Fitnessbalken; beim Wechsel blendet die neue Reihe ein.
- **Druckkurve:** Verlauf über das Spiel aus Schussversuchen und xG (gleitender Schnitt), Tore als Markierungen; zeigt Druckphasen und Wendepunkte.
- **Takt mit Dramaturgie:** ruhige Phasen laufen schneller, vor Großchancen kurz langsamer; Tor als eigener Moment (Torschützenkarte mit Porträt, Vorlagen, Saisontore, Zuschauerreaktion), Überzahl mit Countdown, „Torhüter raus“ deutlich markiert. Richtwert Dauer: Normal 3–5 Minuten, Schnell etwa 1 Minute (mit Matthias abstimmen).
- **Atmosphäre:** Zuschauerzahl und Stimmung aus dem Stadion-System, steigt und fällt mit dem Spiel; Derby-Kennzeichnung.

## 3. Ticker als Kommentar

Ziel: klingt wie ein Live-Kommentator, nicht wie ein Protokoll – und wiederholt sich nicht.

**Aufbau eines Satzes aus Bausteinen:** *Einleitung* (optional) + *Aktion* + *Ergebnis* + *Einordnung* (optional). Jeder Baustein hat viele Varianten und Bedingungen.

**Kontext, den der Kommentar kennt:** Spielstand und Zeit (Führung, Rückstand, letzte Minuten), Spielstärke, Serie (drittes Tor in Folge, lange Durststrecke), Spieler (erstes Saisontor, Torjäger, Ex-Verein, Eigengewächs, Kapitän, Rookie), Torhüter (Paradenserie, wackelt), Derby, Zuschauer, Druckphase, Ergebnis gegen Erwartung (Favorit liegt hinten).

**Qualitätsregeln:**
- Wiederholungssperre: zuletzt benutzte Varianten sind eine Weile gesperrt; je Spiel höchstens einmal dieselbe Pointe.
- Nicht jedes Ereignis bekommt Text: Routine (Bully im Mittelfeld, Wechsel) nur verdichtet („Viel Mittelfeld in den letzten Minuten …“), Höhepunkte ausführlich.
- Tonlage steigt mit der Bedeutung (Ausgleich in der Schlussminute ≠ 4:0 im zweiten Drittel).
- Echte Fakten statt Floskeln: Zahlen aus der Saison (Tore, Serien, Paraden) nur, wenn sie stimmen.
- Katalog als Daten in `core` (wie Events/Exit-Gespräche), leicht erweiterbar; Umfang Start etwa 300–500 Bausteine.

**Beispiele (Zielniveau):**
- „Kellner zieht von der blauen Linie ab – Hakala ist durch, aber Wagner hat die Fanghand oben. Was für eine Parade!“
- „Und da ist es passiert! Laine nutzt den Abpraller – 2:2, und die Halle steht Kopf. Das dritte Tor in den letzten drei Spielen für den Finnen.“
- „Die Gäste wanken. Fünfter Schuss in dieser Unterzahl, Rotfels kommt kaum noch aus dem eigenen Drittel.“
- „Dietrich mit dem Bullygewinn, Pelletier legt quer – drüber! Die Chance zum 3:1 ist vertan.“
- „Noch 1:12 auf der Uhr, Ostervald nimmt den Torhüter raus. Sechs gegen fünf – jetzt wird's eng.“
- „Becker räumt Moser an der Bande ab, das hat gesessen. Das Publikum fordert mehr.“
- „Ein Rookie trifft! Ostermann, 20 Jahre, erstes Profitor – und was für eins.“

## 4. Vorbericht

> Umgesetzt 30.11.2026 (`core/matchPreview.ts`, `web/components/MatchInfo.tsx`); Zuschauerprognose steht weiter in der Woche (Kachel „Nächstes Spiel“).

Karte vor dem Anpfiff (auch im Live-Bildschirm vor dem 1. Drittel):
- Aufstellungen beider Teams (Reihen, Torhüter), Ausfälle
- Tabelle und Form (letzte 5), direkter Vergleich der Saison
- Schlüsselduell (z. B. bester Scorer gegen gegnerischen Torhüter; Topreihe gegen Topreihe)
- Kaderstärke-Vergleich, Einschätzung „Favorit / offen / Außenseiter“
- Zuschauerprognose, Derby, besondere Geschichte (Ex-Spieler, Serie, Jubiläum)
- Kommentator-Einstieg als erster Ticker-Satz („Spitzenspiel in Ostervald – der Erste empfängt den Dritten …“)

## 5. Three Stars

> Umgesetzt 30.11.2026 als Anzeige (`core/threeStars.ts`, Gewichte `STARS`); Moral +1 und Saison-Wertung noch offen (`docs/backlog.md`).

Nach Spielende (und beim Sofort-Ergebnis): die drei besten Spieler des Spiels nach Punkten, Toren, Plus/Minus, Paraden/Fangquote und Spielentscheidung (Siegtor, Shutout), Gewichtung so, dass auch Torhüter und Verteidiger Chancen haben. Darstellung als drei Karten mit Porträt, Stern 1–3 und Kurzbegründung („2 Tore, darunter das Siegtor“). Moral +1 für den 1. Stern; Zählung je Saison (Sterne-Wertung im Spielerprofil, fließt in die Saisonehrungen ein).

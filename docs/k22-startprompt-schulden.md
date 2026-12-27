# Startprompt – K-22 nach dem Lauf S5-L3: Schulden, Sanierungsfall, Reste

Stand 27.12.2026, 07:00. Übergabe des Bau-Chats KI-Überarbeitung an einen neuen Chat. Der neue Chat ist damit der Bau-Chat K-22 (Zeile „Spiellogik“ im Arbeitsstand).

## Lage

- Zweig **`k22-ki`** `a9719838`, gepusht, **nicht online**. `SCHEMA_VERSION` 45. Regeln L1–L80 in `docs/ki-ueberarbeitung-leitfaden.md` **auf dem Zweig** (auf `main` älter).
- Sammelbau 1 (A-98 bis A-102) und 2 (A-103 bis A-113, B-49) gebaut. Volle Testsuite 27.12.: 995 grün, 1 rot (Test verglich das Falsche); danach nur `tests/k22-jugend.test.ts` angepasst und grün. Seitdem kein Codeumbau.
- Lauf **S5-L3** (4 Welten × 12 Saisons) ausgewertet: `docs/t14-daten/S5-L3/auswertung.md`, jede Zeile gegen S5-L2 in `vergleich-s5-l2.txt`.
- Alle früheren Entscheidungen mit Begründung: `docs/t14-daten/S5-L2/auswertung.md`, Schwerpunkt 7.

## Auftrag 1: Warum kommen Vereine nicht aus den Schulden? (O-120)

- **Befund:** Vereinssaisons unter −8 % vom Umsatz 42 → 71 auf denselben vier Welten, gleich viele Vereine (28). Es trifft nicht mehr Vereine, sie bleiben länger drin: Strecken von 4 und 5 Saisons, vorher höchstens 3. Sanierungsfälle: 0.
- **Muster** (T€, Konto am Saisonende): `c-kie` Welt 2029: nach dem Abstieg aus Liga 1 −155, −402, −454, −551, −488, −525, −422, −260, −405, −488; dabei ganzjährig Sparstufe 1, Jahresergebnis meist nahe null. `c-rok` und `c-tue` Welt 2026, `c-cri` Welt 2028 ähnlich. Der Geldplan (`planEnd`) sagt dort selbst ein Minus voraus und nimmt es hin.
- **Offen, nur Vermutungen:** Zweijahresverträge (A-112) nehmen Spielraum; die Sparstufe hält die Schulden, baut sie aber nicht ab; oder Zufall einzelner Vereine. Zuerst am Code und an den vorhandenen Daten klären: Was plant ein verschuldeter Verein zurückzuzahlen (`lead/`, `club/leadEscalation.ts`, `club/restructuring.ts`, `finance/`)?
- **Danach Matthias neu vorlegen:** Er entschied am 27.12. „Sanierungsfall bleibt, wie er ist“. Grundlage war die Aussage „keine Strecke länger als drei Saisons“ aus S5-L2; sie stimmt für den neuen Stand nicht mehr. Der Sanierungsfall greift nie, weil im Sommer die meisten Verträge auslaufen und der Verein auf dem Papier gerettet ist.

## Auftrag 2: danach einzeln mit Matthias

1. **Sponsorenboni** geplant ÷ gebucht 0,88 / 0,85 / 0,83 (Ziel 0,9–1,1): A-105 half weniger als erwartet, Ursache offen (O-124).
2. **Messung** „Notplan unter Klassenerhalt“ und „belegte Plätze der Absteiger“ (A-114, Vorschlag, nicht entschieden): Der Messwert rechnet offene Plätze mit der seit A-100 sehr schwachen Planstärke; Jugendspieler vom 1. August belegen keinen Planplatz. Kaderstärke und Spielerzahl sind praktisch unverändert.
3. **Tore und Topscorer Liga 1** (O-121, O-83): 6,41 Tore (Ziel bis 6,4), 16 Spieler mit 50+ Punkten (3–10). Entschieden war: über 6,4 → einen der zwei schnellen Stile auf normales Tempo, vorher Labortest. 6,41 liegt praktisch auf der Grenze: Matthias fragen. Topscorer: Stärkestreuung in Liga 1 als eigenes Paket vorlegen.
4. **Playoff-Überraschungen Liga 1** 36 % (20–30), **Schlusslicht** 57 % (ab 70), **Ausbildungsvereine** zwei Plätze besser als ihr Budget: ansehen, wenige Fälle.
5. **Von Matthias noch unbeantwortet:** Ziel der Gehaltsschere Liga 3 streichen? Ältere rote Werte (Auslastung, Frische Liga 2/3, Personalkosten Liga 3, Euphorie-Phasen) in ein späteres Paket? Soll die Meldung über verfallene Vorverträge ein Fenster öffnen (heute ja, `market.decision`)?
6. **Vor der Freigabe:** Meldung und Knopf „Ohne Abfindung ersetzen“ im Browser ansehen; Managerverein durchspielen.
7. **Später:** Aufsteiger bauen Halle kaum aus, Sponsoren der Aufsteiger, O-113, O-123, A-96/A-97, `simlab eichen`, Fingerabdruck-Basis (`check:full --save`).

## Daten und Werkzeug

- Laptop `C:\Users\regis\Documents\phm` (in der VM `$HOME/mnt/phm`, Ordner je Chat neu freigeben): `s5-l3.tgz` (45 MB, ganzer Lauf); S5-L2 in `hm-k22-3025d530/sim-ergebnisse/s5-l2/laeufe/`. Code des Laufs: `hm-k22-a9719838`.
- Entpacken nach `/tmp/l3` und `/tmp/l2` (jeweils mit `laeufe/`), dann:
  - `docs/t14-daten/S5-L3/werkzeug/vergleich.ts.txt` als `scripts/zz-vgl.ts` kopieren, `npx tsx scripts/zz-vgl.ts` (alle Zielzeilen beider Läufe nach `/tmp/v`; der letzte Schritt `schicht3` dauert sehr lange und kann abgebrochen werden, sobald „ziele da“ erscheint). Datei danach wieder löschen.
  - `werkzeug/verlauf-schulden.py`: Vereine mit mindestens drei Saisons tief im Minus; `werkzeug/tabellen-vergleich.py`: Markt- und Geldtabellen nebeneinander.
- Endwelten mit allen Verträgen: `detail/Basis-welt-<Jahr>-endwelt.json.gz`.
- Läufe starten: Projekt `laptop-rechnen.md`. Eine Startdatei, die auf `_start/<name>-stand.txt` wartet, hat sich nachts bewährt (`_start/k22-l3.bat`).

## Regeln von Matthias (wörtlich gültig)

- „Keine Simulation und kein Deploy ohne mein Ja, kein Code nach main. Keine neuen Spielregeln.“ Das Ja vom 27.12. galt nur für S5-L3.
- „Findet ein neuer Test einen weiteren echten Fehler, erst mir vorlegen (Situation, Complication, Solution, Recommendation), dann bauen.“
- Vorschläge **vorher am Code prüfen**; Undurchgerechnetes „Vermutung“ nennen.
- Ein Punkt nach dem anderen, kurz, mit einfachem Beispiel, Trade-offs, „Nicht geprüft“, nächster Schritt.
- Erst alle Punkte entscheiden, dann gemeinsam bauen, dann ein gemeinsamer Lauf auf dem Laptop.
- „Testzeit klein halten: beim Bauen immer nur die betroffene Testdatei, die volle Testsuite genau einmal am Ende.“ „Sollwerte von Hand vorgeben, nicht mit der geprüften Funktion ausrechnen.“

**Nachtrag 27.12.:** Bewertung je Element und neuer Hinweis zu den Schulden (weniger Vereine rutschen hinein, weniger kommen heraus; Spieltagseinnahmen unter Plan): Ende von `docs/t14-daten/S5-L3/auswertung.md`. Zuerst lesen.

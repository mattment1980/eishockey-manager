# Startauftrag: T-14 Schicht 7 „Mehrjahres-Welt“

Stand 1.1.2027. Für einen neuen Chat, der sauber startet. Ausgangsstand ist `main` (online: B-66, O-151, A-156, B-70).

## Zuerst lesen

1. `CLAUDE.md`, `docs/arbeitsstand.md`, `docs/uebergabe.md`
2. `docs/t14-daten/o151-l3/auswertung.md` (letzter langer Lauf, 8 × 12) und `docs/t14-daten/o151-l3/preis/sommertest.md`
3. `docs/o151-b66-geld-ausreisser.md` Abschnitt 7 (Herkunft der 9er und 10er) und Abschnitt 8
4. `docs/t14-testkonzept.md`, Abschnitt „Schicht 7“ (Entwurf; die Ziele unten gehen vor)

Danach für das eigene Bild (Schritt 0) die übrige Projektdoku: `docs/architektur.md`, `docs/aufbau.md`, `docs/entscheidungen.md`, `docs/t14-messgroessen.md`, Freigaben und Funde der Schichten 2 bis 6, `docs/wirtschaft.md`, `docs/training.md`, `docs/parameter.md`, Leitfaden `docs/ki-ueberarbeitung-leitfaden.md`, Backlog; im Claude-Projekt die Konzepte K-18 (U23, Förderlizenz) und K-14 (KI-Vereinsführung). Lange Dateien gezielt lesen, Verlauf und alte Laufdaten überspringen.

## Ziele von Matthias

| Ziel | Heute (`o151-l3`) | Soll |
|---|---|---|
| Preis der Stärken 9 und 10 je Jahr | −1,1 / −1,0 % | −0,5 bis +2 %; abwärts ist schlimmer als aufwärts |
| Spieler der Stärke 9 bis 10 je Welt | 443 → 538 (Saison 5 → 12) | wächst nicht weiter |
| Talente an der Grenze der Liga 3 | rund 60 % bleiben in Liga 3; läuft der Vertrag aus, gehen 33 von 81 zum nächsten Drittligisten, 30 nach oben | steigen zuverlässig auf |
| Konto der vier Reichsten, Liga 1 | 24,3 %, ungenutztes Spielerbudget 10,7 % | bis 20 % / bis 6 % |
| Extremstrategien | nicht gemessen | keine gewinnt dauerhaft |

## Entschieden – nicht neu aufrollen

- **Der Preis wird über die Quelle geheilt:** weniger 9er und 10er aus den KI-Akademien. Keine feste Obergrenze und keine andere Hilfsgröße.
- „Früher planen“ (Plan schon ab 1. Mai ans Geld anpassen) bleibt weg. Es hilft nur bei Stärke 9. Reserve: `docs/t14-daten/o151-l3/preis/frueher-planen.patch.txt`, gebaut auf dem Stand vor dem Schalterabbau.
- Entwicklungsgrenze Liga 3 bleibt vorerst 9,5. Erst den Wechsel nach oben in Ordnung bringen; hängen danach noch viele Talente fest, 10,0 prüfen, nicht mehr.
- Abstiegsrücklage und Übergangsjahr (Fall Krefeld) bleiben, wie sie sind.

## Belegt

- **Überangebot drückt den Preis:** 11 Sommer, 20 / 40 % weniger freie 9er und 10er heben die Abschlüsse um 4,4 / 7,3 Punkte (Stärke 9) und 2,1 / 4,1 (Stärke 10, erst bei 40 % sicher).
- **Herkunft:** In den Endwelten stammen 63 bis 66 % der 9er und 10er aus den KI-Akademien (`aiIntake` in `data/src/academyYear.ts`), 16 bis 19 % aus dem Nachschub. Talente kommen mit Potenzial um 10,5 und wenig Streuung; in der Startwelt lag es bei 9,4.
- **Spieler ab 13** sind zu 63 % erzeugte Ausländer (`STRONG_IMPORTS`, O-132), nicht Akademie.

## Offen – hier nicht raten

- Ob die Akademie allein bei **Stärke 10** reicht: Gewachsen ist vor allem 9,0 bis 9,9; die Zahl der 10er ging in Welt 2028 sogar zurück.
- Warum Zweitligisten Talente aus Liga 3 nicht holen.
- Was weniger Akademiespieler mit Liga 3, der U23-Pflicht und den Eigengewächsen (O-150) machen.

Der letzte Chat hat mehrere Ursachen vorschnell genannt und zurücknehmen müssen. Korrelationen über die Jahre taugen hier wenig, weil alles gemeinsam wächst. Besser: gleiche Welt, eine Änderung, Vergleich.

## Ablauf

0. **Erst selbst denken** (Wunsch Matthias 1.1.2027), ohne Code und ohne Lauf. Ein eigenes Bild aus der gesamten Doku machen und Matthias auf höchstens zwei Bildschirmseiten vorlegen:
   - Wie hängen Nachwuchs, Entwicklung, Markt, Geld und Ligastärke zusammen? Wo verstärken sich Wirkungen, wo bremsen sie sich, wo ist der Engpass?
   - Stimmt dieser Auftrag? Was fehlt, was ist falsch gewichtet, was widerspricht der Doku? Die Abschnitte „Belegt“ und „Ablauf“ ausdrücklich infrage stellen.
   - Welche Nebenwirkungen hat der Weg über die KI-Akademien, und gibt es einen besseren?
   - Eigener Vorschlag für Zuschnitt und Reihenfolge, mit Begründung. Beleg und Vermutung trennen.

   Entscheidungen von Matthias gelten weiter. Spricht etwas Belegtes dagegen, das offen sagen und ihn entscheiden lassen. Erst nach seinem Wort weiter mit Schritt 1.
1. **Triage ohne Rechnen:** alle Backlog-Punkte mit „Schicht 7“ (rund 25) einteilen in schließen, mitlesen, bearbeiten. Liste an Matthias.
2. **Abdeckungsliste** nach Projektanweisung D mit Kennzahl und Band je Zeile; DEL- und DEL2-Werte vorher recherchieren (Alter, junge Deutsche, Eigengewächse).
3. **Jugend:** Ursachen am Code belegen, dann Vorschlag nach Schema A2. Reihenfolge: Potenzial und Streuung der KI-Akademien → Wechsel der Talente nach oben → Grenze 9,5 → starke Ausländer.
4. **Kleiner Test** vor dem langen Lauf, wo möglich auf gespeicherten Welten (`preis/sommertest.ts.txt` als Vorlage; die 11 Welten liegen auf dem Laptop: `C:\Users\regis\Documents\phm\sommer-welten-1.tar` und `-2.tar`).
5. **Ein langer Lauf** mit dem neuen Stand und dem heutigen als Vergleich. Der heutige muss mitlaufen: B-70 ändert das Spiel leicht, `o151-l3` ist deshalb kein exakter Vorgänger.
6. **Extremstrategien** erst danach. Vorhanden im Labor: nur Gehälter, eisern sparen, Gehälter × 1,3. Fehlt: Gehälter auf Kredit, Halle weit über Bedarf, Akademie auf Maximum (O-144).
7. Gegenprüfung durch einen zweiten Chat, dann Freigabe.

Vor jedem Lauf: Ziel und kleinster sinnvoller Umfang nennen, Matthias fragen.

## Mitnehmen

- **A-157:** Die Messung „Mehrjahresverträge über dem dauerhaften Geld“ meldet falsch (B-69). Vor dem langen Lauf beheben.
- **O-155:** Etat und Einnahmen reich gegen arm und lange Krisen in Liga 1 mitlesen; fehlte in der letzten Auswertung.
- **Würfeltabelle** (`packages/sim/calibration.json`) passt laut `check:full` nicht mehr zur Engine: vor Läufen mit gewürfelten Ergebnissen `pnpm simlab eichen`.
- **Konten nicht nur im Durchschnitt:** je Verein mit Vierteln und Ausreißern (Wunsch Matthias), Muster `docs/t14-daten/o151-l3/konten.txt`.

## Zusammenarbeit

Antworten kurz und einfach, mit Beispiel; eine klare, begründete Empfehlung statt Optionen zum Selbstaussuchen; Vermutung und Beleg trennen; kein Code ohne Freigabe, kein Deploy ohne „Deploy“.

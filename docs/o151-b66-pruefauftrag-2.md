# Prüfauftrag 2: letzte Änderungen an B-66 / O-151 vor dem Deploy

Für einen Chat, der hier weder gebaut noch ausgewertet hat. Stand 1.1.2027, Zweig `o151-b66`, Spielcode `e24d8bf` (danach nur Doku). Bewusst klein: Der große Umbau (Positionen, Bietregel) ist am 31.12. geprüft (`docs/o151-b66-pruefbericht.md`).

## Auftrag

Leitfrage: **Was fehlt oder geht schief, das der Bauchat übersehen hat?** Matthias entscheidet danach über den Deploy.

- Nichts bauen, keine Simulation, kein Merge, kein Deploy. Code lesen, vorhandene Daten auswerten und einzelne Tests laufen lassen ist erlaubt.
- Aussagen aus Auswertung und Wirkungstabellen nachprüfen, nicht übernehmen. Beleg und Vermutung trennen. Der Bauchat musste am 1.1. mehrere Ursachen zurücknehmen.
- Prüfumfang: `git diff 86d5dcb e24d8bf -- packages apps tests` (Spiellogik rund 70 neue Zeilen in zwölf Dateien).

## Die fünf Änderungen

| | Regel | Ort |
|---|---|---|
| K1 (L86) | Eigene Spieler für die Breite früh verlängern, auch wenn das Gerüst offen ist | `club/planMarket.ts`, Schalter `OWN_DEPTH` |
| K2 (L87) | Finanzkraft gibt beim normalen Mitbieten nur einen Zuschlag | `club/bidLimit.ts`, `POWER_BONUS` |
| L88 | Letzte Runde: eigenes Gebot + Spielraum in Euro, nie über dem Höchstgebot | `club/planMarket.ts` `finalBids`, `club/bidLimit.ts` `roomPay`, `FINAL_ROOM` |
| B-67 | Ersetzter eigener Jugendspieler geht zurück in die U20 | `club/replaceYouth.ts`, `academy/academy.ts`, `apps/web/src/components/PlayerProfile.tsx` |
| B-68 | Als Unruhestifter aufgelöster Spieler kommt in derselben Saison nicht zum selben Verein zurück | `club/troubleRelease.ts` |

## Lesen

1. Leitfaden `docs/ki-ueberarbeitung-leitfaden.md` L85 bis L88, `docs/o151-b66-wirkung-2.md`, `docs/o151-b66-wirkung-3.md`
2. `docs/t14-daten/o151-l3/auswertung.md` und `regression.md` (Lauf 8 × 12)
3. Nur bei Bedarf: `docs/o151-b66-geld-ausreisser.md`

Rohdaten auf dem Laptop: `C:\Users\regis\Documents\phm\o151-l3-ergebnis.tgz`; Ordnerzugriff bei Matthias anfragen.

## Prüfpunkte

1. **Umsetzung gegen Entscheidung** je Änderung. Hilfsgröße? Balancing-Zahl in der Logik?
2. **Übersehene Stellen:** Wer liest oder setzt Gebote, `market.blocked`, `finals` und U20-Zugehörigkeit noch? Gilt die Regel auch für einen menschlichen Manager oder gegen ihn, und soll sie das?
3. **Zusammenspiel in der letzten Runde:** Legt ein Verein bei mehreren Spielern gleichzeitig drauf, bleibt die Summe im Budget und im dauerhaften Geld?
4. **B-69 klären:** Nürnberg, Welt 2029, 8.8.2033, drei Zweijahresverträge (423.000, 376.000, 468.500 €) über dem dauerhaften Geld. Alle drei ohne letzte Runde und zum Marktpreis. Wo lässt der Code das zu (`longLeft` in `planMarket.ts`, Annahme des Angebots, Planwechsel zum 1. und 15. August)? Ist es ein Fehler im Spiel oder nur in der Messung (`data/lab/squads.ts`, Feld `long`)? Ursache am Code belegen; reicht das nicht, sagen, was ein Nachspielen klären würde.
5. **Tests:** Hat jede Regel einen Test, der bei falschem Verhalten wirklich rot wird? Wurden bestehende Tests nur passend gemacht?
6. **Aussagen der Auswertung:** Welche tragen acht Welten nicht? Fehlt eine Verschlechterung aus `regression.md` (11 schlechtere Ampeln gegen den Stand online)?
7. **Abbau der Schalter** nach dem Deploy: vollständige Liste, was wegfällt (`SEATS`, `BID_RULE`, `OWN_DEPTH`, `POWER_BONUS`, `FINAL_ROOM.ON`, `FINAL_RAISE`, `club/bid.ts`, Laborvarianten, Tests für „aus“).

## Bekannt, nicht noch einmal prüfen

- Preisdrift Stärke 9 und 10 (−1,1 / −1,0 % je Jahr): Ursache ist das Überangebot, Lösung über die KI-Akademien in Schicht 7 (`docs/t14-daten/o151-l3/preis/sommertest.md`).
- Konto der vier Reichsten 24,3 %, ungenutztes Budget 10,7 %: Schicht 7.
- Abstiegsrücklage und Übergangsjahr bleiben (Entscheidung Matthias 1.1.2027).

## Ergebnis

`docs/o151-b66-pruefbericht-2.md` auf `o151-b66` (nur Doku, `[skip ci]`), im Chat höchstens eine Bildschirmseite:

1. **Urteil:** Deploy, Deploy mit Auflagen oder erst nachbessern, mit Begründung in zwei Sätzen
2. **Funde:** Fund · Beleg · Folge im Spiel · Schwere (blockiert, vor R1, später) · Vorschlag
3. **B-69:** Ursache oder Stand
4. **Nicht geprüft** mit Grund

Gibt es nichts Blockierendes, das klar sagen und keine Funde erfinden.

## Danach

Der Bauchat behebt Funde, Matthias sagt „Deploy“, der Bauchat veröffentlicht und baut die Schalter ab. Erst dann startet Schicht 7 in einem neuen Chat.

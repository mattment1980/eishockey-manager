# Lauf o151-l3: letzte Runde mit Spielraum (A, L88) und Rückholsperre (B-68)

1.1.2027 · Laptop, 09:45–10:38 · Code `e24d8bf` (Zweig `o151-b66`) · Welten 2026–2033 × 12 Saisons, ein Stand. Vergleich mit `o151-l2` (K1 + K2) auf den Welten 2026–2029, Regression gegen die Basen von Schicht 4 bis 6. Dauerprüfungen ohne Befund.

## Ziele

| Ziel | Kennzahl | Zielwert | `o151-l2` (4 Welten) | **`o151-l3` (8 Welten)** | Urteil |
|---|---|---|---|---|---|
| Gehälter | Zusagen über 4× | höchstens 8 je 4 Welten | 10 | **0** | erreicht |
| | Zusagen über 2× | ohne Ziel | 62 | **16** (gleiche 4 Welten: 10) | wie erwartet |
| | höchste Zusage | ohne Ziel | 16,4× | **2,6×** | |
| | Anteil der bestbezahlten 15 %, Liga 1 / 2 / 3 | 33 / 33 / 30 % | 34,4 / 33,9 / 30,6 | **34,3 / 33,8 / 30,4** | knapp verfehlt, unverändert |
| Schere der Kader | Zuwachs Abstand reich zu arm, Liga 1 / 2 / 3 | höchstens +0,2 | +0,20 / −0,36 / −0,13 | **−0,07 / −0,40 / −0,09** | erreicht |
| Preisdrift je Jahr | Stärke 9 | −0,5 bis +2 % | −0,1 | **−1,1** (−1,6 bis −0,6) | **verfehlt, neu** |
| | Stärke 10 | | −0,9 | **−1,0** (−1,5 bis −0,4) | verfehlt, unverändert |
| | Stärke 11 bis 13 | | +0,7 | **+0,6** (0,1 bis 1,1) | erreicht |
| Geld der Großen | Konto der vier Reichsten, Liga 1 / 2 / 3 | 5 bis 20 % vom Umsatz | 24,9 / 16,6 / 12,5 | **24,3 / 15,3 / 14,8** | Liga 1 verfehlt, steigt nicht sicher (+0,6 Punkte in fünf Saisons; −3,4 bis +4,7) |
| | ungenutztes Spielerbudget der vier Reichsten | höchstens 6 / 5 / 5 % | 9,6 / 5,5 / 6,3 | **10,7 / 5,4 / 6,1** | verfehlt, unverändert |
| Positionen | fremde Position in der Aufstellung | höchstens 6 / 5 / 3 % | 5,1 / 3,9 / 1,7 | **5,0 / 3,8 / 1,6** | erreicht |
| | fremde Plätze im Kaderplan | höchstens 5 % | 7,4 / 4,4 / 3,4 | **6,4 / 4,5 / 3,2** | Liga 1 verfehlt |
| | Vereine mit dünner Position | höchstens 5 % | 7,6 / 6,0 / 4,8 | **7,8 / 4,7 / 3,9** | Liga 1 verfehlt |

Ampeln der überwachten Zeilen: `o151-l2` 232 grün, 21 gelb, 9 rot; `o151-l3` 230 grün, 26 gelb, 6 rot.

**Neu-entscheiden-Schwellen:** nicht ausgelöst. Keine Zusage über 4×; Konto der vier Reichsten unter 25 % und ohne sicheren Anstieg.

## Preisdrift bei Stärke 9 und 10: Ursache (Nachprüfung 1.1.2027, 11 Uhr)

Erwartet war „unverändert“. Auf denselben vier Welten ist der Drift bei Stärke 9 um 0,9 Punkte je Jahr schlechter (−1,7 bis −0,1; in allen vier Welten).

**Nachtrag 14 Uhr:** Der Sommertest (`preis/sommertest.md`) belegt, dass das Überangebot an freien 9ern und 10ern den Preis drückt. Punkt 1 unten heißt deshalb nur: Aus den Mehrjahresläufen allein ist es nicht ablesbar.

**Zwei frühere Erklärungen sind nicht haltbar:**

1. „Der wachsende Bestand an 9ern und 10ern ist die Ursache.“ Der Bestand wächst in allen vier Ständen ähnlich, der Preis nicht:

| Stand | Bestand 9–10, Saison 5 → 12 | Preis Stärke 9 je Jahr | Preis Stärke 10 je Jahr |
|---|---|---|---|
| `vorher` (alte Bietregel) | 431 → 500 | +0,9 | +1,3 |
| `o151-l2` | 434 → 530 | −0,1 | −0,9 |
| `o151-l3` | 443 → 538 | −1,1 | −1,0 |
| `beides` | 432 → 546 | −1,5 | −1,3 |

   Preisänderung gegen Bestand innerhalb der Welten (191 Weltjahre): Stärke 9 r = −0,30, Stärke 10 r = +0,33 (falsches Vorzeichen). In `o151-l3` ist das Preisniveau zwar mit −0,67 / −0,76 verknüpft; ohne den gemeinsamen Zeittrend bleibt nichts (+0,15 / +0,36). Welten mit mehr Zuwachs haben keinen stärkeren Preisverfall (+0,11 / +0,46, acht Welten).
2. „Die überhöhten Gehälter junger Spieler haben den Preis gestützt.“ Junge Spieler haben eine eigene Preisgruppe (bis 22); der Drift misst 24 bis 30. Zusagen über 2× tragen dort in `o151-l2` bei Stärke 9 0,0 Punkte bei.

**Was den Preis bei Stärke 9 bewegt:** Der Basispreis folgt den Abschlüssen (`market/basePrice.ts`). Aus den einzelnen Abschlüssen nachgerechnet trifft das Modell die echte Jahresänderung mit r = 0,83 (`o151-l3`) und 0,82 bis 0,86 über alle Stände. Entscheidend ist die Waage aus Abschlüssen über und unter dem Basispreis:

| Stand | über Preis | unter Preis | Summe | Rest (Abgänge, Nachbarstärken) | echt |
|---|---|---|---|---|---|
| `vorher` | +4,1 | −3,0 | +1,0 | −0,1 | +0,9 |
| `o151-l2` | +3,2 | −3,2 | 0,0 | 0,0 | −0,1 |
| `o151-l3` | +2,9 | −3,7 | −0,6 | −0,3 | −1,0 |
| `beides` | +2,5 | −4,0 | −1,3 | −0,2 | −1,5 |

(% je Jahr, Saison 5 bis 12). Die Abschlüsse unter Preis liegen vor allem im Juli und August (41 % der Abschlüsse, im Mittel −8 %): Wer bis dahin kein Angebot hat, senkt seine Forderung. Der Bestand wirkt dabei nur schwach mit (Bestand gegen Abschlüsse unter Preis r = −0,36).

**Stärke 10:** Das Modell erklärt den Rückgang nicht (−0,0 gegen echt −0,9). Der Rest kommt aus Abgängen ohne Angebot oder aus der Kopplung an Nachbarstärken; nicht getrennt.

**Beweisen** lässt sich der Einfluss des Bestands nur mit einem Lauf, in dem allein der Bestand anders ist (Schicht 7). Skripte: `preis/`.

## Konten je Verein (% vom Umsatz, alle acht Welten; vollständig in `konten.txt`)

| Saison 12 | Tiefster | unteres Viertel | Mitte | oberes Viertel | Höchster | im Minus |
|---|---|---|---|---|---|---|
| Liga 1 | −7 | 8 | 16 | 24 | 66 | 7 % |
| Liga 2 | −7 | 7 | 14 | 20 | 44 | 9 % |
| Liga 3 | −18 | 5 | 11 | 18 | 36 | 11 % |

- **Die Breite ist stabil.** Mitte und Viertel bewegen sich seit Saison 4 kaum.
- **Die Spitze der Liga 1 wächst:** Die obersten 5 % der Vereine liegen in Saison 1 über 32 %, in Saison 12 über 43 %.
- **Ausreißer oben, Liga 1:** 17 von 896 Vereinsjahren ab Saison 5 über 49 %, fünf Vereine. 14 davon sind Stuttgart (Welten 2028, 2030, 2032). Stuttgart hat im Mittel den höchsten Umsatz (rund 25 Mio., Liga 14–16 Mio.), der Kader ist voll und stärker als für das Ziel nötig; im September bleiben 1,4 bis 2,9 Mio. vom Spielerbudget übrig, dazu kommen Einnahmen über Plan. Was über die Obergrenze geht, wird nur zu einem Drittel je Jahr freigegeben und findet dann keinen Käufer.
- **Kassel 2027 (66 %), 2031:** Aufsteiger, Umsatz 8 → 13 Mio. in vier Jahren, zugleich Abstiegsrücklage; derselbe Übergang wie Krefeld in `o151-l2`.
- **Ausreißer unten:** Liga 1 keine, Liga 2 ein Vereinsjahr, Liga 3 sechs (Lübeck 2026, Hannover 2032, Bonn 2028, Bielefeld 2031), meist nach Abstiegen.
- **Sinken hohe Konten wieder?** Konten über 25 %: nach drei Jahren niedriger in 72 / 79 / 85 % der Fälle (Median −4,5 / −9,5 / −8,1 Punkte). In Liga 1 über 35 % nur −2,6 Punkte (`o151-l2`: −8,1). Sehr hohe Konten in Liga 1 bauen sich also kaum ab.
- **Mehr als 25 % Budget übrig im September, Liga 1:** 20 von 1.120 Vereinsjahren (`o151-l2` 9 von 560), davon 4 mit Ziel Klassenerhalt.

**Entscheidung Matthias 1.1.2027:** Die Abstiegsrücklage und das Übergangsjahr bleiben, wie sie sind: Steigt das Ziel Ende August, wird das Geld ein Jahr später ausgegeben.

## Gegen den Stand online (Schicht 6, `s6-l2`, acht gleiche Welten)

| Kennzahl | online | `o151-l3` |
|---|---|---|
| Konto der vier Reichsten, Liga 1 | 19,8 % | 24,3 % |
| Spielerbudget genutzt am 1. September, Liga 1 | 95,4 % | 91,7 % |
| Preis Stärke 9 gegen Spielerbudget, Liga 1 | 1,01 | 0,84 |
| Stärke der Welt, letzte minus erste Saison | +0,27 | +0,38 |
| Stärke der Liga 2, letzte minus erste Saison | +0,12 | +0,31 |

245 von 958 Zeilen verschoben, 11 mit schlechterer Ampel; Liste in `regression.md`. Das ist der Preis für Positionen und vernünftige Gehälter.

## Regelverstoß: Mehrjahresverträge über dem dauerhaften Geld (B-69)

Drei Verträge, ein Verein, ein Tag (Nürnberg, Welt 2029, 8.8.2033: 423.000, 376.000 und 468.500 €, je zwei Jahre). In keinem früheren Lauf. Ohne letzte Runde und zum Marktpreis abgeschlossen, also kein Hinweis auf A. Höhe der Überschreitung und Ursache sind offen, der Bericht speichert sie nicht.

## Weitere Zeilen für Schicht 7

- Spieler ab Stärke 13: Faktor 1,22 (Ziel bis 1,15, O-132); 7 bis 8 schrumpft, 9 bis 10 und 13+ wachsen.
- Fanbasis +7,3 / +12,2 / +5,9 in zwölf Saisons, flacht in keiner Liga klar ab (O-140, O-142).
- Saisons mit abgehängtem Verein in Liga 1 36 % (`o151-l2` 30 %, Spanne je Welt 9 bis 55 %): Rauschen wahrscheinlich.

## Nicht geprüft

- Anteil des Bestands am Preisdrift (Gegenprobe nur mit verändertem Bestand möglich); Ursache bei Stärke 10
- Ursache und Höhe von B-69
- B-68 im Lauf (nur Test)
- Gefühl der letzten Runde für einen menschlichen Manager
- Verlauf nach Saison 12
- Gegenprüfung durch einen zweiten Chat

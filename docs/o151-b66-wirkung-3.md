# Letzte Runde (A, L88) und Rückholsperre (B-68): Wirkungstabelle und Zielwerte

Stand 1.1.2027 · Zweig `o151-b66` · Entscheidung Matthias 1.1.2027 · Lauf noch nicht freigegeben. Herleitung: `docs/o151-b66-geld-ausreisser.md`.

## Was gebaut ist

- **A** (L88, Schalter `FINAL_ROOM`): In der letzten Runde legt ein KI-Verein auf sein eigenes Gebot höchstens seinen Spielraum in Euro (`roomPay`, derselbe Aufpreis wie beim normalen Mitbieten), nie mehr als bis zum Höchstgebot. Vorne: nichts, knapp: die Hälfte, hinten und klar hinten: alles; klar hinten steigt der nüchterne Bieter aus (wie vorher).
- **B-68** (kein Schalter): Löst ein KI-Verein den Vertrag eines Unruhestifters auf, holt er ihn in derselben Saison nicht zurück. Genutzt wird die vorhandene Gesprächssperre (`market.blocked`), die der Saisonwechsel leert.

Unverändert: Überzeugt ein Gebot den Spieler noch nicht, steigt der Verein weiter bis zur Zusage, höchstens bis zum Höchstgebot (L37). In diesem Fall kann der Aufschlag größer sein als der Spielraum.

**Prüfung:** `check:full --save` grün (1.114 Tests). Schalter aus = Fingerabdruck des Zweigs davor; `o151-l2` bleibt damit ein gültiger Vergleich. B-68 ändert den Fingerabdruck nicht.

## Vorschlag für den Lauf

Ein Stand (alles an), Welten 2026–2033 × 12 Saisons. Der letzte Lauf hatte auch acht Weltläufe und brauchte auf dem Laptop 71 Minuten. Die ersten vier Welten werden mit `o151-l2` verglichen, alle acht mit den Basen von Schicht 5 (2026–2029) und Schicht 6.

## Wirkungstabelle

| Änderung | Stelle | Folge im Spiel | Kennzahl |
|---|---|---|---|
| A: Aufschlag aus dem Spielraum | `planMarket.ts` `finalBids` | kleinere Sprünge in der letzten Runde | Zusagen über 2× und 4×, höchste Zusage |
| | | reiche Vereine verlieren mehr Bieterduelle | Schere der Kader (KM-21), Spieler 13+ |
| | | Basispreise folgen den Abschlüssen | Preisdrift Stärke 9 / 10 / 11–13 |
| | | weniger Geld in Einzelfällen | liegendes Geld und Konto der vier Reichsten |
| | | mehr Plätze bleiben bis zum nächsten Kandidaten offen | Käufe im Juli und August, dünne Positionen |
| A: hitziger Bieter legt vorne nichts mehr drauf (vorher 25 %) | `FINAL_ROOM.SHARE` | etwas kleinere Aufschläge | letzte Gebote je Bietertyp und Stand |
| A: `roomPay` herausgelöst | `bidLimit.ts` | keine, reiner Umbau | Test `bietregel` |
| B-68: Sperre | `troubleRelease.ts`, gelesen in `market/offers.ts` `availability` | der Verein sucht einen anderen Ersatz, der Spieler geht zu anderen | nicht im Bericht, nur Test (1 Fall in 48 Saisons) |

## Zielwerte für den Lauf

| Kennzahl | Ziel | Stand `o151-l2` | Erwartung |
|---|---|---|---|
| Zusagen über 4× (4 Welten) | höchstens 8 | 10 | 0 bis 1 |
| Zusagen über 2× (4 Welten) | ohne Ziel | 62 | rund 5 bis 10 |
| Preisdrift Stärke 9 / 10 / 11–13 je Jahr | −0,5 bis +2 % | −0,1 / −0,9 / +0,7 | unverändert |
| Schere der Kader, Liga 1 / 2 / 3 | höchstens +0,2 | +0,20 / −0,36 / −0,13 | unverändert |
| Konto der vier Reichsten, Liga 1 | 5 bis 20 % | 24,9 % | rund 25 %, verfehlt |
| Ungenutztes Spielerbudget der vier Reichsten | höchstens 6 / 5 / 5 % | 9,6 / 5,5 / 6,3 % | unverändert, verfehlt |
| Fremde Position in der Aufstellung | höchstens 6 / 5 / 3 % | 5,1 / 3,9 / 1,7 | unverändert |

Dazu alle übrigen Zielzeilen und die Regression gegen die Basen von Schicht 5 und 6.

**Wann wir neu entscheiden:** mehrere Zusagen über 4× (dann Plan B ansehen) oder Konto der vier Reichsten über 25 % und steigend (dann P-23).

## Nicht geprüft

- Wie sich die letzte Runde für einen menschlichen Manager anfühlt: Reiche Vereine springen nicht mehr weit über den Marktpreis.
- Die Wirkung von A mit vollem Gegenbieten; die Schätzung rechnet nur das Gebot des Siegers neu.
- B-68 im Lauf.

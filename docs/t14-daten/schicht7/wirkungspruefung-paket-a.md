# Wirkungsprüfung Paket A „Talente und Markt“ (vor Lauf S7-L1)

Stand: 1.1.2027 · Code `t14-schicht7` 98cb8d5 · Konzept `konzept-talente-markt.md` · alle Leser und Setzer am Code gesucht.

| Geänderter Wert | Stellen, die ihn lesen | Folge im Spiel | Kennzahl |
|---|---|---|---|
| Entwicklungsgrenze (oberstes Viertel der Liga) | `training/development.ts` (Entwicklung je Monat, Sommer, `aboveLeagueCap`), `youth/coop.ts` (Kooperation), Oberfläche `DevTempo`, `Coop` | gute Spieler in Liga 2 und 3 stagnieren früher | P3, P4, P5; LZ-01, LZ-08 bis LZ-11 |
| Niveau je Liga (`League.niveau`) | gesetzt nur in `generator.ts` und am Ende des Saisonwechsels; gelesen über `niveauOf` | Grenze, Ausländer und Lückenfüller wachsen mit | P4, P11 |
| Talent will nach oben (`climbView`, `climbRefusal`) | `market/offers.ts`, `market/finalRound.ts`, `club/marketAi.ts`, `club/terms.ts`, `lead/squad.ts` (Laufzeit) | nur ein Jahr, kein Seitwärtswechsel vor Juni | P1, P2 (KM-26, KM-27), P12 |
| Forderung mit 20 % Nachlass (`askFrom`) | `market/offers.ts`, `market/valuation.ts` (Nutzen), `club/terms.ts`; zurückgerechnet in `market/stats.ts` `dealValue` | höhere Liga bekommt Talente günstiger, Marktpreis bleibt unberührt | P1, P6 (KM-28), P8 |
| Suche für U23-Plätze (`sought`) | `club/planMarket.ts` | Liga 1 und 2 bieten früher | P8, P10 (KM-13), KM-12 |
| Starke Ausländer (`over`, Bedarf nach Spielplätzen) | `data/transition.ts` | Stärke folgt der Liga, Zahl folgt dem Bedarf | P4, P5, P7 |
| Lückenfüller (Ligaschnitt − 2,0) | `data/transition.ts` (Anker und Erzeugung) | schwächere Ergänzungsspieler | P7, P11, P12 |
| Übernahme nach Wert in Liga 3 | `youth/youth.ts` | mehr Eigengewächse | P9 (KM-12), LZ-05 |

## Lauf S7-L1

- **Ziel:** Halten die Erwartungen P1 bis P12, und braucht es die Lückenfüller-Änderung?
- **Drei Stände auf denselben 8 Welten × 12 Saisons:** `vorher` (= online, Basis), `paket-a`, `ohne-lueckenfueller`. Davor Probe 1 × 1.
- **Warum nicht kleiner:** Die Drift zeigt sich erst nach vielen Saisons, und die Ausgangswerte stammen aus 8 × 12.
- Laptop, Ordner `hm-s7-98cb8d5`, Start `_start/s7-l1.bat`, Protokoll `s7-l1.log`, rund drei Stunden.

## Geprüft vor dem Lauf

`check:full` grün (1.125 Tests). Alle Schalter aus: Fingerabdruck an allen sieben Stellen gleich dem Stand online. Einzelspiel unverändert.

## Nicht geprüft

- Welt **mit** Manager über mehrere Jahre (der Lauf ist reine KI-Welt).
- Ob es nach Saison 12 stabil bleibt: dafür der lange Lauf über 25 Saisons.
- **Berichtigt 1.1.2027, 23:15:** KM-26 und KM-27 messen ab der jeweils geltenden Grenze (`aboveLeagueCap`: online 9,5, Paket A rund 9,0) und alle Spieler unter 31. Der Zug nach oben gilt nur bis 24. Beide Stände sind dort also nicht direkt vergleichbar; in der Auswertung nach Alter trennen.
- Einzelwirkung von Grenze, Aufstieg, Ausländern und Übernahme: nur, wenn eine Erwartung reißt.

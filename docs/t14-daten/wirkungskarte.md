# P-29 Wirkungskarte (aus der Duell-Tabelle)

Erzeugt mit `pnpm tsx scripts/wirkungskarte.ts 300 1` · 300 Spiele Liga 1 · K 0.028 · K_G 0.08 · m {"hockeyIQ":0.7,"anticipation":0.3,"composure":0.2,"workRate":0.3} · m Torhüter {"concentration":0.07,"composure":0.3,"puckPlaying":0.1}

Je Mannschaft und Spiel: 47.3 Schussversuche, 25.8 aufs Tor, 2.87 Tore (Torerwartung je Schuss 0.111), 1.4 Nachschüsse.

Wert der Situationen (Tordifferenz bis zur nächsten Unterbrechung, Sieg minus Niederlage): fo 0.019 · bo 0.028 · nz 0.036 · dump 0.021 · loose 0.016 · oz 0.053

## Sturm

| Wert | Soll | Karte | Anteil | Wirkung (Tore je Spiel bei +20) |
|---|---|---|---|---|
| Spielintelligenz | groß | groß | 12.2 % | 0.1475 |
| Schlittschuhlaufen | groß | groß | 10.6 % | 0.1273 |
| Puckführung | groß | klein ↓ | 9.2 % | 0.1114 |
| Schussgenauigkeit | groß | klein ↓ | 9.2 % | 0.1111 |
| Passen | groß | klein ↓ | 7.1 % | 0.0851 |
| Beweglichkeit | klein | klein | 6.4 % | 0.0772 |
| Antizipation | klein | klein | 6.4 % | 0.0771 |
| Nervenstärke | klein | klein | 6.3 % | 0.0763 |
| Stellungsspiel (Abwehr) | klein | klein | 6.3 % | 0.0758 |
| Schusskraft | klein | klein | 5.3 % | 0.0643 |
| Stockcheck | klein | klein | 5.3 % | 0.0637 |
| Körpercheck | klein | klein | 4.5 % | 0.0544 |
| Schüsse blocken | klein | klein | 3.6 % | 0.0434 |
| Kraft | klein | klein | 3.6 % | 0.0433 |
| Einsatz | klein | kein ↓ | 3.2 % | 0.0380 |
| Bully | klein | kein ↓ | 0.7 % | 0.0086 |
| Ausdauer | klein | kein ↓ | 0.0 % | 0.0000 |
| Disziplin | klein | kein ↓ | 0.0 % | 0.0000 |
| Führung | kein | kein | 0.0 % | 0.0000 |

Summe Sturm: 1.2044 Tore je Spiel

## Abwehr

| Wert | Soll | Karte | Anteil | Wirkung (Tore je Spiel bei +20) |
|---|---|---|---|---|
| Stellungsspiel (Abwehr) | groß | groß | 13.7 % | 0.0782 |
| Antizipation | groß | groß | 10.7 % | 0.0611 |
| Stockcheck | groß | groß | 10.2 % | 0.0582 |
| Spielintelligenz | groß | klein ↓ | 8.3 % | 0.0475 |
| Körpercheck | groß | klein ↓ | 7.0 % | 0.0403 |
| Schussgenauigkeit | kein | klein ↑ | 6.9 % | 0.0395 |
| Schüsse blocken | groß | klein ↓ | 6.9 % | 0.0394 |
| Schlittschuhlaufen | klein | klein | 6.6 % | 0.0376 |
| Passen | groß | klein ↓ | 6.3 % | 0.0360 |
| Puckführung | klein | klein | 5.6 % | 0.0319 |
| Nervenstärke | klein | klein | 4.2 % | 0.0242 |
| Schusskraft | klein | klein | 4.1 % | 0.0232 |
| Beweglichkeit | klein | klein | 3.9 % | 0.0222 |
| Einsatz | klein | kein ↓ | 2.9 % | 0.0166 |
| Kraft | klein | kein ↓ | 2.8 % | 0.0162 |
| Bully | kein | kein | 0.0 % | 0.0000 |
| Ausdauer | klein | kein ↓ | 0.0 % | 0.0000 |
| Disziplin | klein | kein ↓ | 0.0 % | 0.0000 |
| Führung | kein | kein | 0.0 % | 0.0000 |

Summe Abwehr: 0.5720 Tore je Spiel

## Torhüter

| Wert | Soll | Karte | Anteil | Wirkung (Tore je Spiel bei +20) |
|---|---|---|---|---|
| Reflexe | groß | groß | 31.9 % | 0.0915 |
| Stellungsspiel | groß | groß | 21.7 % | 0.0624 |
| Abpraller | groß | groß | 10.2 % | 0.0294 |
| Tiefe Schüsse | klein | klein | 8.7 % | 0.0249 |
| Beweglichkeit | klein | klein | 6.4 % | 0.0185 |
| Konzentration | klein | klein | 6.3 % | 0.0181 |
| Fanghand | klein | klein | 5.6 % | 0.0162 |
| Stockhand | klein | klein | 5.6 % | 0.0162 |
| Nervenstärke | klein | kein ↓ | 2.4 % | 0.0069 |
| Puckspiel | kein | kein | 1.0 % | 0.0028 |

Summe Torhüter: 0.2870 Tore je Spiel

## Häufigkeit je Mannschaft und Spiel

| Situation | Sturm | Abwehr | Torhüter |
|---|---|---|---|
| bo.boards | 27.45 | 0.00 | 0.00 |
| bo.boardsD | 0.00 | 27.45 | 0.00 |
| bo.forecheck | 58.38 | 0.00 | 0.00 |
| bo.short | 0.00 | 22.73 | 0.00 |
| bo.stretch | 0.00 | 35.65 | 0.00 |
| dz.ecke | 12.06 | 24.26 | 0.00 |
| dz.kreisen | 12.59 | 22.55 | 0.00 |
| dz.linie | 16.92 | 0.33 | 0.00 |
| dz.quer | 5.64 | 11.95 | 0.00 |
| dz.slotpass | 8.89 | 18.67 | 0.00 |
| dz.torraum | 3.02 | 5.02 | 0.00 |
| fo | 47.19 | 0.00 | 0.00 |
| form.swarm | 0.62 | 1.11 | 0.00 |
| form.zone | 24.72 | 34.36 | 0.00 |
| g.crease | 0.00 | 0.00 | 1.25 |
| g.pass | 0.00 | 0.00 | 8.94 |
| g.rebCtrl | 0.00 | 0.00 | 22.94 |
| g.rebound | 0.00 | 0.00 | 1.45 |
| g.shot | 0.00 | 0.00 | 14.18 |
| help:bo.short | 0.00 | 0.00 | 22.73 |
| help:bo.stretch | 0.00 | 0.00 | 35.65 |
| help:icing.def | 0.00 | 0.00 | 4.84 |
| help:nz.retrieve | 0.00 | 0.00 | 39.99 |
| icing.att | 4.84 | 0.00 | 0.00 |
| icing.def | 0.00 | 4.84 | 0.00 |
| loose | 42.84 | 0.00 | 0.00 |
| mism | 65.63 | 35.72 | 0.00 |
| nz.carry | 24.64 | 0.00 | 0.00 |
| nz.chase | 39.99 | 0.00 | 0.00 |
| nz.gap | 3.06 | 11.38 | 0.00 |
| nz.offside | 42.52 | 0.00 | 0.00 |
| nz.pass | 15.19 | 0.00 | 0.00 |
| nz.passD | 6.96 | 8.23 | 0.00 |
| nz.retrieve | 0.00 | 39.99 | 0.00 |
| nz.trap | 10.20 | 0.00 | 0.00 |
| oz.ecke | 51.88 | 0.00 | 0.00 |
| oz.kreisen | 50.19 | 0.00 | 0.00 |
| oz.linie | 0.00 | 24.64 | 0.00 |
| oz.quer | 25.12 | 0.00 | 0.00 |
| oz.slotpass | 39.38 | 0.00 | 0.00 |
| oz.torraum | 11.49 | 0.00 | 0.00 |
| press.att | 14.29 | 4.89 | 0.00 |
| press.def | 13.71 | 12.10 | 0.00 |
| press.def:miss | 21.80 | 19.39 | 0.00 |
| press.pass | 5.03 | 1.60 | 0.00 |
| rush.att | 18.68 | 0.00 | 0.00 |
| rush.back | 11.77 | 6.91 | 0.00 |
| shot.aim | 19.05 | 6.76 | 0.00 |
| shot.block | 34.99 | 12.31 | 0.00 |
| shot.blocker | 23.65 | 23.65 | 0.00 |
| shot.cycle | 11.43 | 3.68 | 0.00 |
| shot.miss | 30.43 | 10.75 | 0.00 |
| shot.netFront | 0.69 | 0.28 | 0.00 |
| shot.point | 0.51 | 0.36 | 0.00 |
| shot.power | 16.80 | 6.14 | 0.00 |
| shot.rebound | 1.04 | 0.41 | 0.00 |
| shot.slot | 5.38 | 2.04 | 0.00 |

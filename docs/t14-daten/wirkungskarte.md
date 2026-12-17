# P-29 Wirkungskarte (aus der Duell-Tabelle)

Erzeugt mit `pnpm tsx scripts/wirkungskarte.ts 1000 1` · 1000 Spiele Liga 1 · K 0.028 · K_G 0.08 · m {"hockeyIQ":0.7,"anticipation":0.3,"composure":0.2,"workRate":0.3} · m Torhüter {"concentration":0.07,"composure":0.6,"puckPlaying":0.1}

Je Mannschaft und Spiel: 50.5 Schussversuche, 27.8 aufs Tor, 3.02 Tore (Torerwartung je Schuss 0.109), 1.6 Nachschüsse.

Wert der Situationen (Tordifferenz bis zur nächsten Unterbrechung, Sieg minus Niederlage): fo 0.021 · bo 0.030 · nz 0.026 · dump 0.017 · loose 0.020 · oz 0.051

## Sturm

| Wert | Soll | Karte | Anteil | Wirkung (Tore je Spiel bei +20) |
|---|---|---|---|---|
| Puckführung | groß | groß | 12.7 % | 0.1568 |
| Beweglichkeit | klein | groß ↑ | 10.7 % | 0.1325 |
| Stellungsspiel (Abwehr) | klein | groß ↑ | 10.5 % | 0.1295 |
| Spielintelligenz | groß | groß | 10.3 % | 0.1267 |
| Schussgenauigkeit | groß | klein ↓ | 9.0 % | 0.1118 |
| Schlittschuhlaufen | groß | klein ↓ | 8.3 % | 0.1022 |
| Stockcheck | klein | klein | 7.4 % | 0.0917 |
| Nervenstärke | klein | klein | 7.3 % | 0.0907 |
| Antizipation | klein | klein | 6.5 % | 0.0809 |
| Schusskraft | klein | klein | 4.2 % | 0.0523 |
| Kraft | klein | klein | 4.0 % | 0.0492 |
| Einsatz | klein | klein | 3.6 % | 0.0445 |
| Passen | groß | kein ↓ | 2.7 % | 0.0332 |
| Körpercheck | klein | kein ↓ | 1.7 % | 0.0210 |
| Bully | groß | kein ↓ | 0.8 % | 0.0098 |
| Schüsse blocken | klein | kein ↓ | 0.2 % | 0.0031 |
| Ausdauer | klein | kein ↓ | 0.0 % | 0.0000 |
| Disziplin | klein | kein ↓ | 0.0 % | 0.0000 |
| Führung | kein | kein | 0.0 % | 0.0000 |

Summe Sturm: 1.2359 Tore je Spiel

## Abwehr

| Wert | Soll | Karte | Anteil | Wirkung (Tore je Spiel bei +20) |
|---|---|---|---|---|
| Stellungsspiel (Abwehr) | groß | groß | 21.5 % | 0.1251 |
| Stockcheck | groß | groß | 13.8 % | 0.0803 |
| Antizipation | groß | groß | 10.5 % | 0.0608 |
| Puckführung | klein | klein | 7.9 % | 0.0456 |
| Spielintelligenz | groß | klein ↓ | 7.1 % | 0.0415 |
| Beweglichkeit | klein | klein | 6.9 % | 0.0401 |
| Schussgenauigkeit | kein | klein ↑ | 6.8 % | 0.0395 |
| Nervenstärke | klein | klein | 5.0 % | 0.0291 |
| Schlittschuhlaufen | klein | klein | 4.4 % | 0.0253 |
| Passen | groß | klein ↓ | 4.3 % | 0.0252 |
| Schusskraft | klein | kein ↓ | 3.2 % | 0.0185 |
| Einsatz | klein | kein ↓ | 3.1 % | 0.0181 |
| Kraft | klein | kein ↓ | 3.1 % | 0.0181 |
| Körpercheck | groß | kein ↓ | 1.7 % | 0.0100 |
| Schüsse blocken | groß | kein ↓ | 0.6 % | 0.0032 |
| Bully | kein | kein | 0.0 % | 0.0000 |
| Ausdauer | klein | kein ↓ | 0.0 % | 0.0000 |
| Disziplin | klein | kein ↓ | 0.0 % | 0.0000 |
| Führung | kein | kein | 0.0 % | 0.0000 |

Summe Abwehr: 0.5804 Tore je Spiel

## Torhüter

| Wert | Soll | Karte | Anteil | Wirkung (Tore je Spiel bei +20) |
|---|---|---|---|---|
| Reflexe | groß | groß | 28.7 % | 0.0825 |
| Stellungsspiel | groß | groß | 22.4 % | 0.0644 |
| Beweglichkeit | klein | groß ↑ | 11.9 % | 0.0343 |
| Tiefe Schüsse | klein | klein | 9.2 % | 0.0265 |
| Konzentration | klein | klein | 6.1 % | 0.0177 |
| Fanghand | klein | klein | 5.9 % | 0.0169 |
| Stockhand | klein | klein | 5.9 % | 0.0169 |
| Nervenstärke | klein | klein | 5.0 % | 0.0145 |
| Abpraller | groß | klein ↓ | 3.8 % | 0.0109 |
| Puckspiel | kein | kein | 1.1 % | 0.0032 |

Summe Torhüter: 0.2879 Tore je Spiel

## Häufigkeit je Mannschaft und Spiel

| Situation | Sturm | Abwehr | Torhüter |
|---|---|---|---|
| bo.boards | 32.72 | 0.00 | 0.00 |
| bo.boardsD | 0.00 | 32.72 | 0.00 |
| bo.forecheck | 64.98 | 0.00 | 0.00 |
| bo.short | 0.00 | 25.70 | 0.00 |
| bo.stretch | 0.00 | 39.28 | 0.00 |
| dz.ecke | 13.70 | 26.57 | 0.00 |
| dz.kreisen | 13.12 | 25.38 | 0.00 |
| dz.linie | 18.60 | 0.37 | 0.00 |
| dz.quer | 8.23 | 11.72 | 0.00 |
| dz.slotpass | 12.51 | 19.34 | 0.00 |
| dz.torraum | 3.92 | 5.41 | 0.00 |
| fo | 50.27 | 0.00 | 0.00 |
| form.swarm | 0.74 | 1.30 | 0.00 |
| form.zone | 29.30 | 36.75 | 0.00 |
| g.crease | 0.00 | 0.00 | 1.51 |
| g.pass | 0.00 | 0.00 | 9.92 |
| g.rebCtrl | 0.00 | 0.00 | 24.74 |
| g.rebound | 0.00 | 0.00 | 1.57 |
| g.shot | 0.00 | 0.00 | 14.76 |
| help:bo.short | 0.00 | 0.00 | 25.70 |
| help:bo.stretch | 0.00 | 0.00 | 39.28 |
| help:icing.def | 0.00 | 0.00 | 5.37 |
| help:nz.retrieve | 0.00 | 0.00 | 50.36 |
| icing.att | 5.37 | 0.00 | 0.00 |
| icing.def | 0.00 | 5.37 | 0.00 |
| loose | 48.76 | 0.00 | 0.00 |
| mism | 74.99 | 38.48 | 0.00 |
| nz.carry | 22.48 | 0.00 | 0.00 |
| nz.chase | 50.36 | 0.00 | 0.00 |
| nz.gap | 3.99 | 8.89 | 0.00 |
| nz.offside | 40.91 | 0.00 | 0.00 |
| nz.pass | 15.82 | 0.00 | 0.00 |
| nz.passD | 8.41 | 7.41 | 0.00 |
| nz.retrieve | 0.00 | 50.36 | 0.00 |
| nz.trap | 9.60 | 0.00 | 0.00 |
| oz.ecke | 57.52 | 0.00 | 0.00 |
| oz.kreisen | 55.00 | 0.00 | 0.00 |
| oz.linie | 0.00 | 27.10 | 0.00 |
| oz.quer | 28.49 | 0.00 | 0.00 |
| oz.slotpass | 45.51 | 0.00 | 0.00 |
| oz.torraum | 13.34 | 0.00 | 0.00 |
| press.att | 20.55 | 7.21 | 0.00 |
| press.def | 14.64 | 13.12 | 0.00 |
| press.def:miss | 23.19 | 21.02 | 0.00 |
| rush.att | 22.38 | 0.00 | 0.00 |
| rush.back | 14.87 | 7.51 | 0.00 |
| shot.aim | 20.55 | 7.21 | 0.00 |
| shot.block | 37.34 | 13.14 | 0.00 |
| shot.blocker | 25.24 | 25.24 | 0.00 |
| shot.cycle | 11.89 | 3.85 | 0.00 |
| shot.miss | 32.70 | 11.50 | 0.00 |
| shot.netFront | 0.93 | 0.32 | 0.00 |
| shot.point | 0.52 | 0.30 | 0.00 |
| shot.power | 18.17 | 6.56 | 0.00 |
| shot.rebound | 1.15 | 0.42 | 0.00 |
| shot.slot | 6.07 | 2.31 | 0.00 |

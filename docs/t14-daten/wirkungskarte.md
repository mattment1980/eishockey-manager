# P-29 Wirkungskarte (aus der Duell-Tabelle)

Erzeugt mit `pnpm tsx scripts/wirkungskarte.ts 1000 1` · 1000 Spiele Liga 1 · K 0.028 · K_G 0.08 · m {"hockeyIQ":0.7,"anticipation":0.3,"composure":0.2,"workRate":0.3} · m Torhüter {"concentration":0.07,"composure":0.6,"puckPlaying":0.1}

Je Mannschaft und Spiel: 50.4 Schussversuche, 27.7 aufs Tor, 3.05 Tore (Torerwartung je Schuss 0.110), 1.6 Nachschüsse.

Wert der Situationen (Tordifferenz bis zur nächsten Unterbrechung, Sieg minus Niederlage): fo 0.021 · bo 0.030 · nz 0.026 · dump 0.018 · loose 0.022 · oz 0.052

## Sturm

| Wert | Soll | Karte | Anteil | Wirkung (Tore je Spiel bei +20) |
|---|---|---|---|---|
| Spielintelligenz | groß | groß | 12.3 % | 0.1566 |
| Schlittschuhlaufen | groß | groß | 11.5 % | 0.1468 |
| Stellungsspiel (Abwehr) | klein | groß ↑ | 10.3 % | 0.1309 |
| Puckführung | groß | klein ↓ | 9.8 % | 0.1251 |
| Schussgenauigkeit | groß | klein ↓ | 8.8 % | 0.1127 |
| Stockcheck | klein | klein | 7.3 % | 0.0925 |
| Beweglichkeit | klein | klein | 6.8 % | 0.0864 |
| Nervenstärke | klein | klein | 6.6 % | 0.0840 |
| Antizipation | klein | klein | 6.4 % | 0.0820 |
| Passen | groß | klein ↓ | 5.8 % | 0.0745 |
| Schusskraft | klein | klein | 4.1 % | 0.0527 |
| Kraft | klein | klein | 3.9 % | 0.0503 |
| Einsatz | klein | klein | 3.5 % | 0.0452 |
| Körpercheck | klein | kein ↓ | 1.7 % | 0.0212 |
| Bully | klein | kein ↓ | 0.8 % | 0.0100 |
| Schüsse blocken | klein | kein ↓ | 0.2 % | 0.0031 |
| Ausdauer | klein | kein ↓ | 0.0 % | 0.0000 |
| Disziplin | klein | kein ↓ | 0.0 % | 0.0000 |
| Führung | kein | kein | 0.0 % | 0.0000 |

Summe Sturm: 1.2739 Tore je Spiel

## Abwehr

| Wert | Soll | Karte | Anteil | Wirkung (Tore je Spiel bei +20) |
|---|---|---|---|---|
| Stellungsspiel (Abwehr) | groß | groß | 21.5 % | 0.1263 |
| Stockcheck | groß | groß | 13.8 % | 0.0811 |
| Antizipation | groß | groß | 10.4 % | 0.0614 |
| Spielintelligenz | groß | klein ↓ | 8.5 % | 0.0498 |
| Schlittschuhlaufen | klein | klein | 6.9 % | 0.0403 |
| Schussgenauigkeit | kein | klein ↑ | 6.8 % | 0.0400 |
| Passen | groß | klein ↓ | 6.2 % | 0.0366 |
| Puckführung | klein | klein | 5.8 % | 0.0340 |
| Nervenstärke | klein | klein | 4.5 % | 0.0264 |
| Beweglichkeit | klein | klein | 4.0 % | 0.0234 |
| Schusskraft | klein | kein ↓ | 3.2 % | 0.0188 |
| Einsatz | klein | kein ↓ | 3.1 % | 0.0184 |
| Kraft | klein | kein ↓ | 3.1 % | 0.0183 |
| Körpercheck | groß | kein ↓ | 1.7 % | 0.0101 |
| Schüsse blocken | groß | kein ↓ | 0.6 % | 0.0032 |
| Bully | kein | kein | 0.0 % | 0.0000 |
| Ausdauer | klein | kein ↓ | 0.0 % | 0.0000 |
| Disziplin | klein | kein ↓ | 0.0 % | 0.0000 |
| Führung | kein | kein | 0.0 % | 0.0000 |

Summe Abwehr: 0.5881 Tore je Spiel

## Torhüter

| Wert | Soll | Karte | Anteil | Wirkung (Tore je Spiel bei +20) |
|---|---|---|---|---|
| Reflexe | groß | groß | 28.7 % | 0.0832 |
| Stellungsspiel | groß | groß | 22.4 % | 0.0650 |
| Beweglichkeit | klein | groß ↑ | 11.9 % | 0.0346 |
| Tiefe Schüsse | klein | klein | 9.2 % | 0.0268 |
| Konzentration | klein | klein | 6.1 % | 0.0178 |
| Fanghand | klein | klein | 5.9 % | 0.0171 |
| Stockhand | klein | klein | 5.9 % | 0.0171 |
| Nervenstärke | klein | klein | 5.0 % | 0.0146 |
| Abpraller | groß | klein ↓ | 3.8 % | 0.0109 |
| Puckspiel | kein | kein | 1.1 % | 0.0033 |

Summe Torhüter: 0.2904 Tore je Spiel

## Häufigkeit je Mannschaft und Spiel

| Situation | Sturm | Abwehr | Torhüter |
|---|---|---|---|
| bo.boards | 32.76 | 0.00 | 0.00 |
| bo.boardsD | 0.00 | 32.76 | 0.00 |
| bo.forecheck | 64.95 | 0.00 | 0.00 |
| bo.short | 0.00 | 25.67 | 0.00 |
| bo.stretch | 0.00 | 39.28 | 0.00 |
| dz.ecke | 13.71 | 26.58 | 0.00 |
| dz.kreisen | 13.06 | 25.35 | 0.00 |
| dz.linie | 18.66 | 0.37 | 0.00 |
| dz.quer | 8.19 | 11.76 | 0.00 |
| dz.slotpass | 12.47 | 19.39 | 0.00 |
| dz.torraum | 3.92 | 5.43 | 0.00 |
| fo | 50.23 | 0.00 | 0.00 |
| form.swarm | 0.73 | 1.30 | 0.00 |
| form.zone | 29.27 | 36.79 | 0.00 |
| g.crease | 0.00 | 0.00 | 1.52 |
| g.pass | 0.00 | 0.00 | 9.90 |
| g.rebCtrl | 0.00 | 0.00 | 24.66 |
| g.rebound | 0.00 | 0.00 | 1.56 |
| g.shot | 0.00 | 0.00 | 14.72 |
| help:bo.short | 0.00 | 0.00 | 25.67 |
| help:bo.stretch | 0.00 | 0.00 | 39.28 |
| help:icing.def | 0.00 | 0.00 | 5.37 |
| help:nz.retrieve | 0.00 | 0.00 | 50.32 |
| icing.att | 5.37 | 0.00 | 0.00 |
| icing.def | 0.00 | 5.37 | 0.00 |
| loose | 48.93 | 0.00 | 0.00 |
| mism | 74.95 | 38.54 | 0.00 |
| nz.carry | 22.53 | 0.00 | 0.00 |
| nz.chase | 50.32 | 0.00 | 0.00 |
| nz.gap | 4.00 | 8.91 | 0.00 |
| nz.offside | 41.00 | 0.00 | 0.00 |
| nz.pass | 15.86 | 0.00 | 0.00 |
| nz.passD | 8.44 | 7.42 | 0.00 |
| nz.retrieve | 0.00 | 50.32 | 0.00 |
| nz.trap | 9.62 | 0.00 | 0.00 |
| oz.ecke | 57.56 | 0.00 | 0.00 |
| oz.kreisen | 54.87 | 0.00 | 0.00 |
| oz.linie | 0.00 | 27.19 | 0.00 |
| oz.quer | 28.50 | 0.00 | 0.00 |
| oz.slotpass | 45.51 | 0.00 | 0.00 |
| oz.torraum | 13.35 | 0.00 | 0.00 |
| press.att | 16.24 | 5.53 | 0.00 |
| press.def | 14.62 | 13.08 | 0.00 |
| press.def:miss | 23.20 | 20.97 | 0.00 |
| press.pass | 4.64 | 1.30 | 0.00 |
| rush.att | 22.35 | 0.00 | 0.00 |
| rush.back | 14.87 | 7.47 | 0.00 |
| shot.aim | 20.49 | 7.21 | 0.00 |
| shot.block | 37.28 | 13.16 | 0.00 |
| shot.blocker | 25.22 | 25.22 | 0.00 |
| shot.cycle | 11.83 | 3.85 | 0.00 |
| shot.miss | 32.66 | 11.51 | 0.00 |
| shot.netFront | 0.94 | 0.33 | 0.00 |
| shot.point | 0.52 | 0.31 | 0.00 |
| shot.power | 18.10 | 6.56 | 0.00 |
| shot.rebound | 1.15 | 0.41 | 0.00 |
| shot.slot | 6.06 | 2.30 | 0.00 |

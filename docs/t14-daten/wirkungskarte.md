# P-29 Wirkungskarte (aus der Duell-Tabelle)

Erzeugt mit `pnpm tsx scripts/wirkungskarte.ts 1000 1` · 1000 Spiele Liga 1 · K 0.028 · K_G 0.049 · m {"hockeyIQ":0.6,"anticipation":0.3,"composure":0.2,"workRate":0.3} · m Torhüter {"concentration":0.07,"composure":0.6,"puckPlaying":0.1}

Je Mannschaft und Spiel: 50.8 Schussversuche, 27.8 aufs Tor, 2.99 Tore (Torerwartung je Schuss 0.107), 1.6 Nachschüsse.

Wert der Situationen (Tordifferenz bis zur nächsten Unterbrechung, Sieg minus Niederlage): fo 0.021 · bo 0.030 · nz 0.025 · dump 0.014 · loose 0.015 · oz 0.049

## Sturm

| Wert | Soll | Karte | Anteil | Wirkung (Tore je Spiel bei +20) |
|---|---|---|---|---|
| Puckführung | groß | groß | 11.2 % | 0.1081 |
| Spielintelligenz | groß | groß | 11.0 % | 0.1063 |
| Schlittschuhlaufen | groß | groß | 10.2 % | 0.0981 |
| Stellungsspiel (Abwehr) | klein | groß ↑ | 10.0 % | 0.0964 |
| Beweglichkeit | klein | klein | 9.5 % | 0.0913 |
| Schussgenauigkeit | groß | klein ↓ | 8.3 % | 0.0801 |
| Stockcheck | klein | klein | 7.3 % | 0.0704 |
| Nervenstärke | klein | klein | 6.5 % | 0.0629 |
| Antizipation | klein | klein | 6.5 % | 0.0624 |
| Kraft | klein | klein | 4.6 % | 0.0446 |
| Einsatz | klein | klein | 4.3 % | 0.0413 |
| Schusskraft | klein | klein | 3.6 % | 0.0349 |
| Passen | groß | kein ↓ | 3.3 % | 0.0319 |
| Körpercheck | klein | kein ↓ | 2.1 % | 0.0204 |
| Bully | groß | kein ↓ | 1.1 % | 0.0101 |
| Schüsse blocken | klein | kein ↓ | 0.3 % | 0.0030 |
| Ausdauer | klein | kein ↓ | 0.0 % | 0.0000 |
| Disziplin | klein | kein ↓ | 0.0 % | 0.0000 |
| Führung | kein | kein | 0.0 % | 0.0000 |

Summe Sturm: 0.9622 Tore je Spiel

## Abwehr

| Wert | Soll | Karte | Anteil | Wirkung (Tore je Spiel bei +20) |
|---|---|---|---|---|
| Stellungsspiel (Abwehr) | groß | groß | 21.6 % | 0.0967 |
| Stockcheck | groß | groß | 13.8 % | 0.0617 |
| Antizipation | groß | groß | 10.4 % | 0.0465 |
| Spielintelligenz | groß | klein ↓ | 7.7 % | 0.0346 |
| Puckführung | klein | klein | 6.3 % | 0.0284 |
| Schussgenauigkeit | kein | klein ↑ | 6.3 % | 0.0283 |
| Beweglichkeit | klein | klein | 5.7 % | 0.0256 |
| Passen | groß | klein ↓ | 5.5 % | 0.0246 |
| Schlittschuhlaufen | klein | klein | 5.4 % | 0.0240 |
| Nervenstärke | klein | klein | 4.3 % | 0.0194 |
| Einsatz | klein | klein | 3.7 % | 0.0167 |
| Kraft | klein | klein | 3.6 % | 0.0163 |
| Schusskraft | klein | kein ↓ | 2.8 % | 0.0124 |
| Körpercheck | groß | kein ↓ | 2.2 % | 0.0097 |
| Schüsse blocken | groß | kein ↓ | 0.7 % | 0.0032 |
| Bully | kein | kein | 0.0 % | 0.0000 |
| Ausdauer | klein | kein ↓ | 0.0 % | 0.0000 |
| Disziplin | klein | kein ↓ | 0.0 % | 0.0000 |
| Führung | kein | kein | 0.0 % | 0.0000 |

Summe Abwehr: 0.4482 Tore je Spiel

## Torhüter

| Wert | Soll | Karte | Anteil | Wirkung (Tore je Spiel bei +20) |
|---|---|---|---|---|
| Reflexe | groß | groß | 27.8 % | 0.0500 |
| Stellungsspiel | groß | groß | 21.7 % | 0.0391 |
| Beweglichkeit | klein | groß ↑ | 11.5 % | 0.0207 |
| Tiefe Schüsse | klein | klein | 8.9 % | 0.0161 |
| Konzentration | klein | klein | 6.1 % | 0.0110 |
| Abpraller | groß | klein ↓ | 6.0 % | 0.0108 |
| Fanghand | klein | klein | 5.7 % | 0.0102 |
| Stockhand | klein | klein | 5.7 % | 0.0102 |
| Nervenstärke | klein | klein | 4.9 % | 0.0088 |
| Puckspiel | kein | kein | 1.7 % | 0.0030 |

Summe Torhüter: 0.1800 Tore je Spiel

## Häufigkeit je Mannschaft und Spiel

| Situation | Sturm | Abwehr | Torhüter |
|---|---|---|---|
| bo.boards | 32.50 | 0.00 | 0.00 |
| bo.boardsD | 0.00 | 32.50 | 0.00 |
| bo.forecheck | 64.83 | 0.00 | 0.00 |
| bo.short | 0.00 | 25.36 | 0.00 |
| bo.stretch | 0.00 | 39.47 | 0.00 |
| dz.ecke | 13.78 | 26.74 | 0.00 |
| dz.kreisen | 13.19 | 25.61 | 0.00 |
| dz.linie | 18.65 | 0.35 | 0.00 |
| dz.quer | 8.14 | 11.64 | 0.00 |
| dz.slotpass | 12.24 | 19.45 | 0.00 |
| dz.torraum | 3.97 | 5.49 | 0.00 |
| fo | 50.14 | 0.00 | 0.00 |
| form.swarm | 0.73 | 1.31 | 0.00 |
| form.zone | 29.26 | 36.96 | 0.00 |
| g.crease | 0.00 | 0.00 | 1.54 |
| g.pass | 0.00 | 0.00 | 9.87 |
| g.rebCtrl | 0.00 | 0.00 | 24.82 |
| g.rebound | 0.00 | 0.00 | 1.59 |
| g.shot | 0.00 | 0.00 | 14.79 |
| help:bo.short | 0.00 | 0.00 | 25.36 |
| help:bo.stretch | 0.00 | 0.00 | 39.47 |
| help:icing.def | 0.00 | 0.00 | 5.32 |
| help:nz.retrieve | 0.00 | 0.00 | 49.67 |
| icing.att | 5.32 | 0.00 | 0.00 |
| icing.def | 0.00 | 5.32 | 0.00 |
| loose | 48.61 | 0.00 | 0.00 |
| mism | 75.07 | 38.67 | 0.00 |
| nz.carry | 23.37 | 0.00 | 0.00 |
| nz.chase | 49.67 | 0.00 | 0.00 |
| nz.gap | 4.03 | 9.43 | 0.00 |
| nz.offside | 41.68 | 0.00 | 0.00 |
| nz.pass | 15.65 | 0.00 | 0.00 |
| nz.passD | 8.13 | 7.53 | 0.00 |
| nz.retrieve | 0.00 | 49.67 | 0.00 |
| nz.trap | 9.91 | 0.00 | 0.00 |
| oz.ecke | 57.89 | 0.00 | 0.00 |
| oz.kreisen | 55.43 | 0.00 | 0.00 |
| oz.linie | 0.00 | 27.14 | 0.00 |
| oz.quer | 28.25 | 0.00 | 0.00 |
| oz.slotpass | 45.27 | 0.00 | 0.00 |
| oz.torraum | 13.51 | 0.00 | 0.00 |
| press.att | 20.60 | 7.21 | 0.00 |
| press.def | 14.57 | 13.23 | 0.00 |
| press.def:miss | 23.24 | 21.24 | 0.00 |
| rush.att | 22.36 | 0.00 | 0.00 |
| rush.back | 14.97 | 7.39 | 0.00 |
| shot.aim | 20.60 | 7.21 | 0.00 |
| shot.block | 37.56 | 13.22 | 0.00 |
| shot.blocker | 25.39 | 25.39 | 0.00 |
| shot.cycle | 12.05 | 3.89 | 0.00 |
| shot.miss | 32.91 | 11.57 | 0.00 |
| shot.netFront | 0.96 | 0.32 | 0.00 |
| shot.point | 0.55 | 0.32 | 0.00 |
| shot.power | 18.26 | 6.56 | 0.00 |
| shot.rebound | 1.19 | 0.41 | 0.00 |
| shot.slot | 5.85 | 2.27 | 0.00 |

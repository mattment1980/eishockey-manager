# P-29 Wirkungskarte (aus der Duell-Tabelle)

Erzeugt mit `pnpm tsx scripts/wirkungskarte.ts 1000 1` · 1000 Spiele Liga 1 · K 0.028 · K_G 0.08 · m {"hockeyIQ":0.7,"anticipation":0.3,"composure":0.2,"workRate":0.3} · m Torhüter {"concentration":0.07,"composure":0.6,"puckPlaying":0.1}

Je Mannschaft und Spiel: 47.6 Schussversuche, 26.1 aufs Tor, 2.88 Tore (Torerwartung je Schuss 0.111), 1.5 Nachschüsse.

Wert der Situationen (Tordifferenz bis zur nächsten Unterbrechung, Sieg minus Niederlage): fo 0.028 · bo 0.033 · nz 0.026 · dump 0.012 · loose 0.017 · oz 0.053

## Sturm

| Wert | Soll | Karte | Anteil | Wirkung (Tore je Spiel bei +20) |
|---|---|---|---|---|
| Spielintelligenz | groß | groß | 12.5 % | 0.1529 |
| Schlittschuhlaufen | groß | groß | 10.4 % | 0.1270 |
| Schussgenauigkeit | groß | klein ↓ | 9.2 % | 0.1120 |
| Puckführung | groß | klein ↓ | 9.1 % | 0.1115 |
| Stellungsspiel (Abwehr) | klein | klein | 7.9 % | 0.0963 |
| Passen | groß | klein ↓ | 7.0 % | 0.0858 |
| Beweglichkeit | klein | klein | 6.4 % | 0.0784 |
| Nervenstärke | klein | klein | 6.3 % | 0.0772 |
| Antizipation | klein | klein | 6.3 % | 0.0765 |
| Stockcheck | klein | klein | 5.8 % | 0.0711 |
| Schusskraft | klein | klein | 5.3 % | 0.0644 |
| Körpercheck | klein | klein | 5.1 % | 0.0624 |
| Kraft | klein | klein | 3.7 % | 0.0453 |
| Einsatz | klein | kein ↓ | 3.3 % | 0.0397 |
| Bully | klein | kein ↓ | 1.0 % | 0.0124 |
| Schüsse blocken | klein | kein ↓ | 0.7 % | 0.0079 |
| Ausdauer | klein | kein ↓ | 0.0 % | 0.0000 |
| Disziplin | klein | kein ↓ | 0.0 % | 0.0000 |
| Führung | kein | kein | 0.0 % | 0.0000 |

Summe Sturm: 1.2209 Tore je Spiel

## Abwehr

| Wert | Soll | Karte | Anteil | Wirkung (Tore je Spiel bei +20) |
|---|---|---|---|---|
| Stellungsspiel (Abwehr) | groß | groß | 17.0 % | 0.0982 |
| Stockcheck | groß | groß | 11.3 % | 0.0654 |
| Antizipation | groß | groß | 10.7 % | 0.0614 |
| Spielintelligenz | groß | klein ↓ | 8.6 % | 0.0495 |
| Körpercheck | groß | klein ↓ | 8.3 % | 0.0479 |
| Schussgenauigkeit | kein | klein ↑ | 6.9 % | 0.0396 |
| Passen | groß | klein ↓ | 6.6 % | 0.0380 |
| Schlittschuhlaufen | klein | klein | 6.2 % | 0.0360 |
| Puckführung | klein | klein | 5.3 % | 0.0304 |
| Nervenstärke | klein | klein | 4.2 % | 0.0245 |
| Schusskraft | klein | klein | 4.0 % | 0.0230 |
| Beweglichkeit | klein | klein | 3.9 % | 0.0223 |
| Einsatz | klein | kein ↓ | 2.8 % | 0.0163 |
| Kraft | klein | kein ↓ | 2.8 % | 0.0161 |
| Schüsse blocken | groß | kein ↓ | 1.4 % | 0.0081 |
| Bully | kein | kein | 0.0 % | 0.0000 |
| Ausdauer | klein | kein ↓ | 0.0 % | 0.0000 |
| Disziplin | klein | kein ↓ | 0.0 % | 0.0000 |
| Führung | kein | kein | 0.0 % | 0.0000 |

Summe Abwehr: 0.5766 Tore je Spiel

## Torhüter

| Wert | Soll | Karte | Anteil | Wirkung (Tore je Spiel bei +20) |
|---|---|---|---|---|
| Reflexe | groß | groß | 31.2 % | 0.0921 |
| Stellungsspiel | groß | groß | 21.1 % | 0.0621 |
| Abpraller | groß | groß | 10.0 % | 0.0295 |
| Tiefe Schüsse | klein | klein | 8.5 % | 0.0251 |
| Beweglichkeit | klein | klein | 6.4 % | 0.0188 |
| Konzentration | klein | klein | 6.2 % | 0.0182 |
| Fanghand | klein | klein | 5.5 % | 0.0162 |
| Stockhand | klein | klein | 5.5 % | 0.0162 |
| Nervenstärke | klein | klein | 4.7 % | 0.0138 |
| Puckspiel | kein | kein | 1.0 % | 0.0028 |

Summe Torhüter: 0.2950 Tore je Spiel

## Häufigkeit je Mannschaft und Spiel

| Situation | Sturm | Abwehr | Torhüter |
|---|---|---|---|
| bo.boards | 27.84 | 0.00 | 0.00 |
| bo.boardsD | 0.00 | 27.84 | 0.00 |
| bo.forecheck | 58.87 | 0.00 | 0.00 |
| bo.short | 0.00 | 23.11 | 0.00 |
| bo.stretch | 0.00 | 35.75 | 0.00 |
| dz.ecke | 12.36 | 24.92 | 0.00 |
| dz.kreisen | 12.92 | 22.70 | 0.00 |
| dz.linie | 16.15 | 0.28 | 0.00 |
| dz.quer | 5.68 | 12.15 | 0.00 |
| dz.slotpass | 9.20 | 19.49 | 0.00 |
| dz.torraum | 3.18 | 4.96 | 0.00 |
| fo | 47.26 | 0.00 | 0.00 |
| form.swarm | 0.67 | 1.17 | 0.00 |
| form.zone | 24.83 | 35.05 | 0.00 |
| g.crease | 0.00 | 0.00 | 1.30 |
| g.pass | 0.00 | 0.00 | 9.13 |
| g.rebCtrl | 0.00 | 0.00 | 23.18 |
| g.rebound | 0.00 | 0.00 | 1.47 |
| g.shot | 0.00 | 0.00 | 14.16 |
| help:bo.short | 0.00 | 0.00 | 23.11 |
| help:bo.stretch | 0.00 | 0.00 | 35.75 |
| help:icing.def | 0.00 | 0.00 | 4.87 |
| help:nz.retrieve | 0.00 | 0.00 | 40.59 |
| icing.att | 4.87 | 0.00 | 0.00 |
| icing.def | 0.00 | 4.87 | 0.00 |
| loose | 43.81 | 0.00 | 0.00 |
| mism | 66.81 | 36.05 | 0.00 |
| nz.carry | 25.49 | 0.00 | 0.00 |
| nz.chase | 40.59 | 0.00 | 0.00 |
| nz.gap | 3.17 | 12.02 | 0.00 |
| nz.offside | 43.21 | 0.00 | 0.00 |
| nz.pass | 14.89 | 0.00 | 0.00 |
| nz.passD | 6.96 | 7.93 | 0.00 |
| nz.retrieve | 0.00 | 40.59 | 0.00 |
| nz.trap | 10.30 | 0.00 | 0.00 |
| oz.ecke | 53.26 | 0.00 | 0.00 |
| oz.kreisen | 50.89 | 0.00 | 0.00 |
| oz.linie | 0.00 | 23.47 | 0.00 |
| oz.quer | 25.47 | 0.00 | 0.00 |
| oz.slotpass | 40.99 | 0.00 | 0.00 |
| oz.torraum | 11.63 | 0.00 | 0.00 |
| press.att | 14.50 | 4.86 | 0.00 |
| press.def | 13.68 | 12.37 | 0.00 |
| press.def:miss | 21.70 | 19.78 | 0.00 |
| press.pass | 5.16 | 1.54 | 0.00 |
| rush.att | 19.37 | 0.00 | 0.00 |
| rush.back | 12.20 | 7.17 | 0.00 |
| shot.aim | 19.30 | 6.76 | 0.00 |
| shot.block | 35.20 | 12.45 | 0.00 |
| shot.blocker | 23.82 | 23.82 | 0.00 |
| shot.cycle | 11.25 | 3.63 | 0.00 |
| shot.miss | 30.70 | 10.78 | 0.00 |
| shot.netFront | 0.80 | 0.28 | 0.00 |
| shot.point | 0.53 | 0.32 | 0.00 |
| shot.power | 17.05 | 6.13 | 0.00 |
| shot.rebound | 1.09 | 0.38 | 0.00 |
| shot.slot | 5.63 | 2.15 | 0.00 |

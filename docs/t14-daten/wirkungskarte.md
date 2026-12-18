# P-29 Wirkungskarte (aus der Duell-Tabelle)

Erzeugt mit `pnpm tsx scripts/wirkungskarte.ts 1000 1` · 1000 Spiele Liga 1 · K 0.028 · K_G 0.08 · m {"hockeyIQ":0.7,"anticipation":0.3,"composure":0.2,"workRate":0.3} · m Torhüter {"concentration":0.07,"composure":0.6,"puckPlaying":0.1}

Je Mannschaft und Spiel: 50.5 Schussversuche, 27.7 aufs Tor, 3.04 Tore (Torerwartung je Schuss 0.110), 1.6 Nachschüsse.

Wert der Situationen (Tordifferenz bis zur nächsten Unterbrechung, Sieg minus Niederlage): fo 0.021 · bo 0.030 · nz 0.027 · dump 0.017 · loose 0.021 · oz 0.052

## Sturm

| Wert | Soll | Karte | Anteil | Wirkung (Tore je Spiel bei +20) |
|---|---|---|---|---|
| Spielintelligenz | groß | groß | 12.3 % | 0.1568 |
| Puckführung | groß | groß | 10.9 % | 0.1391 |
| Stellungsspiel (Abwehr) | klein | groß ↑ | 10.3 % | 0.1307 |
| Beweglichkeit | klein | klein | 9.0 % | 0.1148 |
| Schussgenauigkeit | groß | klein ↓ | 8.8 % | 0.1124 |
| Schlittschuhlaufen | groß | klein ↓ | 8.1 % | 0.1035 |
| Stockcheck | klein | klein | 7.3 % | 0.0924 |
| Nervenstärke | klein | klein | 6.6 % | 0.0837 |
| Antizipation | klein | klein | 6.4 % | 0.0818 |
| Passen | groß | klein ↓ | 5.9 % | 0.0745 |
| Schusskraft | klein | klein | 4.1 % | 0.0525 |
| Kraft | klein | klein | 3.9 % | 0.0500 |
| Einsatz | klein | klein | 3.5 % | 0.0450 |
| Körpercheck | klein | kein ↓ | 1.7 % | 0.0212 |
| Bully | groß | kein ↓ | 0.8 % | 0.0099 |
| Schüsse blocken | klein | kein ↓ | 0.2 % | 0.0031 |
| Ausdauer | klein | kein ↓ | 0.0 % | 0.0000 |
| Disziplin | klein | kein ↓ | 0.0 % | 0.0000 |
| Führung | kein | kein | 0.0 % | 0.0000 |

Summe Sturm: 1.2714 Tore je Spiel

## Abwehr

| Wert | Soll | Karte | Anteil | Wirkung (Tore je Spiel bei +20) |
|---|---|---|---|---|
| Stellungsspiel (Abwehr) | groß | groß | 21.5 % | 0.1262 |
| Stockcheck | groß | groß | 13.8 % | 0.0810 |
| Antizipation | groß | groß | 10.5 % | 0.0614 |
| Spielintelligenz | groß | klein ↓ | 8.5 % | 0.0500 |
| Schussgenauigkeit | kein | klein ↑ | 6.8 % | 0.0399 |
| Puckführung | klein | klein | 6.6 % | 0.0386 |
| Passen | groß | klein ↓ | 6.3 % | 0.0368 |
| Beweglichkeit | klein | klein | 5.6 % | 0.0331 |
| Nervenstärke | klein | klein | 4.5 % | 0.0264 |
| Schlittschuhlaufen | klein | klein | 4.4 % | 0.0256 |
| Schusskraft | klein | kein ↓ | 3.2 % | 0.0187 |
| Einsatz | klein | kein ↓ | 3.1 % | 0.0183 |
| Kraft | klein | kein ↓ | 3.1 % | 0.0182 |
| Körpercheck | groß | kein ↓ | 1.7 % | 0.0101 |
| Schüsse blocken | groß | kein ↓ | 0.6 % | 0.0032 |
| Bully | kein | kein | 0.0 % | 0.0000 |
| Ausdauer | klein | kein ↓ | 0.0 % | 0.0000 |
| Disziplin | klein | kein ↓ | 0.0 % | 0.0000 |
| Führung | kein | kein | 0.0 % | 0.0000 |

Summe Abwehr: 0.5874 Tore je Spiel

## Torhüter

| Wert | Soll | Karte | Anteil | Wirkung (Tore je Spiel bei +20) |
|---|---|---|---|---|
| Reflexe | groß | groß | 28.7 % | 0.0830 |
| Stellungsspiel | groß | groß | 22.4 % | 0.0648 |
| Beweglichkeit | klein | groß ↑ | 11.9 % | 0.0345 |
| Tiefe Schüsse | klein | klein | 9.2 % | 0.0267 |
| Konzentration | klein | klein | 6.1 % | 0.0178 |
| Fanghand | klein | klein | 5.9 % | 0.0170 |
| Stockhand | klein | klein | 5.9 % | 0.0170 |
| Nervenstärke | klein | klein | 5.0 % | 0.0146 |
| Abpraller | groß | klein ↓ | 3.8 % | 0.0109 |
| Puckspiel | kein | kein | 1.1 % | 0.0033 |

Summe Torhüter: 0.2896 Tore je Spiel

## Häufigkeit je Mannschaft und Spiel

| Situation | Sturm | Abwehr | Torhüter |
|---|---|---|---|
| bo.boards | 32.75 | 0.00 | 0.00 |
| bo.boardsD | 0.00 | 32.75 | 0.00 |
| bo.forecheck | 64.97 | 0.00 | 0.00 |
| bo.short | 0.00 | 25.68 | 0.00 |
| bo.stretch | 0.00 | 39.29 | 0.00 |
| dz.ecke | 13.71 | 26.59 | 0.00 |
| dz.kreisen | 13.05 | 25.35 | 0.00 |
| dz.linie | 18.64 | 0.37 | 0.00 |
| dz.quer | 8.20 | 11.76 | 0.00 |
| dz.slotpass | 12.46 | 19.40 | 0.00 |
| dz.torraum | 3.91 | 5.42 | 0.00 |
| fo | 50.23 | 0.00 | 0.00 |
| form.swarm | 0.73 | 1.30 | 0.00 |
| form.zone | 29.25 | 36.79 | 0.00 |
| g.crease | 0.00 | 0.00 | 1.52 |
| g.pass | 0.00 | 0.00 | 9.91 |
| g.rebCtrl | 0.00 | 0.00 | 24.69 |
| g.rebound | 0.00 | 0.00 | 1.57 |
| g.shot | 0.00 | 0.00 | 14.73 |
| help:bo.short | 0.00 | 0.00 | 25.68 |
| help:bo.stretch | 0.00 | 0.00 | 39.29 |
| help:icing.def | 0.00 | 0.00 | 5.38 |
| help:nz.retrieve | 0.00 | 0.00 | 50.31 |
| icing.att | 5.38 | 0.00 | 0.00 |
| icing.def | 0.00 | 5.38 | 0.00 |
| loose | 48.93 | 0.00 | 0.00 |
| mism | 74.93 | 38.54 | 0.00 |
| nz.carry | 22.51 | 0.00 | 0.00 |
| nz.chase | 50.31 | 0.00 | 0.00 |
| nz.gap | 4.00 | 8.90 | 0.00 |
| nz.offside | 40.98 | 0.00 | 0.00 |
| nz.pass | 15.85 | 0.00 | 0.00 |
| nz.passD | 8.42 | 7.42 | 0.00 |
| nz.retrieve | 0.00 | 50.31 | 0.00 |
| nz.trap | 9.60 | 0.00 | 0.00 |
| oz.ecke | 57.57 | 0.00 | 0.00 |
| oz.kreisen | 54.85 | 0.00 | 0.00 |
| oz.linie | 0.00 | 27.16 | 0.00 |
| oz.quer | 28.51 | 0.00 | 0.00 |
| oz.slotpass | 45.52 | 0.00 | 0.00 |
| oz.torraum | 13.33 | 0.00 | 0.00 |
| press.att | 16.25 | 5.53 | 0.00 |
| press.def | 14.63 | 13.10 | 0.00 |
| press.def:miss | 23.21 | 20.98 | 0.00 |
| press.pass | 4.65 | 1.30 | 0.00 |
| rush.att | 22.38 | 0.00 | 0.00 |
| rush.back | 14.88 | 7.49 | 0.00 |
| shot.aim | 20.51 | 7.22 | 0.00 |
| shot.block | 37.29 | 13.18 | 0.00 |
| shot.blocker | 25.23 | 25.23 | 0.00 |
| shot.cycle | 11.83 | 3.85 | 0.00 |
| shot.miss | 32.67 | 11.52 | 0.00 |
| shot.netFront | 0.94 | 0.33 | 0.00 |
| shot.point | 0.52 | 0.31 | 0.00 |
| shot.power | 18.12 | 6.57 | 0.00 |
| shot.rebound | 1.15 | 0.42 | 0.00 |
| shot.slot | 6.07 | 2.31 | 0.00 |

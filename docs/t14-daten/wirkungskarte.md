# P-29 Wirkungskarte (aus der Duell-Tabelle)

Erzeugt mit `pnpm tsx scripts/wirkungskarte.ts 1000 1` · 1000 Spiele Liga 1 · K 0.028 · K_G 0.08 · m {"hockeyIQ":0.7,"anticipation":0.3,"composure":0.2,"workRate":0.3} · m Torhüter {"concentration":0.07,"composure":0.6,"puckPlaying":0.1}

Je Mannschaft und Spiel: 50.6 Schussversuche, 27.9 aufs Tor, 3.06 Tore (Torerwartung je Schuss 0.110), 1.6 Nachschüsse.

Wert der Situationen (Tordifferenz bis zur nächsten Unterbrechung, Sieg minus Niederlage): fo 0.024 · bo 0.031 · nz 0.025 · dump 0.017 · loose 0.022 · oz 0.053

## Sturm

| Wert | Soll | Karte | Anteil | Wirkung (Tore je Spiel bei +20) |
|---|---|---|---|---|
| Spielintelligenz | groß | groß | 12.4 % | 0.1595 |
| Schlittschuhlaufen | groß | groß | 11.4 % | 0.1468 |
| Puckführung | groß | klein ↓ | 9.8 % | 0.1262 |
| Schussgenauigkeit | groß | klein ↓ | 8.8 % | 0.1133 |
| Stellungsspiel (Abwehr) | klein | klein | 7.9 % | 0.1017 |
| Beweglichkeit | klein | klein | 6.8 % | 0.0874 |
| Nervenstärke | klein | klein | 6.6 % | 0.0844 |
| Antizipation | klein | klein | 6.4 % | 0.0826 |
| Stockcheck | klein | klein | 6.1 % | 0.0783 |
| Passen | groß | klein ↓ | 5.8 % | 0.0752 |
| Körpercheck | klein | klein | 5.2 % | 0.0668 |
| Schusskraft | klein | klein | 4.1 % | 0.0530 |
| Kraft | klein | klein | 4.0 % | 0.0512 |
| Einsatz | klein | klein | 3.6 % | 0.0459 |
| Bully | klein | kein ↓ | 0.9 % | 0.0113 |
| Schüsse blocken | klein | kein ↓ | 0.2 % | 0.0031 |
| Ausdauer | klein | kein ↓ | 0.0 % | 0.0000 |
| Disziplin | klein | kein ↓ | 0.0 % | 0.0000 |
| Führung | kein | kein | 0.0 % | 0.0000 |

Summe Sturm: 1.2867 Tore je Spiel

## Abwehr

| Wert | Soll | Karte | Anteil | Wirkung (Tore je Spiel bei +20) |
|---|---|---|---|---|
| Stellungsspiel (Abwehr) | groß | groß | 17.0 % | 0.1007 |
| Stockcheck | groß | groß | 11.5 % | 0.0684 |
| Antizipation | groß | groß | 10.4 % | 0.0620 |
| Spielintelligenz | groß | klein ↓ | 8.6 % | 0.0512 |
| Körpercheck | groß | klein ↓ | 8.6 % | 0.0509 |
| Schlittschuhlaufen | klein | klein | 6.8 % | 0.0402 |
| Schussgenauigkeit | kein | klein ↑ | 6.7 % | 0.0400 |
| Passen | groß | klein ↓ | 6.4 % | 0.0378 |
| Puckführung | klein | klein | 5.7 % | 0.0338 |
| Nervenstärke | klein | klein | 4.5 % | 0.0265 |
| Beweglichkeit | klein | klein | 3.9 % | 0.0235 |
| Schusskraft | klein | kein ↓ | 3.2 % | 0.0188 |
| Kraft | klein | kein ↓ | 3.1 % | 0.0186 |
| Einsatz | klein | kein ↓ | 3.1 % | 0.0185 |
| Schüsse blocken | groß | kein ↓ | 0.6 % | 0.0033 |
| Bully | kein | kein | 0.0 % | 0.0000 |
| Ausdauer | klein | kein ↓ | 0.0 % | 0.0000 |
| Disziplin | klein | kein ↓ | 0.0 % | 0.0000 |
| Führung | kein | kein | 0.0 % | 0.0000 |

Summe Abwehr: 0.5940 Tore je Spiel

## Torhüter

| Wert | Soll | Karte | Anteil | Wirkung (Tore je Spiel bei +20) |
|---|---|---|---|---|
| Reflexe | groß | groß | 28.7 % | 0.0837 |
| Stellungsspiel | groß | groß | 22.3 % | 0.0652 |
| Beweglichkeit | klein | groß ↑ | 11.9 % | 0.0349 |
| Tiefe Schüsse | klein | klein | 9.2 % | 0.0269 |
| Konzentration | klein | klein | 6.1 % | 0.0179 |
| Fanghand | klein | klein | 5.9 % | 0.0172 |
| Stockhand | klein | klein | 5.9 % | 0.0172 |
| Nervenstärke | klein | klein | 5.0 % | 0.0147 |
| Abpraller | groß | klein ↓ | 3.8 % | 0.0110 |
| Puckspiel | kein | kein | 1.2 % | 0.0034 |

Summe Torhüter: 0.2919 Tore je Spiel

## Häufigkeit je Mannschaft und Spiel

| Situation | Sturm | Abwehr | Torhüter |
|---|---|---|---|
| bo.boards | 32.69 | 0.00 | 0.00 |
| bo.boardsD | 0.00 | 32.69 | 0.00 |
| bo.forecheck | 65.00 | 0.00 | 0.00 |
| bo.short | 0.00 | 25.69 | 0.00 |
| bo.stretch | 0.00 | 39.32 | 0.00 |
| dz.ecke | 13.75 | 26.56 | 0.00 |
| dz.kreisen | 13.05 | 25.41 | 0.00 |
| dz.linie | 18.68 | 0.37 | 0.00 |
| dz.quer | 8.20 | 11.77 | 0.00 |
| dz.slotpass | 12.55 | 19.35 | 0.00 |
| dz.torraum | 3.90 | 5.41 | 0.00 |
| fo | 50.48 | 0.00 | 0.00 |
| form.swarm | 0.74 | 1.31 | 0.00 |
| form.zone | 29.31 | 36.77 | 0.00 |
| g.crease | 0.00 | 0.00 | 1.51 |
| g.pass | 0.00 | 0.00 | 9.97 |
| g.rebCtrl | 0.00 | 0.00 | 24.82 |
| g.rebound | 0.00 | 0.00 | 1.60 |
| g.shot | 0.00 | 0.00 | 14.81 |
| help:bo.short | 0.00 | 0.00 | 25.69 |
| help:bo.stretch | 0.00 | 0.00 | 39.32 |
| help:icing.def | 0.00 | 0.00 | 5.41 |
| help:nz.retrieve | 0.00 | 0.00 | 50.29 |
| icing.att | 5.41 | 0.00 | 0.00 |
| icing.def | 0.00 | 5.41 | 0.00 |
| loose | 48.78 | 0.00 | 0.00 |
| mism | 75.03 | 38.54 | 0.00 |
| nz.carry | 22.54 | 0.00 | 0.00 |
| nz.chase | 50.29 | 0.00 | 0.00 |
| nz.gap | 4.01 | 8.87 | 0.00 |
| nz.offside | 40.94 | 0.00 | 0.00 |
| nz.pass | 15.80 | 0.00 | 0.00 |
| nz.passD | 8.39 | 7.41 | 0.00 |
| nz.retrieve | 0.00 | 50.29 | 0.00 |
| nz.trap | 9.65 | 0.00 | 0.00 |
| oz.ecke | 57.59 | 0.00 | 0.00 |
| oz.kreisen | 54.95 | 0.00 | 0.00 |
| oz.linie | 0.00 | 27.21 | 0.00 |
| oz.quer | 28.52 | 0.00 | 0.00 |
| oz.slotpass | 45.57 | 0.00 | 0.00 |
| oz.torraum | 13.31 | 0.00 | 0.00 |
| press.att | 16.38 | 5.52 | 0.00 |
| press.def | 14.68 | 13.21 | 0.00 |
| press.def:miss | 23.28 | 21.05 | 0.00 |
| press.pass | 4.67 | 1.30 | 0.00 |
| rush.att | 22.28 | 0.00 | 0.00 |
| rush.back | 14.80 | 7.48 | 0.00 |
| shot.aim | 20.66 | 7.22 | 0.00 |
| shot.block | 37.40 | 13.21 | 0.00 |
| shot.blocker | 25.30 | 25.30 | 0.00 |
| shot.cycle | 11.94 | 3.86 | 0.00 |
| shot.miss | 32.77 | 11.56 | 0.00 |
| shot.netFront | 0.95 | 0.32 | 0.00 |
| shot.point | 0.53 | 0.30 | 0.00 |
| shot.power | 18.24 | 6.58 | 0.00 |
| shot.rebound | 1.17 | 0.42 | 0.00 |
| shot.slot | 6.07 | 2.31 | 0.00 |

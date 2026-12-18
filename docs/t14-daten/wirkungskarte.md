# P-29 Wirkungskarte (aus der Duell-Tabelle)

Erzeugt mit `pnpm tsx scripts/wirkungskarte.ts 1000 1` · 1000 Spiele Liga 1 · K 0.028 · K_G 0.08 · m {"hockeyIQ":0.7,"anticipation":0.3,"composure":0.2,"workRate":0.3} · m Torhüter {"concentration":0.07,"composure":0.6,"puckPlaying":0.1}

Je Mannschaft und Spiel: 50.5 Schussversuche, 27.7 aufs Tor, 2.99 Tore (Torerwartung je Schuss 0.108), 1.6 Nachschüsse.

Wert der Situationen (Tordifferenz bis zur nächsten Unterbrechung, Sieg minus Niederlage): fo 0.020 · bo 0.029 · nz 0.026 · dump 0.018 · loose 0.021 · oz 0.051

## Sturm

| Wert | Soll | Karte | Anteil | Wirkung (Tore je Spiel bei +20) |
|---|---|---|---|---|
| Spielintelligenz | groß | groß | 12.1 % | 0.1538 |
| Schlittschuhlaufen | groß | groß | 11.3 % | 0.1437 |
| Puckführung | groß | klein ↓ | 9.9 % | 0.1255 |
| Schussgenauigkeit | groß | klein ↓ | 9.1 % | 0.1161 |
| Stellungsspiel (Abwehr) | klein | klein | 8.1 % | 0.1026 |
| Beweglichkeit | klein | klein | 6.9 % | 0.0872 |
| Antizipation | klein | klein | 6.5 % | 0.0828 |
| Nervenstärke | klein | klein | 6.5 % | 0.0825 |
| Stockcheck | klein | klein | 6.0 % | 0.0761 |
| Passen | groß | klein ↓ | 5.8 % | 0.0734 |
| Körpercheck | klein | klein | 5.1 % | 0.0649 |
| Schusskraft | klein | klein | 4.1 % | 0.0519 |
| Kraft | klein | klein | 3.9 % | 0.0495 |
| Einsatz | klein | klein | 3.5 % | 0.0444 |
| Bully | klein | kein ↓ | 0.7 % | 0.0095 |
| Schüsse blocken | klein | kein ↓ | 0.6 % | 0.0082 |
| Ausdauer | klein | kein ↓ | 0.0 % | 0.0000 |
| Disziplin | klein | kein ↓ | 0.0 % | 0.0000 |
| Führung | kein | kein | 0.0 % | 0.0000 |

Summe Sturm: 1.2721 Tore je Spiel

## Abwehr

| Wert | Soll | Karte | Anteil | Wirkung (Tore je Spiel bei +20) |
|---|---|---|---|---|
| Stellungsspiel (Abwehr) | groß | groß | 17.0 % | 0.1006 |
| Stockcheck | groß | groß | 11.3 % | 0.0666 |
| Antizipation | groß | groß | 10.6 % | 0.0628 |
| Körpercheck | groß | klein ↓ | 8.4 % | 0.0495 |
| Spielintelligenz | groß | klein ↓ | 8.3 % | 0.0491 |
| Schussgenauigkeit | kein | klein ↑ | 6.9 % | 0.0409 |
| Schlittschuhlaufen | klein | klein | 6.7 % | 0.0393 |
| Passen | groß | klein ↓ | 6.1 % | 0.0360 |
| Puckführung | klein | klein | 5.7 % | 0.0337 |
| Nervenstärke | klein | klein | 4.3 % | 0.0256 |
| Beweglichkeit | klein | klein | 4.0 % | 0.0236 |
| Schusskraft | klein | kein ↓ | 3.1 % | 0.0182 |
| Einsatz | klein | kein ↓ | 3.0 % | 0.0180 |
| Kraft | klein | kein ↓ | 3.0 % | 0.0179 |
| Schüsse blocken | groß | kein ↓ | 1.4 % | 0.0084 |
| Bully | kein | kein | 0.0 % | 0.0000 |
| Ausdauer | klein | kein ↓ | 0.0 % | 0.0000 |
| Disziplin | klein | kein ↓ | 0.0 % | 0.0000 |
| Führung | kein | kein | 0.0 % | 0.0000 |

Summe Abwehr: 0.5901 Tore je Spiel

## Torhüter

| Wert | Soll | Karte | Anteil | Wirkung (Tore je Spiel bei +20) |
|---|---|---|---|---|
| Reflexe | groß | groß | 28.7 % | 0.0817 |
| Stellungsspiel | groß | groß | 22.3 % | 0.0636 |
| Beweglichkeit | klein | groß ↑ | 12.0 % | 0.0340 |
| Tiefe Schüsse | klein | klein | 9.2 % | 0.0263 |
| Konzentration | klein | klein | 6.1 % | 0.0175 |
| Fanghand | klein | klein | 5.9 % | 0.0167 |
| Stockhand | klein | klein | 5.9 % | 0.0167 |
| Nervenstärke | klein | klein | 5.0 % | 0.0143 |
| Abpraller | groß | klein ↓ | 3.8 % | 0.0107 |
| Puckspiel | kein | kein | 1.1 % | 0.0032 |

Summe Torhüter: 0.2848 Tore je Spiel

## Häufigkeit je Mannschaft und Spiel

| Situation | Sturm | Abwehr | Torhüter |
|---|---|---|---|
| bo.boards | 32.74 | 0.00 | 0.00 |
| bo.boardsD | 0.00 | 32.74 | 0.00 |
| bo.forecheck | 64.93 | 0.00 | 0.00 |
| bo.short | 0.00 | 25.75 | 0.00 |
| bo.stretch | 0.00 | 39.18 | 0.00 |
| dz.ecke | 13.77 | 26.49 | 0.00 |
| dz.kreisen | 13.08 | 25.34 | 0.00 |
| dz.linie | 18.78 | 0.37 | 0.00 |
| dz.quer | 8.18 | 11.76 | 0.00 |
| dz.slotpass | 12.55 | 19.36 | 0.00 |
| dz.torraum | 3.93 | 5.39 | 0.00 |
| fo | 50.17 | 0.00 | 0.00 |
| form.swarm | 0.75 | 1.34 | 0.00 |
| form.zone | 29.38 | 36.68 | 0.00 |
| g.crease | 0.00 | 0.00 | 1.53 |
| g.pass | 0.00 | 0.00 | 9.91 |
| g.rebCtrl | 0.00 | 0.00 | 24.70 |
| g.rebound | 0.00 | 0.00 | 1.59 |
| g.shot | 0.00 | 0.00 | 14.67 |
| help:bo.short | 0.00 | 0.00 | 25.75 |
| help:bo.stretch | 0.00 | 0.00 | 39.18 |
| help:icing.def | 0.00 | 0.00 | 5.39 |
| help:nz.retrieve | 0.00 | 0.00 | 50.37 |
| icing.att | 5.39 | 0.00 | 0.00 |
| icing.def | 0.00 | 5.39 | 0.00 |
| loose | 48.90 | 0.00 | 0.00 |
| mism | 75.05 | 38.52 | 0.00 |
| nz.carry | 22.55 | 0.00 | 0.00 |
| nz.chase | 50.37 | 0.00 | 0.00 |
| nz.gap | 4.03 | 8.92 | 0.00 |
| nz.offside | 40.95 | 0.00 | 0.00 |
| nz.pass | 15.77 | 0.00 | 0.00 |
| nz.passD | 8.39 | 7.39 | 0.00 |
| nz.retrieve | 0.00 | 50.37 | 0.00 |
| nz.trap | 9.60 | 0.00 | 0.00 |
| oz.ecke | 57.52 | 0.00 | 0.00 |
| oz.kreisen | 54.89 | 0.00 | 0.00 |
| oz.linie | 0.00 | 27.34 | 0.00 |
| oz.quer | 28.48 | 0.00 | 0.00 |
| oz.slotpass | 45.59 | 0.00 | 0.00 |
| oz.torraum | 13.32 | 0.00 | 0.00 |
| press.att | 16.29 | 5.46 | 0.00 |
| press.def | 14.57 | 13.12 | 0.00 |
| press.def:miss | 23.18 | 20.97 | 0.00 |
| press.pass | 4.64 | 1.30 | 0.00 |
| rush.att | 22.21 | 0.00 | 0.00 |
| rush.back | 14.79 | 7.42 | 0.00 |
| shot.aim | 20.55 | 7.14 | 0.00 |
| shot.block | 37.38 | 13.16 | 0.00 |
| shot.blocker | 25.27 | 25.27 | 0.00 |
| shot.cycle | 11.96 | 3.82 | 0.00 |
| shot.miss | 32.68 | 11.47 | 0.00 |
| shot.netFront | 0.95 | 0.32 | 0.00 |
| shot.point | 0.52 | 0.29 | 0.00 |
| shot.power | 18.18 | 6.52 | 0.00 |
| shot.rebound | 1.17 | 0.42 | 0.00 |
| shot.slot | 5.96 | 2.29 | 0.00 |

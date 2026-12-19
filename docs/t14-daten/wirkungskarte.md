# P-29 Wirkungskarte (aus der Duell-Tabelle)

Erzeugt mit `pnpm tsx scripts/wirkungskarte.ts 3000 1` · 3000 Spiele Liga 1 · K 0.028 · K_G 0.08 · m {"hockeyIQ":0.7,"anticipation":0.3,"composure":0.2,"workRate":0.3} · m Torhüter {"concentration":0.07,"composure":0.3,"puckPlaying":0.1}

Je Mannschaft und Spiel: 48.8 Schussversuche, 26.6 aufs Tor, 2.95 Tore (Torerwartung je Schuss 0.111), 1.5 Nachschüsse.

Wert der Situationen (Tordifferenz bis zur nächsten Unterbrechung, Sieg minus Niederlage): fo 0.022 · bo 0.034 · nz 0.029 · dump 0.011 · loose 0.018 · oz 0.055

## Sturm

| Wert | Soll | Karte | Anteil | Wirkung (Tore je Spiel bei +20) |
|---|---|---|---|---|
| Spielintelligenz | groß | groß | 11.8 % | 0.1551 |
| Schlittschuhlaufen | groß | klein ↓ | 9.8 % | 0.1282 |
| Schussgenauigkeit | groß | klein ↓ | 8.7 % | 0.1148 |
| Puckführung | groß | klein ↓ | 8.7 % | 0.1146 |
| Passen | groß | klein ↓ | 6.7 % | 0.0882 |
| Beweglichkeit | klein | klein | 6.1 % | 0.0804 |
| Nervenstärke | klein | klein | 6.0 % | 0.0791 |
| Antizipation | klein | klein | 6.0 % | 0.0791 |
| Stellungsspiel (Abwehr) | klein | klein | 6.0 % | 0.0788 |
| Stockcheck | klein | klein | 5.1 % | 0.0665 |
| Disziplin | klein | klein | 5.0 % | 0.0664 |
| Schusskraft | klein | klein | 5.0 % | 0.0663 |
| Körpercheck | klein | klein | 4.3 % | 0.0570 |
| Kraft | klein | klein | 3.5 % | 0.0458 |
| Schüsse blocken | klein | klein | 3.4 % | 0.0444 |
| Einsatz | klein | kein ↓ | 3.0 % | 0.0401 |
| Bully | klein | kein ↓ | 0.8 % | 0.0102 |
| Ausdauer | klein | kein ↓ | 0.0 % | 0.0000 |
| Führung | kein | kein | 0.0 % | 0.0000 |

Summe Sturm: 1.3150 Tore je Spiel

## Abwehr

| Wert | Soll | Karte | Anteil | Wirkung (Tore je Spiel bei +20) |
|---|---|---|---|---|
| Stellungsspiel (Abwehr) | groß | groß | 12.6 % | 0.0820 |
| Antizipation | groß | klein ↓ | 9.7 % | 0.0632 |
| Stockcheck | groß | klein ↓ | 9.3 % | 0.0607 |
| Disziplin | klein | klein | 8.5 % | 0.0550 |
| Spielintelligenz | groß | klein ↓ | 8.2 % | 0.0532 |
| Körpercheck | groß | klein ↓ | 6.5 % | 0.0423 |
| Schüsse blocken | klein | klein | 6.3 % | 0.0409 |
| Passen | groß | klein ↓ | 6.3 % | 0.0409 |
| Schussgenauigkeit | kein | klein ↑ | 6.2 % | 0.0402 |
| Schlittschuhlaufen | klein | klein | 5.6 % | 0.0365 |
| Puckführung | klein | klein | 4.7 % | 0.0308 |
| Nervenstärke | klein | klein | 3.8 % | 0.0249 |
| Schusskraft | klein | klein | 3.6 % | 0.0235 |
| Beweglichkeit | klein | klein | 3.5 % | 0.0226 |
| Einsatz | klein | kein ↓ | 2.5 % | 0.0161 |
| Kraft | klein | kein ↓ | 2.5 % | 0.0159 |
| Bully | kein | kein | 0.0 % | 0.0000 |
| Ausdauer | klein | kein ↓ | 0.0 % | 0.0000 |
| Führung | kein | kein | 0.0 % | 0.0000 |

Summe Abwehr: 0.6489 Tore je Spiel

## Torhüter

| Wert | Soll | Karte | Anteil | Wirkung (Tore je Spiel bei +20) |
|---|---|---|---|---|
| Reflexe | groß | groß | 31.9 % | 0.0941 |
| Stellungsspiel | groß | groß | 21.8 % | 0.0643 |
| Abpraller | groß | groß | 10.3 % | 0.0303 |
| Tiefe Schüsse | klein | klein | 8.7 % | 0.0257 |
| Beweglichkeit | klein | klein | 6.4 % | 0.0190 |
| Konzentration | klein | klein | 6.3 % | 0.0187 |
| Fanghand | klein | klein | 5.6 % | 0.0166 |
| Stockhand | klein | klein | 5.6 % | 0.0166 |
| Nervenstärke | klein | kein ↓ | 2.4 % | 0.0071 |
| Puckspiel | kein | kein | 0.9 % | 0.0027 |

Summe Torhüter: 0.2951 Tore je Spiel

## Häufigkeit je Mannschaft und Spiel

| Situation | Sturm | Abwehr | Torhüter |
|---|---|---|---|
| bo.boards | 26.60 | 0.00 | 0.00 |
| bo.boardsD | 0.00 | 26.60 | 0.00 |
| bo.forecheck | 57.77 | 0.00 | 0.00 |
| bo.short | 0.00 | 22.32 | 0.00 |
| bo.stretch | 0.00 | 35.45 | 0.00 |
| dz.ecke | 12.48 | 24.84 | 0.00 |
| dz.kreisen | 12.98 | 22.90 | 0.00 |
| dz.linie | 18.02 | 0.32 | 0.00 |
| dz.quer | 5.93 | 12.32 | 0.00 |
| dz.slotpass | 9.41 | 19.75 | 0.00 |
| dz.torraum | 3.27 | 5.14 | 0.00 |
| fo | 48.34 | 0.00 | 0.00 |
| form.swarm | 0.72 | 1.22 | 0.00 |
| form.zone | 25.89 | 35.33 | 0.00 |
| g.crease | 0.00 | 0.00 | 1.31 |
| g.pass | 0.00 | 0.00 | 9.17 |
| g.rebCtrl | 0.00 | 0.00 | 23.68 |
| g.rebound | 0.00 | 0.00 | 1.51 |
| g.shot | 0.00 | 0.00 | 14.63 |
| help:bo.short | 0.00 | 0.00 | 22.32 |
| help:bo.stretch | 0.00 | 0.00 | 35.45 |
| help:icing.def | 0.00 | 0.00 | 4.74 |
| help:nz.retrieve | 0.00 | 0.00 | 38.99 |
| icing.att | 4.74 | 0.00 | 0.00 |
| icing.def | 0.00 | 4.74 | 0.00 |
| loose | 42.43 | 0.00 | 0.00 |
| mism | 68.26 | 37.01 | 0.00 |
| nz.carry | 24.60 | 0.00 | 0.00 |
| nz.chase | 38.99 | 0.00 | 0.00 |
| nz.gap | 2.94 | 11.40 | 0.00 |
| nz.offside | 41.86 | 0.00 | 0.00 |
| nz.pass | 14.57 | 0.00 | 0.00 |
| nz.passD | 6.85 | 7.72 | 0.00 |
| nz.retrieve | 0.00 | 38.99 | 0.00 |
| nz.trap | 10.25 | 0.00 | 0.00 |
| oz.ecke | 53.32 | 0.00 | 0.00 |
| oz.kreisen | 51.26 | 0.00 | 0.00 |
| oz.linie | 0.00 | 26.20 | 0.00 |
| oz.quer | 26.07 | 0.00 | 0.00 |
| oz.slotpass | 41.65 | 0.00 | 0.00 |
| oz.torraum | 12.03 | 0.00 | 0.00 |
| press.att | 14.79 | 4.92 | 0.00 |
| press.def | 14.02 | 12.61 | 0.00 |
| press.def:miss | 22.32 | 20.19 | 0.00 |
| press.pass | 5.18 | 1.74 | 0.00 |
| rush.att | 19.35 | 0.00 | 0.00 |
| rush.back | 12.19 | 7.16 | 0.00 |
| shot.aim | 19.77 | 6.86 | 0.00 |
| shot.block | 36.20 | 12.64 | 0.00 |
| shot.blocker | 24.42 | 24.42 | 0.00 |
| shot.cycle | 11.69 | 3.75 | 0.00 |
| shot.miss | 31.56 | 10.94 | 0.00 |
| shot.netFront | 0.82 | 0.27 | 0.00 |
| shot.point | 0.57 | 0.35 | 0.00 |
| shot.power | 17.45 | 6.23 | 0.00 |
| shot.rebound | 1.13 | 0.38 | 0.00 |
| shot.slot | 5.57 | 2.11 | 0.00 |

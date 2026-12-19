# Spiel-Labor liga1 (t14-2c-hebel)

- Spiele je Stand: 2000, Welten: 4 (ab Startwert 2026), Mannschaften nach 39 Spieltagen
- Code: c673c54+geändert, Stand e24e2879ff, Config-Prüfsumme der Basis c9f30e90
- Zielkennzahlen: goals, ge10, ot, one, big

## Basis

<!--chart:{"type":"targets","title":"Kennzahlen mit Zielbereich","rows":[{"label":"Tore pro Spiel","value":6.7635,"lo":6.642706375648209,"hi":6.88429362435179,"ziel":"5.6 bis 6","ampel":"rot","digits":2},{"label":"Heimsiege (%)","value":56.95,"lo":54.77938341797237,"hi":59.12061658202764,"ziel":"55 bis 60","ampel":"grün","digits":1},{"label":"Spiele mit Verlängerung (%)","value":16.3,"lo":14.68077870975172,"hi":17.91922129024828,"ziel":"20 bis 25","ampel":"rot","digits":1},{"label":"Spiele mit einem Tor Unterschied (%)","value":37.25,"lo":35.13056706924376,"hi":39.36943293075624,"ziel":"41 bis 47","ampel":"rot","digits":1},{"label":"Spiele mit 3+ Toren Unterschied (%)","value":40.2,"lo":38.05061955760663,"hi":42.349380442393375,"ziel":"33 bis 39","ampel":"gelb","digits":1},{"label":"Spiele mit 10+ Toren (%)","value":15.95,"lo":14.344911892787206,"hi":17.555088107212793,"ziel":"höchstens 7","ampel":"rot","digits":1},{"label":"Torhüter mit 6+ Gegentoren (%)","value":12.75,"lo":11.287864961970094,"hi":14.212135038029906,"ziel":"4 bis 10","ampel":"rot","digits":1},{"label":"Torhüterwechsel (%)","value":17.55,"lo":15.882431953533917,"hi":19.217568046466084,"ziel":"8 bis 15","ampel":"rot","digits":1},{"label":"Siegchance bei +1 Stärkepunkt (%)","value":67.2764364219435,"lo":null,"hi":null,"ziel":"64 bis 66","ampel":"gelb","digits":1},{"label":"Siegchance bei +3 Stärkepunkten (%)","value":89.67981372909894,"lo":null,"hi":null,"ziel":"85 bis 88","ampel":"gelb","digits":1}],"note":"Intervall: 95 % über die Spiele. Jede Zeile hat ihre eigene Skala."}-->

| Kennzahl | Wert | 95-%-Intervall | Ziel | Ampel |
|---|---|---|---|---|
| **Tore pro Spiel** | 6,76 | 6,64 bis 6,88 | 5.6 bis 6 | rot |
| Heimsiege | 57,0 % | 54,8 bis 59,1 | 55 bis 60 | grün |
| **Spiele mit Verlängerung** | 16,3 % | 14,7 bis 17,9 | 20 bis 25 | rot |
| Spiele mit Penaltyschießen | 8,2 % | 7,0 bis 9,3 | – |  |
| **Spiele mit einem Tor Unterschied** | 37,3 % | 35,1 bis 39,4 | 41 bis 47 | rot |
| **Spiele mit 3+ Toren Unterschied** | 40,2 % | 38,1 bis 42,3 | 33 bis 39 | gelb |
| **Spiele mit 10+ Toren** | 15,9 % | 14,3 bis 17,6 | höchstens 7 | rot |
| Schüsse je Team und Spiel | 31,4 | 31,2 bis 31,6 | – |  |
| Erwartete Tore je Spiel (xG) | 6,76 | 6,69 bis 6,83 | – |  |
| Strafminuten je Team und Spiel | 6,4 | 6,3 bis 6,5 | – |  |
| Tore ins leere Tor je Spiel | 0,34 | 0,31 bis 0,36 | – |  |
| Torhüter mit 6+ Gegentoren | 12,8 % | 11,3 bis 14,2 | 4 bis 10 | rot |
| Torhüterwechsel | 17,6 % | 15,9 bis 19,2 | 8 bis 15 | rot |
| Überzahlquote | 20,7 % | – | – |  |
| Siege nach 2+ Toren Rückstand | 11,4 % | – | – |  |
| Spiele mit 2+ Toren Rückstand | 44,5 % | – | – |  |
| Tordifferenz im Schlussdrittel des nach 40 Minuten Zurückliegenden | -0,264 | – | – |  |
| Tankverlust der drei Feldspieler mit der meisten Eiszeit | 5,93 | – | – |  |
| Tankverlust der vierten Sturmreihe | 1,82 | – | – |  |
| Duelle, die der Zustand entschieden hat | 0,11 % | – | – |  |
| Siegchance bei +1 Stärkepunkt | 67,3 % | – | 64 bis 66 | gelb |
| Siegchance bei +3 Stärkepunkten | 89,7 % | – | 85 bis 88 | gelb |
| Die vier Stärksten gewinnen gegen die vier Schwächsten | 88,4 % | – | – |  |

## Variante tor-var-1

`{"K08.THR":0.74}`

| Kennzahl | Basis | Variante | Unterschied | Intervall | sichtbar ab | Gleichlauf | Urteil | Ampel |
|---|---|---|---|---|---|---|---|---|
| **Tore pro Spiel** | 6,76 | 6,10 | -0,66 | -0,81 bis -0,52 | 0,14 | 0,25 | echt und relevant | gelb |
| **Spiele mit Verlängerung** | 16,3 | 19,0 | +2,7 | +0,4 bis +5,0 | 2,3 | 0,03 | echt und relevant | gelb |
| **Spiele mit einem Tor Unterschied** | 37,3 | 41,1 | +3,9 | +1,0 bis +6,7 | 2,9 | 0,10 | echt und relevant | grün |
| **Spiele mit 3+ Toren Unterschied** | 40,2 | 36,3 | -3,9 | -6,7 bis -1,1 | 2,8 | 0,11 | echt und relevant | grün |
| **Spiele mit 10+ Toren** | 15,9 | 9,4 | -6,5 | -8,4 bis -4,6 | 1,9 | 0,13 | echt und relevant | rot |
| Heimsiege | 57,0 | 55,6 | -1,3 | -4,7 bis +2,1 | 3,4 | 0,30 | nicht unterscheidbar | grün |
| Spiele mit Penaltyschießen | 8,2 | 9,2 | +1,1 | -1,2 bis +3,3 | 2,2 | 0,06 | nicht unterscheidbar |  |
| Schüsse je Team und Spiel | 31,4 | 27,6 | -3,8 | -4,1 bis -3,5 | 0,3 | 0,43 | echt und relevant |  |
| Erwartete Tore je Spiel (xG) | 6,76 | 6,07 | -0,69 | -0,77 bis -0,60 | 0,08 | 0,51 | echt und relevant |  |
| Strafminuten je Team und Spiel | 6,4 | 6,6 | +0,2 | 0,0 bis +0,3 | 0,2 | 0,47 | nicht unterscheidbar |  |
| Tore ins leere Tor je Spiel | 0,34 | 0,30 | -0,03 | -0,08 bis +0,01 | 0,05 | 0,04 | nicht unterscheidbar |  |
| Torhüter mit 6+ Gegentoren | 12,8 | 8,3 | -4,4 | -6,8 bis -2,0 | 2,4 | 0,04 | echt und relevant | grün |
| Torhüterwechsel | 17,6 | 11,4 | -6,2 | -8,9 bis -3,4 | 2,7 | 0,11 | echt und relevant | grün |
| Überzahlquote | 20,7 | 19,6 | -1,0 | – | – | – | ohne Intervall |  |
| Siege nach 2+ Toren Rückstand | 11,4 | 10,9 | -0,5 | – | – | – | ohne Intervall |  |
| Spiele mit 2+ Toren Rückstand | 44,5 | 41,5 | -3,0 | – | – | – | ohne Intervall |  |
| Tordifferenz im Schlussdrittel des nach 40 Minuten Zurückliegenden | -0,264 | -0,207 | +0,057 | – | – | – | ohne Intervall |  |
| Tankverlust der drei Feldspieler mit der meisten Eiszeit | 5,93 | 6,00 | +0,07 | – | – | – | ohne Intervall |  |
| Tankverlust der vierten Sturmreihe | 1,82 | 1,86 | +0,03 | – | – | – | ohne Intervall |  |
| Duelle, die der Zustand entschieden hat | 0,11 | 0,11 | 0,00 | – | – | – | ohne Intervall |  |
| Siegchance bei +1 Stärkepunkt | 67,3 | 67,5 | +0,2 | – | – | – | ohne Intervall | gelb |
| Siegchance bei +3 Stärkepunkten | 89,7 | 90,0 | +0,3 | – | – | – | ohne Intervall | gelb |
| Die vier Stärksten gewinnen gegen die vier Schwächsten | 88,4 | 87,0 | -1,4 | – | – | – | ohne Intervall |  |

## Variante tor-var-2

`{"K08.TSCALE":1}`

| Kennzahl | Basis | Variante | Unterschied | Intervall | sichtbar ab | Gleichlauf | Urteil | Ampel |
|---|---|---|---|---|---|---|---|---|
| **Tore pro Spiel** | 6,76 | 5,96 | -0,80 | -0,94 bis -0,66 | 0,14 | 0,24 | echt und relevant | grün |
| **Spiele mit Verlängerung** | 16,3 | 19,6 | +3,3 | +1,0 bis +5,6 | 2,3 | 0,03 | echt und relevant | gelb |
| **Spiele mit einem Tor Unterschied** | 37,3 | 40,9 | +3,6 | +0,7 bis +6,5 | 2,9 | 0,08 | echt und relevant | gelb |
| **Spiele mit 3+ Toren Unterschied** | 40,2 | 37,6 | -2,6 | -5,5 bis +0,3 | 2,9 | 0,11 | nicht unterscheidbar | grün |
| **Spiele mit 10+ Toren** | 15,9 | 9,2 | -6,8 | -8,7 bis -4,9 | 1,9 | 0,12 | echt und relevant | rot |
| Heimsiege | 57,0 | 56,0 | -0,9 | -4,3 bis +2,4 | 3,3 | 0,33 | nicht unterscheidbar | grün |
| Spiele mit Penaltyschießen | 8,2 | 9,4 | +1,3 | -1,1 bis +3,6 | 2,3 | -0,01 | nicht unterscheidbar |  |
| Schüsse je Team und Spiel | 31,4 | 28,3 | -3,1 | -3,4 bis -2,8 | 0,3 | 0,47 | echt und relevant |  |
| Erwartete Tore je Spiel (xG) | 6,76 | 6,03 | -0,73 | -0,81 bis -0,65 | 0,08 | 0,52 | echt und relevant |  |
| Strafminuten je Team und Spiel | 6,4 | 5,8 | -0,6 | -0,8 bis -0,4 | 0,2 | 0,42 | echt und relevant |  |
| Tore ins leere Tor je Spiel | 0,34 | 0,30 | -0,04 | -0,09 bis +0,00 | 0,05 | 0,02 | nicht unterscheidbar |  |
| Torhüter mit 6+ Gegentoren | 12,8 | 7,2 | -5,5 | -7,9 bis -3,2 | 2,4 | 0,03 | echt und relevant | grün |
| Torhüterwechsel | 17,6 | 11,4 | -6,2 | -8,8 bis -3,5 | 2,7 | 0,14 | echt und relevant | grün |
| Überzahlquote | 20,7 | 18,6 | -2,1 | – | – | – | ohne Intervall |  |
| Siege nach 2+ Toren Rückstand | 11,4 | 10,7 | -0,7 | – | – | – | ohne Intervall |  |
| Spiele mit 2+ Toren Rückstand | 44,5 | 41,3 | -3,3 | – | – | – | ohne Intervall |  |
| Tordifferenz im Schlussdrittel des nach 40 Minuten Zurückliegenden | -0,264 | -0,257 | +0,007 | – | – | – | ohne Intervall |  |
| Tankverlust der drei Feldspieler mit der meisten Eiszeit | 5,93 | 5,95 | +0,02 | – | – | – | ohne Intervall |  |
| Tankverlust der vierten Sturmreihe | 1,82 | 1,87 | +0,05 | – | – | – | ohne Intervall |  |
| Duelle, die der Zustand entschieden hat | 0,11 | 0,11 | 0,00 | – | – | – | ohne Intervall |  |
| Siegchance bei +1 Stärkepunkt | 67,3 | 66,5 | -0,8 | – | – | – | ohne Intervall | gelb |
| Siegchance bei +3 Stärkepunkten | 89,7 | 88,7 | -1,0 | – | – | – | ohne Intervall | gelb |
| Die vier Stärksten gewinnen gegen die vier Schwächsten | 88,4 | 87,3 | -1,1 | – | – | – | ohne Intervall |  |

## Variante tor-var-3

`{"K08.SHOT_BASE":0.053}`

| Kennzahl | Basis | Variante | Unterschied | Intervall | sichtbar ab | Gleichlauf | Urteil | Ampel |
|---|---|---|---|---|---|---|---|---|
| **Tore pro Spiel** | 6,76 | 6,24 | -0,52 | -0,66 bis -0,38 | 0,14 | 0,28 | echt und relevant | gelb |
| **Spiele mit Verlängerung** | 16,3 | 18,1 | +1,8 | -0,6 bis +4,1 | 2,3 | 0,00 | nicht unterscheidbar | rot |
| **Spiele mit einem Tor Unterschied** | 37,3 | 39,6 | +2,4 | -0,5 bis +5,3 | 2,9 | 0,06 | nicht unterscheidbar | gelb |
| **Spiele mit 3+ Toren Unterschied** | 40,2 | 39,5 | -0,7 | -3,5 bis +2,2 | 2,9 | 0,11 | nicht unterscheidbar | gelb |
| **Spiele mit 10+ Toren** | 15,9 | 10,8 | -5,2 | -7,1 bis -3,3 | 1,9 | 0,16 | echt und relevant | rot |
| Heimsiege | 57,0 | 55,6 | -1,4 | -4,7 bis +2,0 | 3,4 | 0,31 | nicht unterscheidbar | grün |
| Spiele mit Penaltyschießen | 8,2 | 8,3 | +0,2 | -2,0 bis +2,4 | 2,2 | 0,03 | nicht unterscheidbar |  |
| Schüsse je Team und Spiel | 31,4 | 31,6 | +0,2 | -0,1 bis +0,5 | 0,3 | 0,53 | nicht unterscheidbar |  |
| Erwartete Tore je Spiel (xG) | 6,76 | 6,31 | -0,45 | -0,53 bis -0,36 | 0,08 | 0,53 | echt und relevant |  |
| Strafminuten je Team und Spiel | 6,4 | 6,4 | +0,0 | -0,2 bis +0,2 | 0,2 | 0,52 | nicht unterscheidbar |  |
| Tore ins leere Tor je Spiel | 0,34 | 0,32 | -0,02 | -0,07 bis +0,03 | 0,05 | 0,03 | nicht unterscheidbar |  |
| Torhüter mit 6+ Gegentoren | 12,8 | 9,1 | -3,6 | -6,1 bis -1,2 | 2,5 | 0,04 | echt und relevant | grün |
| Torhüterwechsel | 17,6 | 14,2 | -3,4 | -6,1 bis -0,7 | 2,7 | 0,18 | echt und relevant | grün |
| Überzahlquote | 20,7 | 19,3 | -1,4 | – | – | – | ohne Intervall |  |
| Siege nach 2+ Toren Rückstand | 11,4 | 9,6 | -1,8 | – | – | – | ohne Intervall |  |
| Spiele mit 2+ Toren Rückstand | 44,5 | 42,1 | -2,4 | – | – | – | ohne Intervall |  |
| Tordifferenz im Schlussdrittel des nach 40 Minuten Zurückliegenden | -0,264 | -0,279 | -0,015 | – | – | – | ohne Intervall |  |
| Tankverlust der drei Feldspieler mit der meisten Eiszeit | 5,93 | 5,97 | +0,04 | – | – | – | ohne Intervall |  |
| Tankverlust der vierten Sturmreihe | 1,82 | 1,86 | +0,03 | – | – | – | ohne Intervall |  |
| Duelle, die der Zustand entschieden hat | 0,11 | 0,11 | 0,00 | – | – | – | ohne Intervall |  |
| Siegchance bei +1 Stärkepunkt | 67,3 | 66,6 | -0,7 | – | – | – | ohne Intervall | gelb |
| Siegchance bei +3 Stärkepunkten | 89,7 | 88,8 | -0,9 | – | – | – | ohne Intervall | gelb |
| Die vier Stärksten gewinnen gegen die vier Schwächsten | 88,4 | 83,0 | -5,4 | – | – | – | ohne Intervall |  |

## Variante tor-var-4

`{"K08.SHOT_DANGER":0.018}`

| Kennzahl | Basis | Variante | Unterschied | Intervall | sichtbar ab | Gleichlauf | Urteil | Ampel |
|---|---|---|---|---|---|---|---|---|
| **Tore pro Spiel** | 6,76 | 6,28 | -0,49 | -0,63 bis -0,34 | 0,14 | 0,29 | echt und relevant | gelb |
| **Spiele mit Verlängerung** | 16,3 | 18,1 | +1,8 | -0,5 bis +4,0 | 2,3 | 0,06 | nicht unterscheidbar | rot |
| **Spiele mit einem Tor Unterschied** | 37,3 | 38,6 | +1,4 | -1,5 bis +4,2 | 2,9 | 0,08 | nicht unterscheidbar | rot |
| **Spiele mit 3+ Toren Unterschied** | 40,2 | 41,3 | +1,1 | -1,8 bis +3,9 | 2,9 | 0,09 | nicht unterscheidbar | rot |
| **Spiele mit 10+ Toren** | 15,9 | 12,8 | -3,1 | -5,2 bis -1,1 | 2,0 | 0,14 | echt und relevant | rot |
| Heimsiege | 57,0 | 55,1 | -1,9 | -5,2 bis +1,5 | 3,3 | 0,32 | nicht unterscheidbar | grün |
| Spiele mit Penaltyschießen | 8,2 | 9,7 | +1,6 | -0,7 bis +3,8 | 2,2 | 0,07 | nicht unterscheidbar |  |
| Schüsse je Team und Spiel | 31,4 | 31,5 | +0,1 | -0,2 bis +0,4 | 0,3 | 0,54 | nicht unterscheidbar |  |
| Erwartete Tore je Spiel (xG) | 6,76 | 6,28 | -0,48 | -0,57 bis -0,40 | 0,08 | 0,53 | echt und relevant |  |
| Strafminuten je Team und Spiel | 6,4 | 6,4 | +0,0 | -0,1 bis +0,2 | 0,2 | 0,50 | nicht unterscheidbar |  |
| Tore ins leere Tor je Spiel | 0,34 | 0,34 | 0,00 | -0,05 bis +0,05 | 0,05 | 0,00 | nicht unterscheidbar |  |
| Torhüter mit 6+ Gegentoren | 12,8 | 9,3 | -3,5 | -5,9 bis -1,0 | 2,5 | 0,07 | echt und relevant | grün |
| Torhüterwechsel | 17,6 | 14,4 | -3,1 | -5,9 bis -0,4 | 2,7 | 0,17 | echt und relevant | grün |
| Überzahlquote | 20,7 | 19,6 | -1,0 | – | – | – | ohne Intervall |  |
| Siege nach 2+ Toren Rückstand | 11,4 | 10,5 | -0,9 | – | – | – | ohne Intervall |  |
| Spiele mit 2+ Toren Rückstand | 44,5 | 43,5 | -1,0 | – | – | – | ohne Intervall |  |
| Tordifferenz im Schlussdrittel des nach 40 Minuten Zurückliegenden | -0,264 | -0,287 | -0,022 | – | – | – | ohne Intervall |  |
| Tankverlust der drei Feldspieler mit der meisten Eiszeit | 5,93 | 5,94 | +0,01 | – | – | – | ohne Intervall |  |
| Tankverlust der vierten Sturmreihe | 1,82 | 1,85 | +0,03 | – | – | – | ohne Intervall |  |
| Duelle, die der Zustand entschieden hat | 0,11 | 0,11 | 0,00 | – | – | – | ohne Intervall |  |
| Siegchance bei +1 Stärkepunkt | 67,3 | 65,8 | -1,5 | – | – | – | ohne Intervall | grün |
| Siegchance bei +3 Stärkepunkten | 89,7 | 87,7 | -2,0 | – | – | – | ohne Intervall | grün |
| Die vier Stärksten gewinnen gegen die vier Schwächsten | 88,4 | 82,5 | -5,8 | – | – | – | ohne Intervall |  |


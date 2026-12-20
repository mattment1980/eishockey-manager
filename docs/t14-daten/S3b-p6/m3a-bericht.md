# Spiel-Labor spiegel1 (t14-p6-m3a)

- Spiele je Stand: 8000, Welten: 4 (ab Startwert 2026), Mannschaften vom Saisonstart
- Code: unbekannt, Stand fecfdd63ee, Config-Prüfsumme der Basis 87803c93
- Zielkennzahlen: winA

## Basis

<!--chart:{"type":"targets","title":"Kennzahlen mit Zielbereich","rows":[{"label":"Tore pro Spiel","value":6.897625,"lo":6.829355293574134,"hi":6.965894706425865,"ziel":"5.7 bis 6.4","ampel":"gelb","digits":2},{"label":"Heimsiege (%)","value":57.4375,"lo":56.35394851428438,"hi":58.52105148571562,"ziel":"55 bis 60","ampel":"grün","digits":1},{"label":"Spiele mit Verlängerung (%)","value":21.1125,"lo":20.218140445712496,"hi":22.006859554287505,"ziel":"20 bis 25","ampel":"grün","digits":1},{"label":"Spiele mit einem Tor Unterschied (%)","value":46.6,"lo":45.50679449540154,"hi":47.69320550459846,"ziel":"41 bis 47","ampel":"grün","digits":1},{"label":"Spiele mit 3+ Toren Unterschied (%)","value":32.65,"lo":31.622341980216213,"hi":33.677658019783784,"ziel":"33 bis 39","ampel":"gelb","digits":1},{"label":"Spiele mit 10+ Toren (%)","value":18.7625,"lo":17.90691758352709,"hi":19.61808241647291,"ziel":"höchstens 10","ampel":"rot","digits":1},{"label":"Torhüter mit 6+ Gegentoren (%)","value":11,"lo":10.314307232193983,"hi":11.685692767806017,"ziel":"4 bis 10","ampel":"gelb","digits":1},{"label":"Torhüterwechsel (%)","value":17.35,"lo":16.520131287033745,"hi":18.179868712966258,"ziel":"6 bis 12","ampel":"rot","digits":1}],"note":"Intervall: 95 % über die Spiele. Jede Zeile hat ihre eigene Skala."}-->

| Kennzahl | Wert | 95-%-Intervall | Ziel | Ampel |
|---|---|---|---|---|
| Tore pro Spiel | 6,90 | 6,83 bis 6,97 | 5.7 bis 6.4 | gelb |
| Heimsiege | 57,4 % | 56,4 bis 58,5 | 55 bis 60 | grün |
| Spiele mit Verlängerung | 21,1 % | 20,2 bis 22,0 | 20 bis 25 | grün |
| Spiele mit Penaltyschießen | 8,9 % | 8,3 bis 9,5 | – |  |
| Spiele mit einem Tor Unterschied | 46,6 % | 45,5 bis 47,7 | 41 bis 47 | grün |
| Spiele mit 3+ Toren Unterschied | 32,6 % | 31,6 bis 33,7 | 33 bis 39 | gelb |
| Spiele mit 10+ Toren | 18,8 % | 17,9 bis 19,6 | höchstens 10 | rot |
| Schüsse je Team und Spiel | 31,7 | 31,5 bis 31,8 | – |  |
| Erwartete Tore je Spiel (xG) | 6,90 | 6,86 bis 6,95 | – |  |
| Strafminuten je Team und Spiel | 7,7 | 7,6 bis 7,8 | – |  |
| Tore ins leere Tor je Spiel | 0,27 | 0,26 bis 0,28 | – |  |
| Torhüter mit 6+ Gegentoren | 11,0 % | 10,3 bis 11,7 | 4 bis 10 | gelb |
| Torhüterwechsel | 17,4 % | 16,5 bis 18,2 | 6 bis 12 | rot |
| **Siege Mannschaft A** | 49,9 % | 48,8 bis 51,0 | – |  |
| Tordifferenz Mannschaft A | 0,00 | -0,06 bis 0,06 | – |  |
| Tordifferenz Mannschaft A im 1. Drittel | -0,015 | -0,047 bis 0,017 | – |  |
| Tordifferenz Mannschaft A im 2. Drittel | -0,002 | -0,033 bis 0,030 | – |  |
| Tordifferenz Mannschaft A im 3. Drittel | 0,015 | -0,019 bis 0,049 | – |  |
| Überzahlquote | 20,8 % | – | – |  |
| Siege nach 2+ Toren Rückstand (Mannschaft A) | 14,4 % | – | – |  |
| Spiele mit 2+ Toren Rückstand (Mannschaft A) | 42,8 % | – | – |  |
| Tordifferenz im Schlussdrittel des nach 40 Minuten Zurückliegenden | 0,028 | – | – |  |
| Tankverlust der drei Feldspieler mit der meisten Eiszeit (Mannschaft A) | 5,63 | – | – |  |
| Tankverlust der vierten Sturmreihe (Mannschaft A) | 2,07 | – | – |  |
| Duelle, die der Zustand entschieden hat | 0,11 % | – | – |  |

## Variante fitness_schwach_p3

`{"STATE.READY_DOWN":0.04,"STATE.G_FORM_SHIFT_UP":0.053,"STATE.G_FORM_SHIFT_DOWN":0.053,"STATE.G_READY_SHIFT_UP":0.035,"STATE.G_READY_SHIFT_DOWN":0.017,"$team":{"fitness":62,"goalieState":{"form":50,"morale":60,"fitness":72}}}`

| Kennzahl | Basis | Variante | Unterschied | Intervall | sichtbar ab | Gleichlauf | Urteil | Ampel |
|---|---|---|---|---|---|---|---|---|
| **Siege Mannschaft A** | 49,9 | 46,0 | -3,9 | -5,3 bis -2,5 | 1,4 | 0,21 | echt und relevant |  |
| Tore pro Spiel | 6,90 | 6,80 | -0,10 | -0,19 bis -0,01 | 0,09 | 0,50 | echt, aber klein | gelb |
| Heimsiege | 57,4 | 57,2 | -0,2 | -2,0 bis +1,6 | 1,8 | 0,19 | nicht unterscheidbar | grün |
| Spiele mit Verlängerung | 21,1 | 22,2 | +1,1 | -0,5 bis +2,7 | 1,6 | 0,07 | nicht unterscheidbar | grün |
| Spiele mit Penaltyschießen | 8,9 | 10,0 | +1,1 | 0,0 bis +2,3 | 1,1 | 0,07 | nicht unterscheidbar |  |
| Spiele mit einem Tor Unterschied | 46,6 | 47,8 | +1,2 | -0,7 bis +3,1 | 1,9 | 0,10 | nicht unterscheidbar | gelb |
| Spiele mit 3+ Toren Unterschied | 32,6 | 30,8 | -1,8 | -3,6 bis 0,0 | 1,8 | 0,12 | echt, aber klein | rot |
| Spiele mit 10+ Toren | 18,8 | 17,6 | -1,1 | -2,4 bis +0,1 | 1,3 | 0,35 | nicht unterscheidbar | rot |
| Schüsse je Team und Spiel | 31,7 | 31,6 | 0,0 | -0,2 bis +0,1 | 0,1 | 0,63 | nicht unterscheidbar |  |
| Erwartete Tore je Spiel (xG) | 6,90 | 6,82 | -0,08 | -0,12 bis -0,05 | 0,04 | 0,79 | echt, aber klein |  |
| Strafminuten je Team und Spiel | 7,7 | 7,7 | +0,0 | -0,1 bis +0,1 | 0,1 | 0,62 | nicht unterscheidbar |  |
| Tore ins leere Tor je Spiel | 0,27 | 0,25 | -0,02 | -0,04 bis +0,00 | 0,02 | 0,06 | nicht unterscheidbar |  |
| Torhüter mit 6+ Gegentoren | 11,0 | 10,8 | -0,2 | -1,4 bis +1,0 | 1,2 | 0,15 | nicht unterscheidbar | gelb |
| Torhüterwechsel | 17,4 | 16,6 | -0,8 | -2,0 bis +0,5 | 1,2 | 0,35 | nicht unterscheidbar | rot |
| Tordifferenz Mannschaft A | 0,00 | -0,26 | -0,25 | -0,34 bis -0,17 | 0,08 | 0,33 | echt und relevant |  |
| Tordifferenz Mannschaft A im 1. Drittel | -0,015 | -0,073 | -0,058 | -0,101 bis -0,016 | 0,042 | 0,48 | echt und relevant |  |
| Tordifferenz Mannschaft A im 2. Drittel | -0,002 | -0,070 | -0,069 | -0,123 bis -0,015 | 0,054 | 0,15 | echt und relevant |  |
| Tordifferenz Mannschaft A im 3. Drittel | 0,015 | -0,103 | -0,118 | -0,178 bis -0,058 | 0,060 | 0,09 | echt und relevant |  |
| Überzahlquote | 20,8 | 20,9 | +0,1 | – | – | – | ohne Intervall |  |
| Siege nach 2+ Toren Rückstand (Mannschaft A) | 14,4 | 13,7 | -0,6 | – | – | – | ohne Intervall |  |
| Spiele mit 2+ Toren Rückstand (Mannschaft A) | 42,8 | 46,1 | +3,3 | – | – | – | ohne Intervall |  |
| Tordifferenz im Schlussdrittel des nach 40 Minuten Zurückliegenden | 0,028 | 0,057 | +0,029 | – | – | – | ohne Intervall |  |
| Tankverlust der drei Feldspieler mit der meisten Eiszeit (Mannschaft A) | 5,63 | 5,65 | +0,02 | – | – | – | ohne Intervall |  |
| Tankverlust der vierten Sturmreihe (Mannschaft A) | 2,07 | 2,08 | +0,01 | – | – | – | ohne Intervall |  |
| Duelle, die der Zustand entschieden hat | 0,11 | 0,39 | +0,28 | – | – | – | ohne Intervall |  |

## Variante moral_schwach_p3

`{"STATE.READY_DOWN":0.04,"STATE.G_FORM_SHIFT_UP":0.053,"STATE.G_FORM_SHIFT_DOWN":0.053,"STATE.G_READY_SHIFT_UP":0.035,"STATE.G_READY_SHIFT_DOWN":0.017,"$team":{"morale":35,"goalieState":{"form":50,"morale":60,"fitness":72}}}`

| Kennzahl | Basis | Variante | Unterschied | Intervall | sichtbar ab | Gleichlauf | Urteil | Ampel |
|---|---|---|---|---|---|---|---|---|
| **Siege Mannschaft A** | 49,9 | 43,3 | -6,6 | -8,0 bis -5,2 | 1,4 | 0,18 | echt und relevant |  |
| Tore pro Spiel | 6,90 | 6,82 | -0,08 | -0,17 bis +0,01 | 0,09 | 0,46 | nicht unterscheidbar | gelb |
| Heimsiege | 57,4 | 57,7 | +0,3 | -1,6 bis +2,1 | 1,8 | 0,16 | nicht unterscheidbar | grün |
| Spiele mit Verlängerung | 21,1 | 20,6 | -0,6 | -2,2 bis +1,1 | 1,6 | 0,02 | nicht unterscheidbar | grün |
| Spiele mit Penaltyschießen | 8,9 | 8,9 | +0,0 | -1,1 bis +1,2 | 1,1 | 0,03 | nicht unterscheidbar |  |
| Spiele mit einem Tor Unterschied | 46,6 | 45,4 | -1,2 | -3,2 bis +0,8 | 2,0 | 0,06 | nicht unterscheidbar | grün |
| Spiele mit 3+ Toren Unterschied | 32,6 | 33,0 | +0,3 | -1,5 bis +2,1 | 1,8 | 0,08 | nicht unterscheidbar | gelb |
| Spiele mit 10+ Toren | 18,8 | 17,8 | -0,9 | -2,2 bis +0,4 | 1,3 | 0,32 | nicht unterscheidbar | rot |
| Schüsse je Team und Spiel | 31,7 | 31,5 | -0,1 | -0,3 bis +0,0 | 0,1 | 0,59 | nicht unterscheidbar |  |
| Erwartete Tore je Spiel (xG) | 6,90 | 6,78 | -0,12 | -0,16 bis -0,08 | 0,04 | 0,77 | echt und relevant |  |
| Strafminuten je Team und Spiel | 7,7 | 7,7 | 0,0 | -0,1 bis +0,1 | 0,1 | 0,60 | nicht unterscheidbar |  |
| Tore ins leere Tor je Spiel | 0,27 | 0,26 | 0,00 | -0,03 bis +0,02 | 0,02 | 0,01 | nicht unterscheidbar |  |
| Torhüter mit 6+ Gegentoren | 11,0 | 10,9 | -0,1 | -1,3 bis +1,1 | 1,2 | 0,12 | nicht unterscheidbar | gelb |
| Torhüterwechsel | 17,4 | 17,5 | +0,1 | -1,2 bis +1,4 | 1,3 | 0,28 | nicht unterscheidbar | rot |
| Tordifferenz Mannschaft A | 0,00 | -0,41 | -0,41 | -0,50 bis -0,32 | 0,09 | 0,29 | echt und relevant |  |
| Tordifferenz Mannschaft A im 1. Drittel | -0,015 | -0,136 | -0,120 | -0,167 bis -0,074 | 0,047 | 0,37 | echt und relevant |  |
| Tordifferenz Mannschaft A im 2. Drittel | -0,002 | -0,137 | -0,136 | -0,191 bis -0,080 | 0,056 | 0,09 | echt und relevant |  |
| Tordifferenz Mannschaft A im 3. Drittel | 0,015 | -0,130 | -0,145 | -0,206 bis -0,083 | 0,061 | 0,06 | echt und relevant |  |
| Überzahlquote | 20,8 | 21,0 | +0,2 | – | – | – | ohne Intervall |  |
| Siege nach 2+ Toren Rückstand (Mannschaft A) | 14,4 | 12,2 | -2,2 | – | – | – | ohne Intervall |  |
| Spiele mit 2+ Toren Rückstand (Mannschaft A) | 42,8 | 48,9 | +6,1 | – | – | – | ohne Intervall |  |
| Tordifferenz im Schlussdrittel des nach 40 Minuten Zurückliegenden | 0,028 | 0,006 | -0,022 | – | – | – | ohne Intervall |  |
| Tankverlust der drei Feldspieler mit der meisten Eiszeit (Mannschaft A) | 5,63 | 5,64 | +0,02 | – | – | – | ohne Intervall |  |
| Tankverlust der vierten Sturmreihe (Mannschaft A) | 2,07 | 2,06 | -0,01 | – | – | – | ohne Intervall |  |
| Duelle, die der Zustand entschieden hat | 0,11 | 0,63 | +0,52 | – | – | – | ohne Intervall |  |

## Variante alles_top_p3

`{"STATE.READY_DOWN":0.04,"STATE.G_FORM_SHIFT_UP":0.053,"STATE.G_FORM_SHIFT_DOWN":0.053,"STATE.G_READY_SHIFT_UP":0.035,"STATE.G_READY_SHIFT_DOWN":0.017,"$team":{"fitness":82,"form":65,"morale":85,"chemistry":75,"familiarity":90}}`

| Kennzahl | Basis | Variante | Unterschied | Intervall | sichtbar ab | Gleichlauf | Urteil | Ampel |
|---|---|---|---|---|---|---|---|---|
| **Siege Mannschaft A** | 49,9 | 68,4 | +18,5 | +17,1 bis +19,9 | 1,4 | 0,15 | echt und relevant |  |
| Tore pro Spiel | 6,90 | 6,71 | -0,19 | -0,28 bis -0,09 | 0,10 | 0,41 | echt und relevant | gelb |
| Heimsiege | 57,4 | 57,2 | -0,3 | -2,1 bis +1,6 | 1,9 | 0,12 | nicht unterscheidbar | grün |
| Spiele mit Verlängerung | 21,1 | 19,7 | -1,4 | -3,0 bis +0,2 | 1,6 | 0,02 | nicht unterscheidbar | gelb |
| Spiele mit Penaltyschießen | 8,9 | 8,6 | -0,3 | -1,4 bis +0,8 | 1,1 | 0,05 | nicht unterscheidbar |  |
| Spiele mit einem Tor Unterschied | 46,6 | 44,0 | -2,6 | -4,6 bis -0,6 | 2,0 | 0,03 | echt und relevant | grün |
| Spiele mit 3+ Toren Unterschied | 32,6 | 35,2 | +2,5 | +0,7 bis +4,4 | 1,9 | 0,08 | echt und relevant | grün |
| Spiele mit 10+ Toren | 18,8 | 16,4 | -2,4 | -3,7 bis -1,1 | 1,3 | 0,30 | echt und relevant | rot |
| Schüsse je Team und Spiel | 31,7 | 31,2 | -0,4 | -0,6 bis -0,3 | 0,2 | 0,55 | echt, aber klein |  |
| Erwartete Tore je Spiel (xG) | 6,90 | 6,70 | -0,20 | -0,24 bis -0,16 | 0,04 | 0,76 | echt und relevant |  |
| Strafminuten je Team und Spiel | 7,7 | 7,7 | +0,0 | -0,1 bis +0,1 | 0,1 | 0,54 | nicht unterscheidbar |  |
| Tore ins leere Tor je Spiel | 0,27 | 0,26 | -0,01 | -0,03 bis +0,01 | 0,02 | 0,01 | nicht unterscheidbar |  |
| Torhüter mit 6+ Gegentoren | 11,0 | 10,8 | -0,1 | -1,3 bis +1,0 | 1,2 | 0,15 | nicht unterscheidbar | gelb |
| Torhüterwechsel | 17,4 | 16,8 | -0,5 | -1,9 bis +0,8 | 1,3 | 0,25 | nicht unterscheidbar | rot |
| Tordifferenz Mannschaft A | 0,00 | 1,16 | +1,16 | +1,07 bis +1,25 | 0,09 | 0,25 | echt und relevant |  |
| Tordifferenz Mannschaft A im 1. Drittel | -0,015 | 0,419 | +0,434 | +0,381 bis +0,487 | 0,053 | 0,19 | echt und relevant |  |
| Tordifferenz Mannschaft A im 2. Drittel | -0,002 | 0,397 | +0,398 | +0,343 bis +0,454 | 0,055 | 0,09 | echt und relevant |  |
| Tordifferenz Mannschaft A im 3. Drittel | 0,015 | 0,331 | +0,316 | +0,256 bis +0,375 | 0,060 | 0,09 | echt und relevant |  |
| Überzahlquote | 20,8 | 20,5 | -0,2 | – | – | – | ohne Intervall |  |
| Siege nach 2+ Toren Rückstand (Mannschaft A) | 14,4 | 24,2 | +9,9 | – | – | – | ohne Intervall |  |
| Spiele mit 2+ Toren Rückstand (Mannschaft A) | 42,8 | 27,1 | -15,7 | – | – | – | ohne Intervall |  |
| Tordifferenz im Schlussdrittel des nach 40 Minuten Zurückliegenden | 0,028 | -0,069 | -0,097 | – | – | – | ohne Intervall |  |
| Tankverlust der drei Feldspieler mit der meisten Eiszeit (Mannschaft A) | 5,63 | 5,61 | -0,01 | – | – | – | ohne Intervall |  |
| Tankverlust der vierten Sturmreihe (Mannschaft A) | 2,07 | 2,13 | +0,05 | – | – | – | ohne Intervall |  |
| Duelle, die der Zustand entschieden hat | 0,11 | 1,13 | +1,02 | – | – | – | ohne Intervall |  |

## Variante alles_schwach_p3

`{"STATE.READY_DOWN":0.04,"STATE.G_FORM_SHIFT_UP":0.053,"STATE.G_FORM_SHIFT_DOWN":0.053,"STATE.G_READY_SHIFT_UP":0.035,"STATE.G_READY_SHIFT_DOWN":0.017,"$team":{"fitness":62,"form":35,"morale":35,"chemistry":25,"familiarity":40}}`

| Kennzahl | Basis | Variante | Unterschied | Intervall | sichtbar ab | Gleichlauf | Urteil | Ampel |
|---|---|---|---|---|---|---|---|---|
| **Siege Mannschaft A** | 49,9 | 32,1 | -17,8 | -19,2 bis -16,4 | 1,4 | 0,14 | echt und relevant |  |
| Tore pro Spiel | 6,90 | 7,07 | +0,17 | +0,07 bis +0,27 | 0,10 | 0,42 | echt und relevant | rot |
| Heimsiege | 57,4 | 56,9 | -0,6 | -2,5 bis +1,3 | 1,9 | 0,11 | nicht unterscheidbar | grün |
| Spiele mit Verlängerung | 21,1 | 18,8 | -2,3 | -3,9 bis -0,7 | 1,6 | 0,01 | echt und relevant | gelb |
| Spiele mit Penaltyschießen | 8,9 | 7,9 | -1,0 | -2,1 bis +0,1 | 1,1 | 0,03 | nicht unterscheidbar |  |
| Spiele mit einem Tor Unterschied | 46,6 | 41,5 | -5,1 | -7,1 bis -3,2 | 2,0 | 0,05 | echt und relevant | grün |
| Spiele mit 3+ Toren Unterschied | 32,6 | 37,3 | +4,7 | +2,8 bis +6,5 | 1,9 | 0,05 | echt und relevant | grün |
| Spiele mit 10+ Toren | 18,8 | 19,8 | +1,1 | -0,3 bis +2,4 | 1,3 | 0,31 | nicht unterscheidbar | rot |
| Schüsse je Team und Spiel | 31,7 | 31,7 | +0,1 | -0,1 bis +0,2 | 0,2 | 0,56 | nicht unterscheidbar |  |
| Erwartete Tore je Spiel (xG) | 6,90 | 7,07 | +0,17 | +0,13 bis +0,21 | 0,04 | 0,76 | echt und relevant |  |
| Strafminuten je Team und Spiel | 7,7 | 7,7 | +0,0 | -0,1 bis +0,1 | 0,1 | 0,55 | nicht unterscheidbar |  |
| Tore ins leere Tor je Spiel | 0,27 | 0,27 | 0,00 | -0,02 bis +0,02 | 0,02 | 0,02 | nicht unterscheidbar |  |
| Torhüter mit 6+ Gegentoren | 11,0 | 12,1 | +1,1 | -0,1 bis +2,3 | 1,2 | 0,13 | nicht unterscheidbar | rot |
| Torhüterwechsel | 17,4 | 20,6 | +3,2 | +1,9 bis +4,6 | 1,4 | 0,26 | echt und relevant | rot |
| Tordifferenz Mannschaft A | 0,00 | -1,18 | -1,18 | -1,27 bis -1,09 | 0,09 | 0,24 | echt und relevant |  |
| Tordifferenz Mannschaft A im 1. Drittel | -0,015 | -0,412 | -0,397 | -0,451 bis -0,343 | 0,054 | 0,18 | echt und relevant |  |
| Tordifferenz Mannschaft A im 2. Drittel | -0,002 | -0,388 | -0,387 | -0,443 bis -0,330 | 0,056 | 0,10 | echt und relevant |  |
| Tordifferenz Mannschaft A im 3. Drittel | 0,015 | -0,364 | -0,380 | -0,441 bis -0,318 | 0,062 | 0,07 | echt und relevant |  |
| Überzahlquote | 20,8 | 21,5 | +0,8 | – | – | – | ohne Intervall |  |
| Siege nach 2+ Toren Rückstand (Mannschaft A) | 14,4 | 8,1 | -6,2 | – | – | – | ohne Intervall |  |
| Spiele mit 2+ Toren Rückstand (Mannschaft A) | 42,8 | 59,4 | +16,7 | – | – | – | ohne Intervall |  |
| Tordifferenz im Schlussdrittel des nach 40 Minuten Zurückliegenden | 0,028 | -0,092 | -0,120 | – | – | – | ohne Intervall |  |
| Tankverlust der drei Feldspieler mit der meisten Eiszeit (Mannschaft A) | 5,63 | 5,64 | +0,01 | – | – | – | ohne Intervall |  |
| Tankverlust der vierten Sturmreihe (Mannschaft A) | 2,07 | 2,06 | -0,02 | – | – | – | ohne Intervall |  |
| Duelle, die der Zustand entschieden hat | 0,11 | 1,12 | +1,01 | – | – | – | ohne Intervall |  |

## Variante top_gegen_schwach_p3

`{"STATE.READY_DOWN":0.04,"STATE.G_FORM_SHIFT_UP":0.053,"STATE.G_FORM_SHIFT_DOWN":0.053,"STATE.G_READY_SHIFT_UP":0.035,"STATE.G_READY_SHIFT_DOWN":0.017,"$team":{"fitness":82,"form":65,"morale":85,"chemistry":75,"familiarity":90},"$teamB":{"fitness":62,"form":35,"morale":35,"chemistry":25,"familiarity":40}}`

| Kennzahl | Basis | Variante | Unterschied | Intervall | sichtbar ab | Gleichlauf | Urteil | Ampel |
|---|---|---|---|---|---|---|---|---|
| **Siege Mannschaft A** | 49,9 | 81,4 | +31,6 | +30,3 bis +32,8 | 1,3 | 0,13 | echt und relevant |  |
| Tore pro Spiel | 6,90 | 7,02 | +0,12 | +0,02 bis +0,22 | 0,10 | 0,40 | echt und relevant | rot |
| Heimsiege | 57,4 | 55,3 | -2,1 | -4,1 bis -0,2 | 1,9 | 0,09 | echt und relevant | grün |
| Spiele mit Verlängerung | 21,1 | 15,1 | -6,0 | -7,6 bis -4,5 | 1,6 | 0,02 | echt und relevant | rot |
| Spiele mit Penaltyschießen | 8,9 | 6,5 | -2,4 | -3,4 bis -1,3 | 1,1 | 0,04 | echt und relevant |  |
| Spiele mit einem Tor Unterschied | 46,6 | 34,1 | -12,5 | -14,4 bis -10,6 | 1,9 | 0,05 | echt und relevant | rot |
| Spiele mit 3+ Toren Unterschied | 32,6 | 46,8 | +14,2 | +12,3 bis +16,1 | 1,9 | 0,06 | echt und relevant | rot |
| Spiele mit 10+ Toren | 18,8 | 19,6 | +0,8 | -0,5 bis +2,2 | 1,3 | 0,30 | nicht unterscheidbar | rot |
| Schüsse je Team und Spiel | 31,7 | 31,3 | -0,4 | -0,5 bis -0,2 | 0,2 | 0,56 | echt, aber klein |  |
| Erwartete Tore je Spiel (xG) | 6,90 | 7,01 | +0,11 | +0,06 bis +0,15 | 0,04 | 0,75 | echt und relevant |  |
| Strafminuten je Team und Spiel | 7,7 | 7,7 | 0,0 | -0,1 bis +0,1 | 0,1 | 0,54 | nicht unterscheidbar |  |
| Tore ins leere Tor je Spiel | 0,27 | 0,25 | -0,02 | -0,04 bis +0,00 | 0,02 | 0,02 | nicht unterscheidbar |  |
| Torhüter mit 6+ Gegentoren | 11,0 | 13,1 | +2,1 | +0,9 bis +3,4 | 1,3 | 0,11 | echt und relevant | rot |
| Torhüterwechsel | 17,4 | 24,6 | +7,2 | +5,8 bis +8,7 | 1,4 | 0,25 | echt und relevant | rot |
| Tordifferenz Mannschaft A | 0,00 | 2,24 | +2,24 | +2,15 bis +2,33 | 0,09 | 0,23 | echt und relevant |  |
| Tordifferenz Mannschaft A im 1. Drittel | -0,015 | 0,811 | +0,827 | +0,771 bis +0,883 | 0,056 | 0,14 | echt und relevant |  |
| Tordifferenz Mannschaft A im 2. Drittel | -0,002 | 0,741 | +0,742 | +0,685 bis +0,799 | 0,057 | 0,08 | echt und relevant |  |
| Tordifferenz Mannschaft A im 3. Drittel | 0,015 | 0,661 | +0,645 | +0,584 bis +0,706 | 0,061 | 0,06 | echt und relevant |  |
| Überzahlquote | 20,8 | 21,0 | +0,2 | – | – | – | ohne Intervall |  |
| Siege nach 2+ Toren Rückstand (Mannschaft A) | 14,4 | 36,5 | +22,1 | – | – | – | ohne Intervall |  |
| Spiele mit 2+ Toren Rückstand (Mannschaft A) | 42,8 | 17,3 | -25,4 | – | – | – | ohne Intervall |  |
| Tordifferenz im Schlussdrittel des nach 40 Minuten Zurückliegenden | 0,028 | -0,367 | -0,395 | – | – | – | ohne Intervall |  |
| Tankverlust der drei Feldspieler mit der meisten Eiszeit (Mannschaft A) | 5,63 | 5,59 | -0,04 | – | – | – | ohne Intervall |  |
| Tankverlust der vierten Sturmreihe (Mannschaft A) | 2,07 | 2,15 | +0,07 | – | – | – | ohne Intervall |  |
| Duelle, die der Zustand entschieden hat | 0,11 | 2,26 | +2,15 | – | – | – | ohne Intervall |  |

## Zustand in Stärkepunkten (M3a)

Stärkekurve der neutralen Liga 1: +1 Stärkepunkt = 64,5 % (8000 Spiele). Wirkung = (Logit Siege A − Logit Siege A in der Basis) ÷ Logit(+1 Stärkepunkt). Ziele: `LAB.ZUSTAND_ZIELE` (T-14 Schicht 3, A1–A4, A30).

| Fall | Siege A | Stärkepunkte | 95-%-Intervall | Ziel | Ampel | Hinweis |
|---|---|---|---|---|---|---|
| fitness_schwach_p3 | 46,0 % | -0,26 | -0,34 bis -0,19 | ohne Ziel | Info | Plausibilität |
| moral_schwach_p3 | 43,3 % | -0,45 | -0,52 bis -0,37 | ohne Ziel | Info | Plausibilität |
| alles_top_p3 | 68,4 % | +1,30 | +1,22 bis +1,38 | ohne Ziel | Info | Plausibilität |
| alles_schwach_p3 | 32,1 % | -1,25 | -1,33 bis -1,17 | ohne Ziel | Info | Plausibilität |
| top_gegen_schwach_p3 | 81,4 % | +2,49 | +2,40 bis +2,59 | ohne Ziel | Info | Plausibilität |
| Moral führt (Moral-Anteil gegen größte andere Größe) | – | – / – | – | Moral größer | rot | P-22 |
| Fitness ÷ Moral bei vollem Tank | – | – / – = – | – | 0,35 bis 0,65 | rot | E3.17: Fitness ÷ Moral bei vollem Tank ≈ 1 : 2 (± 30 %) |
| Tankverlust der drei Feldspieler mit der meisten Eiszeit (A5, Liga neutral) | – | 5,60 | – | ohne Ziel | Info | Richtwert Vielspieler −5 bis −8, vierte Reihe −1 bis −2 (L7) |
| Tankverlust der vierten Sturmreihe (A5, Liga neutral) | – | 2,12 | – | ohne Ziel | Info | Richtwert Vielspieler −5 bis −8, vierte Reihe −1 bis −2 (L7) |


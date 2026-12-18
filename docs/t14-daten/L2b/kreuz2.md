# T-14 Schicht 2b – Kreuztabelle 2 nach E2.18 (18.12.2026)

Stand t14-runde 8a8b548 (Konter: Mann gegen blaue Linie, Tempo gegen aggressiven Forecheck, Special Teams gespreizt). Laptop hm-t14s2e-8a8b548, Log t14-kreuz2.log, 13 min. Je Zelle 2.000 Spiele (Spanne ± 2,5), Liga 1, Spieltag 39, neutral, Eingespieltheit 90. Werte = Siegchance der Mannschaft mit der Zeilen-Option in %, wenn der Gegner die Spalten-Option spielt. Regeln E2.17. Rohdaten phase4-t14k-2.jsonl.gz.

Nicht gemessen: Tempo gegen Forecheck-Intensität (der neue Konter aus E2.18) – fehlt in der Liste, kommt in den nächsten Lauf.

### breakout×forecheck
| eigene Wahl | 1-2-2 | 2-1-2 | leftWingLock | 1-3-1 | schwächste | stärkste | Befund |
|---|---|---|---|---|---|---|---|
| short | 51 | 50 | 47 | 49 | 47 | 51 |  |
| d2d | 49 | 54 | 46 | 46 | 46 | 54 |  |
| boards | 54 | 47 | 48 | 48 | 47 | 54 |  |
| stretch | 54 | 58 | 47 | 45 | 45 | 58 | Zelle > 58 |
| carry | 50 | 48 | 49 | 47 | 47 | 50 | verliert gegen alles (im Rauschen) |

### breakout×forecheckIntensity
| eigene Wahl | passive | normal | aggressive | schwächste | stärkste | Befund |
|---|---|---|---|---|---|---|
| short | 53 | 50 | 48 | 48 | 53 |  |
| d2d | 53 | 50 | 48 | 48 | 53 |  |
| boards | 55 | 52 | 49 | 49 | 55 |  |
| stretch | 60 | 55 | 49 | 49 | 60 | Zelle > 58 |
| carry | 52 | 49 | 48 | 48 | 52 |  |

### entry×gap
| eigene Wahl | tight | medium | loose | schwächste | stärkste | Befund |
|---|---|---|---|---|---|---|
| controlled | 49 | 49 | 53 | 49 | 53 |  |
| dump | 50 | 50 | 50 | 50 | 50 | kein Konter (im Rauschen) |
| auto | 52 | 50 | 53 | 50 | 53 |  |

### entry×forecheck
| eigene Wahl | 1-2-2 | 2-1-2 | leftWingLock | 1-3-1 | schwächste | stärkste | Befund |
|---|---|---|---|---|---|---|---|
| controlled | 52 | 51 | 46 | 46 | 46 | 52 |  |
| dump | 51 | 51 | 51 | 52 | 51 | 52 | kein Konter (im Rauschen) |
| auto | 52 | 51 | 46 | 47 | 46 | 52 |  |

### offensiveZone×defensiveZone
| eigene Wahl | zone | man | swarm | schwächste | stärkste | Befund |
|---|---|---|---|---|---|---|
| cycle | 52 | 48 | 52 | 48 | 52 |  |
| point | 52 | 48 | 56 | 48 | 56 |  |
| slot | 47 | 58 | 46 | 46 | 58 | Zelle > 58 |
| netFront | 53 | 47 | 49 | 47 | 53 |  |

### pp×pk
| eigene Wahl | box | diamond | aggressive | schwächste | stärkste | Befund |
|---|---|---|---|---|---|---|
| umbrella | 50 | 49 | 50 | 49 | 50 |  |
| overload | 47 | 48 | 51 | 47 | 51 |  |
| spread | 48 | 49 | 50 | 48 | 50 | verliert gegen alles (im Rauschen) |

PP-Quote %:
umbrella [19,8, 17,5, 20,2]
overload [15,0, 16,7, 18,1]
spread [16,5, 21,2, 23,2]

### tempo×tempo
| eigene Wahl | slow | normal | high | schwächste | stärkste | Befund |
|---|---|---|---|---|---|---|
| slow | 51 | 51 | 53 | 51 | 53 | kein Konter (im Rauschen) |
| normal | 50 | 51 | 53 | 50 | 53 |  |
| high | 49 | 48 | 52 | 48 | 52 |  |

### physicality×physicality
| eigene Wahl | fair | normal | hard | schwächste | stärkste | Befund |
|---|---|---|---|---|---|---|
| fair | 51 | 50 | 51 | 50 | 51 |  |
| normal | 50 | 49 | 50 | 49 | 50 | verliert gegen alles (im Rauschen) |
| hard | 50 | 51 | 51 | 50 | 51 | kein Konter (im Rauschen) |

Spanne je Zelle ± 2,5
